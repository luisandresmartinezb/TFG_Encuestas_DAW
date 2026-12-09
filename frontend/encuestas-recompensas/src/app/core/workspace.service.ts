// Programado por Luis Andres.
// Mantiene los datos del panel y los actualiza después de responder, canjear o realizar cambios de administración.
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { AuthService, Rol } from './auth.service';
import { ProfileService } from './profile.service';
import { ApiService, apiError } from './api.service';

// Estos DTO describen los campos que intercambian Angular y la API.
export interface EncuestaDto {
  id: number;
  titulo: string;
  marca?: string;
  descripcion: string;
  activa: boolean;
  apertura?: string;
  cierre?: string;
  estado?: 'abierta' | 'programada' | 'cerrada' | 'pausada';
  preguntas: string[];
}
export interface PremioDto {
  id: number;
  nombre: string;
  puntos: number;
  descripcion: string;
  activo: boolean;
}
export interface PerfilDto {
  nombre: string;
  apellidos: string;
  nick: string;
  correo: string;
  telefono: string;
  foto: string;
}
export interface UsuarioDto {
  nombre: string;
  correo: string;
  rol: Rol;
  activo: boolean;
}
export interface RespuestaDto {
  id: string;
  correo: string;
  encuestaId: number;
  titulo: string;
  valores: number[];
  estrellas: number;
  comentario: string;
  puntos: number;
  fecha: string;
}
export interface CanjeDto {
  id: string;
  correo: string;
  premioId: number;
  nombre: string;
  puntos: number;
  fecha: string;
  estado: 'pendiente' | 'entregado';
}
interface Estado {
  encuestas: EncuestaDto[];
  premios: PremioDto[];
  usuarios: UsuarioDto[];
  respuestas: RespuestaDto[];
  cheques: CanjeDto[];
  saldo: number;
  progreso: number;
  meta: number;
  recompensaEncuesta?: number;
}
const empty: Estado = {
  encuestas: [],
  premios: [],
  usuarios: [],
  respuestas: [],
  cheques: [],
  saldo: 0,
  progreso: 0,
  meta: 8,
};

@Injectable({ providedIn: 'root' })
export class WorkspaceService {
  private readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly profiles = inject(ProfileService);
  private readonly estado = signal(empty);
  private revision = 0;
  readonly error = signal('');
  readonly ocupado = signal(false);
  // Combinamos el estado del panel, el perfil y los identificadores que usan los listados.
  readonly datos = computed(() => {
    const d = this.estado();
    const perfil = this.profiles.perfil();
    return {
      ...d,
      perfil,
      usuarios: d.usuarios.map((usuario) =>
        this.profiles.cargado() && usuario.correo === perfil.correo
          ? { ...usuario, nombre: perfil.nombre }
          : usuario,
      ),
      completadas: this.misRespuestas().map((r) => r.encuestaId),
      canjes: this.misCanjes().map((c) => c.premioId),
    };
  });
  readonly misRespuestas = computed(() =>
    this.estado().respuestas.filter((r) => r.correo === this.auth.usuario()?.email),
  );
  readonly misCanjes = computed(() =>
    this.estado().cheques.filter((r) => r.correo === this.auth.usuario()?.email),
  );
  readonly puntos = computed(() => this.estado().saldo);
  readonly disponibles = computed(
    () =>
      this.estado().encuestas.filter((e) => e.activa && !this.datos().completadas.includes(e.id))
        .length,
  );

  // Al cambiar de sesión, vaciamos los datos anteriores y volvemos a consultar el panel.
  constructor() {
    effect((limpiar) => {
      const session = this.auth.usuario();
      this.revision++;
      this.estado.set(empty);
      this.error.set('');
      if (!session) return;
      void this.recargar().catch((error) => this.error.set(apiError(error)));

      // Renovamos el catálogo aunque el usuario mantenga abierto el panel al cambiar el día.
      const intervalo = setInterval(() => {
        if (!this.ocupado()) void this.recargar().catch(() => undefined);
      }, 60_000);
      limpiar(() => clearInterval(intervalo));
    });
  }
  // Solo aplicamos la carga más reciente si varias peticiones coinciden.
  private async recargar(): Promise<void> {
    const revision = ++this.revision;
    const state = await this.api.get<Estado>('/workspace');
    if (revision === this.revision) this.estado.set(state);
  }
  // Bloqueamos pulsaciones repetidas. Al terminar el cambio, pedimos a la API los datos actualizados.
  private async guardar<T>(operation: () => Promise<T>): Promise<T | null> {
    if (this.ocupado()) return null;
    this.ocupado.set(true);
    this.error.set('');
    const session = this.auth.usuario();
    try {
      const result = await operation();
      if (session !== this.auth.usuario()) return null;
      await this.recargar().catch((error) => this.error.set(apiError(error)));
      return result;
    } catch (error) {
      this.error.set(apiError(error));
      return null;
    } finally {
      this.ocupado.set(false);
    }
  }
  // El servidor guarda la respuesta y calcula cuánto saldo corresponde.
  completar(id: number, valores: number[], estrellas: number, comentario: string) {
    return this.guardar(() =>
      this.api.post<RespuestaDto>('/surveys/' + id + '/responses', {
        valores,
        estrellas,
        comentario,
      }),
    );
  }
  canjear(id: number) {
    return this.guardar(() => this.api.post<CanjeDto>('/rewards/' + id + '/redemptions', {}));
  }
  // Quitamos los espacios de los extremos y descartamos las líneas vacías antes de publicar.
  agregarEncuesta(
    titulo: string,
    preguntas: string[],
    descripcion: string,
    marca = '',
    apertura = '',
    cierre = '',
  ) {
    return this.guardar(() =>
      this.api.post('/admin/surveys', {
        titulo,
        preguntas: preguntas.map((p) => p.trim()).filter(Boolean),
        descripcion,
        marca: marca.trim(),
        apertura,
        cierre,
      }),
    );
  }
  cambiarEncuesta(id: number) {
    const survey = this.estado().encuestas.find((e) => e.id === id);
    if (survey)
      void this.guardar(() => this.api.patch('/admin/surveys/' + id, { activa: !survey.activa }));
  }
  // Convertimos los euros del formulario a los céntimos enteros que guarda la API.
  agregarPremio(nombre: string, euros: number) {
    return this.guardar(() =>
      this.api.post('/admin/rewards', {
        nombre,
        puntos: Math.round(euros * 100),
        descripcion: '',
      }),
    );
  }
  cambiarPremio(id: number) {
    const reward = this.estado().premios.find((p) => p.id === id);
    if (reward)
      void this.guardar(() => this.api.patch('/admin/rewards/' + id, { activo: !reward.activo }));
  }
  // Buscamos la cuenta por correo y enviamos el estado contrario al actual.
  cambiarUsuario(correo: string) {
    const user = this.estado().usuarios.find((u) => u.correo === correo);
    if (user)
      void this.guardar(() =>
        this.api.patch('/admin/users/' + encodeURIComponent(correo), {
          activo: !user.activo,
        }),
      );
  }
  cambiarRol(correo: string, rol: Rol) {
    return this.guardar(() =>
      this.api.patch('/admin/users/' + encodeURIComponent(correo), { rol }),
    );
  }
  entregarCheque(id: string) {
    return this.guardar(() => this.api.patch('/admin/redemptions/' + encodeURIComponent(id), {}));
  }
  // Calculamos la media de la valoración general de las respuestas de esa encuesta.
  promedio(id: number): string {
    const responses = this.estado().respuestas.filter((r) => r.encuestaId === id);
    return responses.length
      ? (responses.reduce((sum, r) => sum + r.estrellas, 0) / responses.length).toFixed(1)
      : '—';
  }
  // La API trabaja con céntimos enteros. Aquí convertimos la cantidad a euros para mostrarla.
  euros(cents: number): string {
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(
      cents / 100,
    );
  }
}
