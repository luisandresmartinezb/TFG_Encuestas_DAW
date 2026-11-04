import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards';
export const routes: Routes = [
{path:'',title:'Inicio | Encuestados',loadComponent:()=>import('./features/home/home').then(m=>m.Home)},
{path:'login',loadComponent:()=>import('./features/auth/login/login').then(m=>m.Login)},
{path:'registro',loadComponent:()=>import('./features/auth/registro/registro').then(m=>m.Registro)},
{path:'dashboard',canActivate:[authGuard],loadComponent:()=>import('./features/dashboard/dashboard').then(m=>m.Dashboard)},
{path:'encuestas',canActivate:[authGuard],loadComponent:()=>import('./features/encuestas/encuestas').then(m=>m.Encuestas)},
{path:'recompensas',canActivate:[authGuard],loadComponent:()=>import('./features/recompensas/recompensas').then(m=>m.Recompensas)},
{path:'perfil',canActivate:[authGuard],loadComponent:()=>import('./features/perfil/perfil').then(m=>m.Perfil)},
{path:'admin',canActivate:[authGuard,adminGuard],loadComponent:()=>import('./features/admin/admin').then(m=>m.Admin)},
{path:'**',redirectTo:''}];
