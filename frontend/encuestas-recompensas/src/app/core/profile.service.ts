import { computed, inject, Injectable, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { PerfilDemo } from './demo-data.service';
@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly auth = inject(AuthService);
  private readonly revision = signal(0);
  readonly perfil = computed<PerfilDemo>(() => {
    this.revision();
    const u = this.auth.usuario();
    const base: PerfilDemo = {
      nombre: u?.nombre ?? '',
      apellidos: '',
      nick: '',
      correo: u?.email ?? '',
      telefono: '',
      foto: '',
    };
    if (!u) return base;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(this.key(u.email)) ?? 'null');
      if (!saved || typeof saved !== 'object') return base;
      for (const key of Object.keys(base) as (keyof PerfilDemo)[]) {
        const value = (saved as Record<string, unknown>)[key];
        if (typeof value === 'string') base[key] = value;
      }
      base.correo = u.email;
      if (!/^data:image\/(png|jpeg|webp);base64,/.test(base.foto)) base.foto = '';
      return base;
    } catch {
      return base;
    }
  });
  guardar(perfil: PerfilDemo): void {
    const u = this.auth.usuario();
    if (!u) throw new Error('Sesión requerida');
    localStorage.setItem(this.key(u.email), JSON.stringify({ ...perfil, correo: u.email }));
    this.revision.update((n) => n + 1);
  }
  private key(email: string): string {
    return 'encuestados_perfil_v1:' + email;
  }
}
