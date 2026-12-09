import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService, Sesion } from './auth.service';
import { adminGuard, authGuard } from './guards';

@Component({ template: '' })
class Pantalla {}

// Probamos la navegación directa mientras la respuesta de sesión está pendiente.
describe('Acceso a /admin', () => {
  it.each([
    { rol: 'ADMIN', destino: '/admin' },
    { rol: 'USER', destino: '/dashboard' },
    { rol: null, destino: '/login' },
  ] as const)(
    'redirige a $destino con el rol $rol al recuperar la sesión',
    async ({ rol, destino }) => {
      const usuario = signal<Sesion | null>(null);
      let terminarRecuperacion!: () => void;
      const recuperacion = new Promise<void>((resolve) => {
        terminarRecuperacion = resolve;
      });
      TestBed.configureTestingModule({
        providers: [
          {
            provide: AuthService,
            useValue: {
              usuario,
              autenticado: () => usuario() !== null,
              listo: recuperacion,
            },
          },
          provideRouter([
            { path: 'admin', component: Pantalla, canActivate: [authGuard, adminGuard] },
            { path: 'dashboard', component: Pantalla },
            { path: 'login', component: Pantalla },
          ]),
        ],
      });

      const harness = await RouterTestingHarness.create();
      const router = TestBed.inject(Router);
      const navegacion = harness.navigateByUrl('/admin');
      TestBed.tick();
      if (rol) usuario.set({ email: 'demo@example.com', nombre: 'Demo', rol });
      terminarRecuperacion();

      await navegacion;
      expect(router.url).toBe(destino);
    },
  );
});
