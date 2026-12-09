// Programado por Luis Andres.
// Carga y guarda el perfil de la cuenta activa mediante la API.
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { ApiService, apiError } from './api.service';
import type { PerfilDto } from './workspace.service';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly data = signal<PerfilDto | null>(null);
  readonly errorCarga = signal('');
  private readonly reintentos = signal(0);
  readonly cargado = computed(() => {
    const profile = this.data();
    return profile !== null && profile.correo === this.auth.usuario()?.email;
  });
  // Mientras carga el perfil, usamos el nombre y correo que ya contiene la sesión.
  readonly perfil = computed<PerfilDto>(() => {
    const u = this.auth.usuario();
    const profile = this.data();
    return profile && profile.correo === u?.email
      ? profile
      : {
          nombre: u?.nombre ?? '',
          correo: u?.email ?? '',
          apellidos: '',
          nick: '',
          telefono: '',
          foto: '',
        };
  });
  // Volvemos a cargar el perfil cuando cambia la cuenta. Una respuesta anterior se descarta si la sesión ya cambió.
  constructor() {
    effect((cleanup) => {
      const session = this.auth.usuario();
      this.reintentos();
      this.data.set(null);
      this.errorCarga.set('');
      if (!session) return;
      let current = true;
      cleanup(() => {
        current = false;
      });
      void this.api.get<PerfilDto>('/me/profile').then(
        (profile) => {
          if (current) this.data.set(profile);
        },
        (error) => {
          if (current) this.errorCarga.set(apiError(error));
        },
      );
    });
  }
  // Cambiar esta señal vuelve a ejecutar el efecto de carga.
  recargar(): void {
    this.reintentos.update((valor) => valor + 1);
  }
  async guardar(perfil: PerfilDto): Promise<PerfilDto> {
    const session = this.auth.usuario();
    const guardado = await this.api.patch<PerfilDto>('/me/profile', perfil);
    // Aplicamos el perfil guardado solo si sigue abierta la misma sesión.
    if (session === this.auth.usuario()) this.data.set(guardado);
    return guardado;
  }
}
