// Programado por Luis Andres.
// Comprueba que el componente puede crearse con la configuración que necesita.
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Perfil } from './perfil';

describe('Perfil', () => {
  let component: Perfil;
  let fixture: ComponentFixture<Perfil>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
      imports: [Perfil],
    }).compileComponents();

    fixture = TestBed.createComponent(Perfil);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.each(['ADMIN', 'USER'])('guarda el nombre y la foto desde el formulario para %s', async (rol) => {
    const http = TestBed.inject(HttpTestingController);
    const correo = 'demo@encuestados.local';
    const original = { nombre: 'Demo', correo, apellidos: '', nick: '', telefono: '', foto: '' };
    http.expectOne('/api/auth/me').flush({ email: correo, nombre: original.nombre, rol });
    await component.auth.listo;
    fixture.detectChanges();
    http.expectOne('/api/me/profile').flush(original);
    await fixture.whenStable();
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const nombre = host.querySelector<HTMLInputElement>('[formControlName="nombre"]')!;
    nombre.value = 'Nombre actualizado';
    nombre.dispatchEvent(new Event('input'));
    const foto = 'data:image/jpeg;base64,AAAA';
    component.imagen.set(foto);
    host.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    const request = http.expectOne({ method: 'PATCH', url: '/api/me/profile' });
    expect(request.request.body).toEqual({ ...original, nombre: nombre.value, foto });
    request.flush(request.request.body);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.profiles.perfil().foto).toBe(foto);
    expect(host.querySelector('[role="status"]')?.textContent).toContain('Cambios guardados');
    http.verify();
  });
});
