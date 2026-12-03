// Programado por Luis Andres.
// Comprueba la sesión y el rol antes de abrir pantallas protegidas.
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.listo;
  return auth.autenticado() || router.createUrlTree(['/login']);
};
export const adminGuard: CanActivateFn = () =>
  inject(AuthService).usuario()?.rol === 'ADMIN' || inject(Router).createUrlTree(['/dashboard']);
