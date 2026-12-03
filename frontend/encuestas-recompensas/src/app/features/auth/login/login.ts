// Programado por Luis Andres.
// Valida el formulario y pide a la API que compruebe el correo y la contraseña.
import { Component, inject, isDevMode, signal } from '@angular/core';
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
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  mostrar = false;
  error = '';
  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });
  ocupado = false;
  readonly cuentasDemo = signal<CuentaDemo[]>([]);

  constructor() {
    if (isDevMode() && ['localhost', '127.0.0.1'].includes(location.hostname)) {
      void fetch('/demo-local/credenciales.json')
        .then((response) => response.ok ? response.json() : [])
        .then((cuentas) => this.cuentasDemo.set(cuentas))
        .catch(() => undefined);
    }
  }

  rellenarDemo({ email, password }: CuentaDemo): void {
    this.error = '';
    this.form.setValue({ email, password });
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
