import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
// Guardas solo de navegación; el backend deberá verificar permisos de verdad.
export const authGuard: CanActivateFn = () =>
  inject(AuthService).autenticado() || inject(Router).createUrlTree(['/login']);
export const adminGuard: CanActivateFn = () =>
  inject(AuthService).usuario()?.rol === 'ADMIN' || inject(Router).createUrlTree(['/dashboard']);
