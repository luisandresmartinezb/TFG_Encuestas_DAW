import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { DemoDataService } from './demo-data.service';
import { ProfileService } from './profile.service';

describe('Flujos de demostración', () => {
  let auth: AuthService;
  let demo: DemoDataService;
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: { navigateByUrl: () => Promise.resolve(true) } }] });
    auth = TestBed.inject(AuthService);
    demo = TestBed.inject(DemoDataService);
  });
  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  it('rechaza credenciales incorrectas y conserva el rol de acceso', () => {
    expect(auth.entrar('usuario@demo.com', 'incorrecta')).toBe(false);
    expect(auth.autenticado()).toBe(false);
    expect(auth.entrar(' ADMIN@DEMO.COM ', 'Admin123!')).toBe(true);
    expect(auth.usuario()?.rol).toBe('ADMIN');
  });
  it('valida respuestas y evita puntos duplicados y exceso diario', () => {
    auth.entrar('usuario@demo.com', 'Usuario123!');
    expect(demo.completar(1, [0, 5])).toBe(false);
    expect(demo.completar(1, [5])).toBe(false);
    expect(demo.completar(1, [5, 4])).toBe(true);
    expect(demo.completar(1, [5, 4])).toBe(false);
    expect(demo.completar(2, [3, 4])).toBe(true);
    expect(demo.completar(3, [1, 2])).toBe(true);
    expect(demo.completar(4, [4, 4])).toBe(false);
    expect(demo.puntos()).toBe(300);
  });
  it('descuenta puntos una vez por canje y registra la entrega administrativa', () => {
    auth.entrar('usuario@demo.com', 'Usuario123!');
    expect(demo.canjear(1)).toBe(false);
    [1, 2, 3].forEach((id) => demo.completar(id, [4, 5]));
    expect(demo.canjear(1)).toBe(true);
    expect(demo.canjear(1)).toBe(false);
    expect(demo.puntos()).toBe(50);
    const id = demo.misCanjes()[0].id;
    auth.salir();
    auth.entrar('admin@demo.com', 'Admin123!');
    demo.entregarCheque(id);
    expect(demo.datos().cheques[0].estado).toBe('entregado');
    expect(demo.puntos()).toBe(0);
  });
  it('separa perfil y foto entre usuario y administrador', () => {
    const profiles = TestBed.inject(ProfileService);
    auth.entrar('usuario@demo.com', 'Usuario123!');
    profiles.guardar({
      ...profiles.perfil(),
      nombre: 'Ana',
      foto: 'data:image/png;base64,dGVzdA==',
    });
    auth.salir();
    auth.entrar('admin@demo.com', 'Admin123!');
    expect(profiles.perfil().nombre).toBe('Administrador');
    expect(profiles.perfil().foto).toBe('');
    auth.salir();
    auth.entrar('usuario@demo.com', 'Usuario123!');
    expect(profiles.perfil().nombre).toBe('Ana');
  });
  it('impide gestionar encuestas al usuario y responder encuestas pausadas', () => {
    auth.entrar('usuario@demo.com', 'Usuario123!');
    expect(demo.agregarEncuesta('Nueva', 100, ['Pregunta'], '')).toBe(false);
    auth.salir();
    auth.entrar('admin@demo.com', 'Admin123!');
    demo.cambiarEncuesta(1);
    auth.salir();
    auth.entrar('usuario@demo.com', 'Usuario123!');
    expect(demo.completar(1, [4, 4])).toBe(false);
  });
  it('no asigna puntos si el almacenamiento falla', () => {
    auth.entrar('usuario@demo.com', 'Usuario123!');
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new Error('Quota');
    };
    try {
      expect(demo.completar(1, [4, 4])).toBe(false);
      expect(demo.puntos()).toBe(0);
    } finally {
      Storage.prototype.setItem = original;
    }
  });
});

