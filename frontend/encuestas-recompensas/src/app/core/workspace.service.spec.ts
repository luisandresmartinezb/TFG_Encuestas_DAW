// Programado por Luis Andres.
// Comprueba la sesión y el envío de valoraciones a la API mediante respuestas simuladas.
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';
import { WorkspaceService } from './workspace.service';

describe('Sesión y encuestas por API', () => {
  let http: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => http.verify());

  it('recupera la identidad y el rol del servidor', async () => {
    http
      .expectOne('/api/auth/me')
      .flush({ email: 'admin@example.com', nombre: 'Admin', rol: 'ADMIN' });
    await auth.listo;
    expect(auth.usuario()?.rol).toBe('ADMIN');
  });

  it('mantiene al visitante sin sesión si la API devuelve 401', async () => {
    http.expectOne('/api/auth/me').flush(null, { status: 401, statusText: 'Unauthorized' });
    await auth.listo;
    expect(auth.autenticado()).toBe(false);
  });

  it('envía estrellas y comentario y muestra el saldo confirmado por la API', async () => {
    http.expectOne('/api/auth/me').flush({ email: 'ana@example.com', nombre: 'Ana', rol: 'USER' });
    await auth.listo;
    const service = TestBed.inject(WorkspaceService);
    const workspace = {
      encuestas: [],
      premios: [],
      usuarios: [],
      respuestas: [],
      cheques: [],
      saldo: 0,
      progreso: 0,
      meta: 8,
    };
    TestBed.tick();
    http.expectOne('/api/me/profile').flush({ correo: 'ana@example.com', nombre: 'Ana' });
    http.expectOne('/api/workspace').flush(workspace);
    const pending = service.completar(7, [0, 3], 3, 'Mi experiencia');
    const request = http.expectOne('/api/surveys/7/responses');
    expect(request.request.body).toEqual({
      valores: [0, 3],
      estrellas: 3,
      comentario: 'Mi experiencia',
    });
    request.flush({ puntos: 500 });
    await Promise.resolve();
    http.expectOne('/api/workspace').flush({ ...workspace, saldo: 500 });
    expect((await pending)?.puntos).toBe(500);
    expect(service.puntos()).toBe(500);
  });

  it('conserva el saldo y muestra el motivo cuando la API rechaza un canje', async () => {
    const correo = 'ana@example.com';
    http.expectOne('/api/auth/me').flush({ email: correo, nombre: 'Ana', rol: 'USER' });
    await auth.listo;
    const service = TestBed.inject(WorkspaceService);
    TestBed.tick();
    http.expectOne('/api/me/profile').flush({ correo, nombre: 'Ana' });
    http.expectOne('/api/workspace').flush({
      encuestas: [],
      premios: [],
      usuarios: [],
      respuestas: [],
      cheques: [],
      saldo: 500,
      progreso: 0,
      meta: 8,
    });

    const canje = service.canjear(8);
    const request = http.expectOne({ method: 'POST', url: '/api/rewards/8/redemptions' });
    request.flush({ error: { message: 'Saldo insuficiente.' } }, {
      status: 409,
      statusText: 'Conflict',
    });

    expect(await canje).toBeNull();
    expect(service.puntos()).toBe(500);
    expect(service.error()).toBe('Saldo insuficiente.');
    expect(service.ocupado()).toBe(false);
    http.expectNone('/api/workspace');
  });
});
