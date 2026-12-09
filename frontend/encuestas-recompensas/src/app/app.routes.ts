// Programado por Luis Andres.
// Asocia cada dirección con su pantalla y aplica las comprobaciones de acceso.
import { Routes } from '@angular/router';

import { authGuard, adminGuard } from './core/guards';

export const routes: Routes = [
  // Páginas públicas
  {
    path: '',
    title: 'Inicio | Encuestados',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },

  {
    path: 'ejemplo/encuestas',
    title: 'Ejemplo de encuesta | Encuestados',
    loadComponent: () => import('./features/home/public-preview').then((m) => m.PublicPreview),
  },

  {
    path: 'ejemplo/recompensas',
    title: 'Ejemplo de canje | Encuestados',
    // La misma vista de ejemplo usa este dato para mostrar el catálogo simulado.
    data: { recompensas: true },
    loadComponent: () => import('./features/home/public-preview').then((m) => m.PublicPreview),
  },

  {
    path: 'login',
    title: 'Iniciar sesión | Encuestados',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },

  {
    path: 'registro',
    title: 'Registro | Encuestados',
    loadComponent: () => import('./features/auth/registro/registro').then((m) => m.Registro),
  },

  // Panel de usuario
  {
    path: 'dashboard',
    title: 'Mi Dashboard | Encuestados',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
  },

  {
    path: 'encuestas',
    title: 'Mis Encuestas | Encuestados',
    canActivate: [authGuard],
    loadComponent: () => import('./features/encuestas/encuestas').then((m) => m.Encuestas),
  },

  {
    path: 'recompensas',
    title: 'Mis Recompensas | Encuestados',
    canActivate: [authGuard],
    loadComponent: () => import('./features/recompensas/recompensas').then((m) => m.Recompensas),
  },

  {
    path: 'perfil',
    title: 'Mi Perfil | Encuestados',
    canActivate: [authGuard],
    loadComponent: () => import('./features/perfil/perfil').then((m) => m.Perfil),
  },

  // Panel de administrador
  {
    path: 'admin',
    title: 'Administración | Encuestados',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/admin/admin').then((m) => m.Admin),
  },

  // La ruta comodín va al final porque Angular usa la primera coincidencia.
  {
    path: '**',
    redirectTo: '',
  },
];
