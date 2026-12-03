import { computed, inject, Injectable, signal } from '@angular/core';
import { AuthService, Rol } from './auth.service';
import { ProfileService } from './profile.service';

export interface EncuestaDemo {
  id: number;
  titulo: string;
  descripcion: string;
  puntos: number;
  activa: boolean;
  preguntas: string[];
}
export interface PremioDemo {
  id: number;
  nombre: string;
  puntos: number;
  descripcion: string;
  activo: boolean;
}
export interface PerfilDemo {
  nombre: string;
  apellidos: string;
  nick: string;
  correo: string;
  telefono: string;
  foto: string;
}
export interface UsuarioDemo {
  nombre: string;
  correo: string;
  rol: Rol;
  activo: boolean;
}
export interface RespuestaDemo {
  id: string;
  correo: string;
  encuestaId: number;
  titulo: string;
  valores: number[];
  puntos: number;
  fecha: string;
}
export interface CanjeDemo {
  id: string;
  correo: string;
  premioId: number;
  nombre: string;
  puntos: number;
  fecha: string;
  estado: 'pendiente' | 'entregado';
}
interface Estado {
  encuestas: EncuestaDemo[];
  premios: PremioDemo[];
  usuarios: UsuarioDemo[];
  respuestas: RespuestaDemo[];
  cheques: CanjeDemo[];
}
export const LIMITE_DIARIO = 3;

@Injectable({ providedIn: 'root' })
export class DemoDataService {
  private readonly auth = inject(AuthService);
  private readonly profiles = inject(ProfileService);
  private readonly key = 'encuestados_demo_v3';
  readonly error = signal('');
  private readonly initial: Estado = {
    encuestas: [
      {
        id: 1,
        titulo: 'Hábitos digitales',
        descripcion: 'Tu opinión sobre la tecnología que utilizas cada día.',
        puntos: 100,
        activa: true,
        preguntas: [
          '¿Qué satisfacción tienes con las aplicaciones que utilizas?',
          '¿Cómo valoras la facilidad de uso de tus dispositivos?',
        ],
      },
      {
        id: 2,
        titulo: 'Experiencia de compra',
        descripcion: 'Ayúdanos a mejorar la experiencia de compra.',
        puntos: 100,
        activa: true,
        preguntas: [
          '¿Cómo valoras la atención recibida?',
          '¿Qué satisfacción tienes con la relación calidad-precio?',
        ],
      },
      {
        id: 3,
        titulo: 'Ocio y cultura',
        descripcion: 'Comparte tu valoración de las actividades culturales.',
        puntos: 100,
        activa: true,
        preguntas: [
          '¿Cómo valoras la oferta cultural de tu ciudad?',
          '¿Qué satisfacción tienes con los espacios de ocio?',
        ],
      },
      {
        id: 4,
        titulo: 'Movilidad',
        descripcion: 'Valora los desplazamientos de tu día a día.',
        puntos: 100,
        activa: true,
        preguntas: [
          '¿Cómo valoras el transporte público?',
          '¿Cómo valoras la accesibilidad de tu entorno?',
        ],
      },
    ],
    premios: [
      {
        id: 1,
        nombre: 'Cheque de 5 €',
        puntos: 250,
        descripcion: 'Cheque ficticio para probar el flujo de canje.',
        activo: true,
      },
      {
        id: 2,
        nombre: 'Cheque de 10 €',
        puntos: 500,
        descripcion: 'Cheque ficticio para probar el flujo de canje.',
        activo: true,
      },
    ],
    usuarios: [
      { nombre: 'Usuario de prueba', correo: 'usuario@demo.com', rol: 'USER', activo: true },
      { nombre: 'Administrador', correo: 'admin@demo.com', rol: 'ADMIN', activo: true },
    ],
    respuestas: [],
    cheques: [],
  };
  private readonly estado = signal<Estado>(this.leer());
  readonly datos = computed(() => {
    const d = this.estado(),
      correo = this.auth.usuario()?.email;
    return {
      ...d,
      perfil: this.profiles.perfil(),
      completadas: d.respuestas.filter((r) => r.correo === correo).map((r) => r.encuestaId),
      canjes: d.cheques.filter((c) => c.correo === correo).map((c) => c.premioId),
    };
  });
  readonly misRespuestas = computed(() =>
    this.estado().respuestas.filter((r) => r.correo === this.auth.usuario()?.email),
  );
  readonly misCanjes = computed(() =>
    this.estado().cheques.filter((r) => r.correo === this.auth.usuario()?.email),
  );
  private leer(): Estado {
    try {
      const raw = localStorage.getItem(this.key);
      if (!raw) return structuredClone(this.initial);
      const d = JSON.parse(raw) as Estado;
      if (
        !Array.isArray(d.encuestas) ||
        !Array.isArray(d.premios) ||
        !Array.isArray(d.usuarios) ||
        !Array.isArray(d.respuestas) ||
        !Array.isArray(d.cheques)
      )
        return structuredClone(this.initial);
      return d;
    } catch {
      return structuredClone(this.initial);
    }
  }
  private guardar(d: Estado): boolean {
    this.error.set('');
    try {
      localStorage.setItem(this.key, JSON.stringify(d));
      this.estado.set(d);
      return true;
    } catch {
      this.error.set(
        'No se pudieron guardar los datos. Comprueba el almacenamiento del navegador.',
      );
      return false;
    }
  }
  private admin(): boolean {
    return this.auth.usuario()?.rol === 'ADMIN';
  }
  private fechaLocal(fecha: string): string {
    return new Date(fecha).toLocaleDateString('en-CA');
  }
  realizadasHoy(): number {
    const hoy = new Date().toLocaleDateString('en-CA');
    return this.misRespuestas().filter((r) => this.fechaLocal(r.fecha) === hoy).length;
  }
  restantesHoy(): number {
    return Math.max(0, LIMITE_DIARIO - this.realizadasHoy());
  }
  puntos(): number {
    return (
      this.misRespuestas().reduce((s, r) => s + r.puntos, 0) -
      this.misCanjes().reduce((s, c) => s + c.puntos, 0)
    );
  }
  completar(id: number, valores: number[]): boolean {
    this.error.set('');
    const u = this.auth.usuario(),
      d = this.estado(),
      e = d.encuestas.find((e) => e.id === id);
    const active = d.usuarios.find((x) => x.correo === u?.email);
    if (!u || u.rol !== 'USER' || active?.activo === false) {
      this.error.set('Esta cuenta no puede responder encuestas.');
      return false;
    }
    if (!e?.activa || this.datos().completadas.includes(id)) {
      this.error.set('La encuesta ya está completada o no está disponible.');
      return false;
    }
    if (this.restantesHoy() === 0) {
      this.error.set('Has alcanzado el límite de 3 encuestas al día. Vuelve mañana.');
      return false;
    }
    if (
      valores.length !== e.preguntas.length ||
      valores.some((v) => !Number.isInteger(v) || v < 1 || v > 5)
    ) {
      this.error.set('Responde todas las preguntas con una valoración del 1 al 5.');
      return false;
    }
    return this.guardar({
      ...d,
      respuestas: [
        ...d.respuestas,
        {
          id: crypto.randomUUID(),
          correo: u.email,
          encuestaId: id,
          titulo: e.titulo,
          valores: [...valores],
          puntos: e.puntos,
          fecha: new Date().toISOString(),
        },
      ],
    });
  }
  canjear(id: number): boolean {
    this.error.set('');
    const d = this.estado(),
      p = d.premios.find((p) => p.id === id),
      u = this.auth.usuario();
    if (!u || u.rol !== 'USER' || d.usuarios.find((x) => x.correo === u.email)?.activo === false) {
      this.error.set('Esta cuenta no puede canjear premios.');
      return false;
    }
    if (!p?.activo || this.puntos() < p.puntos || this.datos().canjes.includes(id)) {
      this.error.set('No hay puntos suficientes, el premio está pausado o ya se ha canjeado.');
      return false;
    }
    return this.guardar({
      ...d,
      cheques: [
        ...d.cheques,
        {
          id: crypto.randomUUID(),
          correo: u.email,
          premioId: id,
          nombre: p.nombre,
          puntos: p.puntos,
          fecha: new Date().toISOString(),
          estado: 'pendiente',
        },
      ],
    });
  }
  agregarEncuesta(
    titulo: string,
    puntos: number,
    preguntas: string[],
    descripcion: string,
  ): boolean {
    if (!this.admin()) return false;
    const clean = preguntas.map((p) => p.trim()).filter(Boolean);
    if (
      !titulo.trim() ||
      titulo.length > 120 ||
      !Number.isInteger(puntos) ||
      puntos < 1 ||
      puntos > 10000 ||
      clean.length < 1 ||
      clean.length > 10 ||
      clean.some((p) => p.length > 250)
    ) {
      this.error.set('Introduce un título, de 1 a 10 preguntas y entre 1 y 10 000 puntos enteros.');
      return false;
    }
    const d = this.estado();
    return this.guardar({
      ...d,
      encuestas: [
        ...d.encuestas,
        {
          id: Date.now(),
          titulo: titulo.trim(),
          descripcion: descripcion.trim(),
          puntos,
          activa: true,
          preguntas: clean,
        },
      ],
    });
  }
  cambiarEncuesta(id: number): void {
    if (this.admin()) {
      const d = this.estado();
      this.guardar({
        ...d,
        encuestas: d.encuestas.map((e) => (e.id === id ? { ...e, activa: !e.activa } : e)),
      });
    }
  }
  agregarPremio(nombre: string, puntos: number): boolean {
    if (!this.admin()) return false;
    if (
      !nombre.trim() ||
      nombre.length > 120 ||
      !Number.isInteger(puntos) ||
      puntos < 1 ||
      puntos > 100000
    ) {
      this.error.set('Introduce un nombre y un coste entero entre 1 y 100 000.');
      return false;
    }
    const d = this.estado();
    return this.guardar({
      ...d,
      premios: [
        ...d.premios,
        {
          id: Date.now(),
          nombre: nombre.trim(),
          puntos,
          descripcion: 'Cheque de demostración. No tiene valor monetario.',
          activo: true,
        },
      ],
    });
  }
  cambiarPremio(id: number): void {
    if (this.admin()) {
      const d = this.estado();
      this.guardar({
        ...d,
        premios: d.premios.map((p) => (p.id === id ? { ...p, activo: !p.activo } : p)),
      });
    }
  }
  cambiarUsuario(correo: string): void {
    if (!this.admin() || correo === this.auth.usuario()?.email) return;
    const d = this.estado();
    this.guardar({
      ...d,
      usuarios: d.usuarios.map((u) => (u.correo === correo ? { ...u, activo: !u.activo } : u)),
    });
  }
  entregarCheque(id: string): void {
    if (this.admin()) {
      const d = this.estado();
      this.guardar({
        ...d,
        cheques: d.cheques.map((c) => (c.id === id ? { ...c, estado: 'entregado' } : c)),
      });
    }
  }
  promedio(id: number): string {
    const valores = this.estado()
      .respuestas.filter((r) => r.encuestaId === id)
      .flatMap((r) => r.valores);
    return valores.length ? (valores.reduce((a, b) => a + b, 0) / valores.length).toFixed(1) : '—';
  }
}
