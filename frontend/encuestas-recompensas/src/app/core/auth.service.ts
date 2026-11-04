import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
export type Rol = 'USER' | 'ADMIN';
export interface Sesion { nombre: string; email: string; rol: Rol; }
@Injectable({providedIn:'root'})
export class AuthService {
  // Solo DEMOSTRACIÓN local. Nunca usar credenciales fijas en producción.
  private readonly estado = signal<Sesion | null>(this.leerSesion());
  readonly usuario = this.estado.asReadonly();
  readonly autenticado = computed(() => this.estado() !== null);
  constructor(private router: Router) {}
  private leerSesion(): Sesion | null {
    try {
      const raw = sessionStorage.getItem('encuestados_demo_sesion');
      if (!raw) return null;
      const data = JSON.parse(raw) as Sesion;
      return data.rol === 'ADMIN' || data.rol === 'USER' ? data : null;
    } catch { return null; }
  }
  entrar(email: string, password: string): boolean {
    const correo = email.trim().toLowerCase();
    let sesion: Sesion | null = null;
    if (correo === 'usuario@demo.com' && password === 'Usuario123!') {
      sesion = { nombre: 'Usuario de prueba', email: correo, rol: 'USER' };
    } else if (correo === 'admin@demo.com' && password === 'Admin123!') {
      sesion = { nombre: 'Administrador', email: correo, rol: 'ADMIN' };
    }
    if (!sesion) return false;
    this.estado.set(sesion);
    sessionStorage.setItem('encuestados_demo_sesion', JSON.stringify(sesion));
    void this.router.navigateByUrl(sesion.rol === 'ADMIN' ? '/admin' : '/dashboard');
    return true;
  }
  salir(): void {
    this.estado.set(null);
    sessionStorage.removeItem('encuestados_demo_sesion');
    void this.router.navigateByUrl('/');
  }
}
