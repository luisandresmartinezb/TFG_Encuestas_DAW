// Programado por Luis Andres.
// Recupera la sesión del servidor y gestiona el registro, el inicio de sesión y la salida.
import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';

export type Rol = 'USER' | 'ADMIN';
export interface Sesion {
  nombre: string;
  email: string;
  rol: Rol;
}
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);
  private readonly estado = signal<Sesion | null>(null);
  // Los componentes pueden leer la sesión. AuthService controla cuándo se modifica.
  readonly usuario = this.estado.asReadonly();
  readonly autenticado = computed(() => this.estado() !== null);
  // Las rutas protegidas esperan esta consulta para recuperar la sesión al recargar.
  readonly listo = this.api.get<Sesion>('/auth/me').then(
    (session) => this.estado.set(session),
    () => undefined,
  );
  async entrar(email: string, password: string): Promise<void> {
    await this.listo;
    await this.iniciar('/auth/login', { email, password });
  }
  async registrar(nombre: string, email: string, password: string): Promise<void> {
    await this.listo;
    await this.iniciar('/auth/register', { nombre, email, password });
  }
  // Tras recibir la sesión, enviamos a cada persona al panel que corresponde a su rol.
  private async iniciar(path: string, body: object): Promise<void> {
    const session = await this.api.post<Sesion>(path, body);
    this.estado.set(session);
    await this.router.navigateByUrl(session.rol === 'ADMIN' ? '/admin' : '/dashboard');
  }
  // El servidor borra la sesión y después Angular limpia su estado y vuelve a la portada.
  async salir(): Promise<void> {
    await this.api.post('/auth/logout', {});
    this.estado.set(null);
    await this.router.navigateByUrl('/');
  }
}
