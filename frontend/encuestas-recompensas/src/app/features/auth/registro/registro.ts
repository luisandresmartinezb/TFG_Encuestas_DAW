// Programado por Luis Andres.
// Comprueba los campos y las contraseñas antes de pedir a la API que cree la cuenta.
import { Component, inject } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth.service';
import { apiError } from '../../../core/api.service';
// Esta comprobación compara los dos campos de contraseña antes de enviar el registro.
function coincidencia(control: AbstractControl): ValidationErrors | null {
  return control.get('password')?.value === control.get('confirmacion')?.value
    ? null
    : { coincidencia: true };
}
@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.scss',
})
export class Registro {
  private readonly fb = inject(FormBuilder);
  mostrar = false;
  mostrarConfirmacion = false;
  error = '';
  ocupado = false;
  private readonly auth = inject(AuthService);
  // El formulario combina las reglas de cada campo con la comparación de contraseñas.
  readonly form = this.fb.nonNullable.group(
    {
      nombre: ['', [Validators.required, Validators.maxLength(80), Validators.pattern(/\S/)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
      confirmacion: ['', Validators.required],
    },
    { validators: coincidencia },
  );
  async registrar(): Promise<void> {
    if (this.ocupado) return;
    this.error = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { nombre, email, password } = this.form.getRawValue();
    this.ocupado = true;
    try {
      await this.auth.registrar(nombre, email, password);
    } catch (error) {
      this.error = apiError(error);
    } finally {
      this.ocupado = false;
    }
  }
}
