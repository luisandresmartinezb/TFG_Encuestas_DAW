// Programado por Luis Andres.
// Comprueba que el componente puede crearse con la configuración que necesita.
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Login } from './login';
import { AuthService } from '../../../core/auth.service';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
      imports: [Login],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('envía el acceso de la cuenta de demostración al pulsar su botón', async () => {
    const entrar = vi.spyOn(TestBed.inject(AuthService), 'entrar').mockResolvedValue();
    component.cuentasDemo.set([
      { nombre: 'Luis', email: 'luis@example.com', password: 'clave-de-prueba' },
    ]);
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.demo-accounts button').click();
    await fixture.whenStable();

    expect(entrar).toHaveBeenCalledWith('luis@example.com', 'clave-de-prueba');
  });
});
