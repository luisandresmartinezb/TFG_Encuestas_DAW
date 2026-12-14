// Programado por Luis Andres.
// Valida el formulario y pide a la API que compruebe el correo y la contraseña.
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { apiError } from '../../../core/api.service';
import { AuthService } from '../../../core/auth.service';

interface CuentaDemo {
  nombre: string;
  email: string;
  password: string;
}

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  mostrar = false;
  error = '';
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });
  ocupado = false;
  readonly cuentasDemo = signal<CuentaDemo[]>([]);

  constructor() {
    // El servidor de desarrollo y Docker local pueden servir el fichero de prueba.
    if (['localhost', '127.0.0.1'].includes(location.hostname)) {
      void fetch('/demo-local/credenciales.json')
        .then((response) =>
          response.ok && response.headers.get('content-type')?.includes('application/json')
            ? response.json()
            : [],
        )
        .then((cuentas) => this.cuentasDemo.set(cuentas))
        .catch(() => undefined);
    }
  }

  // Las cuentas de prueba pasan por la misma validación y la misma API que el acceso manual.
  async entrarDemo({ email, password }: CuentaDemo): Promise<void> {
    if (this.ocupado) return;
    this.form.setValue({ email, password });
    await this.iniciarSesion();
  }
  // Si faltan datos, marcamos los campos. Mientras esperamos a la API, evitamos que se envíe el formulario dos veces.
  async iniciarSesion(): Promise<void> {
    if (this.ocupado) return;
    this.error = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.ocupado = true;
    try {
      await this.auth.entrar(email, password);
    } catch (error) {
      this.error = apiError(error);
    } finally {
      this.ocupado = false;
    }
  }
}
