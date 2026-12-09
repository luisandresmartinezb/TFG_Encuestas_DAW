// Programado por Luis Andres.
// Comprueba que el componente puede crearse con la configuración que necesita.
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Registro } from './registro';
import { AuthService } from '../../../core/auth.service';

describe('Registro', () => {
  let component: Registro;
  let fixture: ComponentFixture<Registro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
      imports: [Registro],
    }).compileComponents();

    fixture = TestBed.createComponent(Registro);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('crea una cuenta con el nombre elegido e inicia su sesión', async () => {
    const http = TestBed.inject(HttpTestingController);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    http.expectOne('/api/auth/me').flush(null, { status: 401, statusText: 'Unauthorized' });
    await TestBed.inject(AuthService).listo;
    component.form.setValue({
      nombre: 'Ana',
      email: 'ana@example.com',
      password: 'clave-de-prueba',
      confirmacion: 'clave-de-prueba',
    });

    fixture.detectChanges();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    await Promise.resolve();

    const registro = http.expectOne({ method: 'POST', url: '/api/auth/register' });
    expect(registro.request.body).toEqual({
      nombre: 'Ana',
      email: 'ana@example.com',
      password: 'clave-de-prueba',
    });
    registro.flush({ nombre: 'Ana', email: 'ana@example.com', rol: 'USER' });
    await fixture.whenStable();

    expect(navegar).toHaveBeenCalledWith('/dashboard');
    http.verify();
  });
});
