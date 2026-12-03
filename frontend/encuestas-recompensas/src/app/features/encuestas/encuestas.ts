import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormArray, FormControl, Validators } from '@angular/forms';
import { DemoDataService, EncuestaDemo } from '../../core/demo-data.service';
@Component({
  selector: 'app-encuestas',
  imports: [ReactiveFormsModule],
  templateUrl: './encuestas.html',
  styleUrl: './encuestas.scss',
})
export class Encuestas {
  readonly demo = inject(DemoDataService);
  readonly seleccionada = signal<EncuestaDemo | null>(null);
  readonly mensaje = signal('');
  readonly respuestas = new FormArray<FormControl<number>>([]);
  abrir(e: EncuestaDemo): void {
    this.mensaje.set('');
    this.demo.error.set('');
    this.respuestas.clear();
    for (const _ of e.preguntas)
      this.respuestas.push(
        new FormControl(0, {
          nonNullable: true,
          validators: [Validators.min(1), Validators.max(5)],
        }),
      );
    this.seleccionada.set(e);
    setTimeout(() => document.getElementById('survey-title')?.focus());
  }
  cerrar(): void {
    const id = this.seleccionada()?.id;
    this.seleccionada.set(null);
    setTimeout(() => document.getElementById('survey-' + id)?.focus());
  }
  enviar(): void {
    if (this.respuestas.invalid) {
      this.respuestas.markAllAsTouched();
      return;
    }
    const e = this.seleccionada();
    if (e && this.demo.completar(e.id, this.respuestas.getRawValue())) {
      this.mensaje.set('¡Encuesta enviada! Has conseguido ' + e.puntos + ' puntos.');
      this.cerrar();
    }
  }
}
