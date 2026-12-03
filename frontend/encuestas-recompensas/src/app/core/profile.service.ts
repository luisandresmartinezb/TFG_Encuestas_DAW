// Programado por Luis Andres.
// Carga y guarda el perfil de la cuenta activa mediante la API.
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { ApiService } from './api.service';
import type { PerfilDto } from './workspace.service';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly data = signal<PerfilDto | null>(null);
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
      this.data.set(null);
      if (!session) return;
      let current = true;
      cleanup(() => {
        current = false;
      });
      void this.api.get<PerfilDto>('/me/profile').then(
        (profile) => {
          if (current) this.data.set(profile);
        },
        () => undefined,
      );
    });
  }
  async guardar(perfil: PerfilDto): Promise<void> {
    this.data.set(await this.api.patch<PerfilDto>('/me/profile', perfil));
  }
}
