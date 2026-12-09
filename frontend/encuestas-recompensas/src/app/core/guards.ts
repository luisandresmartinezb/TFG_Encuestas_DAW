// Programado por Luis Andres.
// Comprueba la sesión y el rol antes de abrir pantallas protegidas.
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.listo;
  // Angular interpreta el UrlTree como una redirección a la página de acceso.
  return auth.autenticado() || router.createUrlTree(['/login']);
};
export const adminGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // Al recargar /admin, el rol llega con la misma consulta que recupera la sesión.
  await auth.listo;
  return auth.usuario()?.rol === 'ADMIN' || router.createUrlTree(['/dashboard']);
};
