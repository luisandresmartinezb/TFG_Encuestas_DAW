import { inject, Injectable, InjectionToken } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { Sesion } from './auth.service';
import type {
  EncuestaDemo,
  PremioDemo,
  PerfilDemo,
  UsuarioDemo,
  CanjeDemo,
  RespuestaDemo,
} from './demo-data.service';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => '/api',
});
export interface Credentials {
  email: string;
  password: string;
}
export interface Registration extends Credentials {
  nombre: string;
}
export interface DashboardDto {
  puntos: number;
  completadas: number;
  canjes: number;
  restantesHoy: number;
}
export interface ApiError {
  error: { code: string; message: string; fields?: Record<string, string> };
}
export interface SurveyResultDto {
  encuestaId: number;
  totalRespuestas: number;
  promedio: number | null;
}

/** Adaptador preparado; la interfaz actual utiliza DemoDataService.
 * El backend debe emitir una cookie HttpOnly y comprobar CSRF, roles y límites.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL).replace(/\/$/, '');
  private get<T>(path: string): Observable<T> {
    return this.http.get<T>(this.base + path, { withCredentials: true });
  }
  private post<T>(path: string, body: unknown): Observable<T> {
    return this.http.post<T>(this.base + path, body, { withCredentials: true });
  }
  private patch<T>(path: string, body: unknown): Observable<T> {
    return this.http.patch<T>(this.base + path, body, { withCredentials: true });
  }
  login(body: Credentials): Observable<Sesion> {
    return this.post('/auth/login', body);
  }
  register(body: Registration): Observable<Sesion> {
    return this.post('/auth/register', body);
  }
  session(): Observable<Sesion> {
    return this.get('/auth/me');
  }
  logout(): Observable<void> {
    return this.post('/auth/logout', {});
  }
  profile(): Observable<PerfilDemo> {
    return this.get('/me/profile');
  }
  updateProfile(body: Omit<PerfilDemo, 'foto' | 'correo'>): Observable<PerfilDemo> {
    return this.patch('/me/profile', body);
  }
  uploadPhoto(file: File): Observable<{ url: string }> {
    const data = new FormData();
    data.append('foto', file);
    return this.post('/me/photo', data);
  }
  deletePhoto(): Observable<void> {
    return this.http.delete<void>(this.base + '/me/photo', { withCredentials: true });
  }
  dashboard(): Observable<DashboardDto> {
    return this.get('/me/dashboard');
  }
  surveys(): Observable<EncuestaDemo[]> {
    return this.get('/surveys');
  }
  respond(id: number, valores: number[]): Observable<DashboardDto> {
    return this.post('/surveys/' + id + '/responses', { valores });
  }
  rewards(): Observable<PremioDemo[]> {
    return this.get('/rewards');
  }
  redeem(id: number): Observable<CanjeDemo> {
    return this.post('/rewards/' + id + '/redemptions', {});
  }
  redemptions(): Observable<CanjeDemo[]> {
    return this.get('/me/redemptions');
  }
  users(): Observable<UsuarioDemo[]> {
    return this.get('/admin/users');
  }
  updateUser(
    correo: string,
    body: { activo?: boolean; rol?: 'USER' | 'ADMIN' },
  ): Observable<UsuarioDemo> {
    return this.patch('/admin/users/' + encodeURIComponent(correo), body);
  }
  createSurvey(body: Omit<EncuestaDemo, 'id'>): Observable<EncuestaDemo> {
    return this.post('/admin/surveys', body);
  }
  updateSurvey(id: number, body: Partial<Omit<EncuestaDemo, 'id'>>): Observable<EncuestaDemo> {
    return this.patch('/admin/surveys/' + id, body);
  }
  createReward(body: Omit<PremioDemo, 'id'>): Observable<PremioDemo> {
    return this.post('/admin/rewards', body);
  }
  updateReward(id: number, body: Partial<Omit<PremioDemo, 'id'>>): Observable<PremioDemo> {
    return this.patch('/admin/rewards/' + id, body);
  }
  results(): Observable<SurveyResultDto[]> {
    return this.get('/admin/results');
  }
  responses(): Observable<RespuestaDemo[]> {
    return this.get('/admin/responses');
  }
  allRedemptions(): Observable<CanjeDemo[]> {
    return this.get('/admin/redemptions');
  }
  deliverCheque(id: string): Observable<CanjeDemo> {
    return this.patch('/admin/redemptions/' + encodeURIComponent(id), { estado: 'entregado' });
  }
}
