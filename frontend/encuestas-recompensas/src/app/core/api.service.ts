// Programado por Luis Andres.
// Centraliza las llamadas HTTP y convierte los errores de la API en mensajes que puede leer el usuario.
import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

// La API envía sus errores como un objeto con un mensaje. Si falla la conexión usamos un mensaje general.
export function apiError(error: unknown): string {
  return error instanceof HttpErrorResponse && typeof error.error?.error?.message === 'string'
    ? error.error.error.message
    : 'No se pudo conectar con Encuestados. Inténtalo de nuevo.';
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  // GET consulta datos, POST envía una acción nueva y PATCH cambia datos existentes.
  // El genérico T indica la forma esperada de la respuesta en TypeScript.
  get<T>(path: string): Promise<T> {
    return firstValueFrom(this.http.get<T>('/api' + path));
  }

  post<T>(path: string, body: unknown): Promise<T> {
    return firstValueFrom(this.http.post<T>('/api' + path, body));
  }

  patch<T>(path: string, body: unknown): Promise<T> {
    return firstValueFrom(this.http.patch<T>('/api' + path, body));
  }
}
