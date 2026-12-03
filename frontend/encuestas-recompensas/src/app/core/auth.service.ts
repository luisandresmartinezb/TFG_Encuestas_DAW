import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
export type Rol = 'USER' | 'ADMIN';
export interface Sesion {
  nombre: string;
  email: string;
  rol: Rol;
}
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly estado = signal<Sesion | null>(this.leerSesion());
  readonly usuario = this.estado.asReadonly();
  readonly autenticado = computed(() => this.estado() !== null);
  private leerSesion(): Sesion | null {
    try {
      const data: unknown = JSON.parse(sessionStorage.getItem('encuestados_demo_sesion') ?? 'null');
      if (!data || typeof data !== 'object') return null;
      const d = data as Record<string, unknown>;
      if (
        typeof d['nombre'] !== 'string' ||
        typeof d['email'] !== 'string' ||
        !['USER', 'ADMIN'].includes(String(d['rol']))
      )
        return null;
      return d as unknown as Sesion;
    } catch {
      return null;
    }
  }
  // Solo demostración: estas credenciales no constituyen autenticación real.
  entrar(email: string, password: string): boolean {
    const correo = email.trim().toLowerCase();
    const sesion: Sesion | null =
      correo === 'usuario@demo.com' && password === 'Usuario123!'
        ? { nombre: 'Usuario de prueba', email: correo, rol: 'USER' }
        : correo === 'admin@demo.com' && password === 'Admin123!'
          ? { nombre: 'Administrador', email: correo, rol: 'ADMIN' }
          : null;
    if (!sesion) return false;
    try {
      sessionStorage.setItem('encuestados_demo_sesion', JSON.stringify(sesion));
    } catch {
      return false;
    }
    this.estado.set(sesion);
    void this.router.navigateByUrl(sesion.rol === 'ADMIN' ? '/admin' : '/dashboard');
    return true;
  }
  salir(): void {
    this.estado.set(null);
    try {
      sessionStorage.removeItem('encuestados_demo_sesion');
    } catch {
      /* La sesión en memoria ya está cerrada. */
    }
    void this.router.navigateByUrl('/');
  }
}
