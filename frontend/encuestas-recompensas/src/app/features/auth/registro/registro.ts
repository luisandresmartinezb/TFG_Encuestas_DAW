import { Component, inject } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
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
  enviado = false;
  readonly form = this.fb.nonNullable.group(
    {
      nombre: ['', [Validators.required, Validators.maxLength(80), Validators.pattern(/\S/)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
      confirmacion: ['', Validators.required],
    },
    { validators: coincidencia },
  );
  registrar(): void {
    this.enviado = false;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviado = true;
    this.form.controls.password.reset();
    this.form.controls.confirmacion.reset();
  }
}
