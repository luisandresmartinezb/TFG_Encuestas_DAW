// Programado por Luis Andres.
// Abre una encuesta, recoge las valoraciones y muestra el resultado que confirma el servidor.
import { Component, computed, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormArray, FormControl, Validators } from '@angular/forms';
import { WorkspaceService, EncuestaDto } from '../../core/workspace.service';
import { SurveyBrand } from '../shared/survey-brand';
@Component({
  selector: 'app-encuestas',
  imports: [ReactiveFormsModule, SurveyBrand],
  templateUrl: './encuestas.html',
  styleUrl: './encuestas.scss',
})
export class Encuestas {
  readonly workspace = inject(WorkspaceService);
  readonly seleccionada = signal<EncuestaDto | null>(null);
  readonly mensaje = signal('');
  readonly busqueda = signal('');
  // La búsqueda se actualiza al cambiar el texto o el catálogo.
  readonly encuestasFiltradas = computed(() => {
    const texto = this.busqueda().trim().toLocaleLowerCase('es');
    return this.workspace.datos().encuestas.filter(({ titulo, descripcion, marca }) =>
      [titulo, descripcion, marca].join(' ').toLocaleLowerCase('es').includes(texto),
    );
  });
  readonly estrellas = new FormControl(-1, {
    nonNullable: true,
    validators: [Validators.min(0), Validators.max(5)],
  });
  readonly comentario = new FormControl('', {
    nonNullable: true,
    validators: [Validators.maxLength(1000)],
  });
  readonly respuestas = new FormArray<FormControl<number>>([]);
  // Creamos un campo por cada pregunta. El valor inicial es -1 porque elegir cero estrellas también es una respuesta válida.
  abrir(e: EncuestaDto): void {
    this.mensaje.set('');
    this.workspace.error.set('');
    this.respuestas.clear();
    this.estrellas.reset();
    this.comentario.reset();
    for (const _ of e.preguntas)
      this.respuestas.push(
        new FormControl(-1, {
          nonNullable: true,
          validators: [Validators.min(0), Validators.max(5)],
        }),
      );
    this.seleccionada.set(e);
    // Esperamos a que se muestre el formulario antes de llevar el foco a su título.
    setTimeout(() => document.getElementById('survey-title')?.focus());
  }
  cerrar(): void {
    const id = this.seleccionada()?.id;
    this.seleccionada.set(null);
    // Al cerrar, devolvemos el foco a la tarjeta desde la que se abrió la encuesta.
    setTimeout(() => document.getElementById('survey-' + id)?.focus());
  }
  // Solo cerramos el formulario cuando el servidor confirma que se guardó la respuesta.
  async enviar(): Promise<void> {
    if (this.respuestas.invalid || this.estrellas.invalid || this.comentario.invalid) {
      this.respuestas.markAllAsTouched();
      this.estrellas.markAsTouched();
      this.comentario.markAsTouched();
      return;
    }
    const e = this.seleccionada();
    if (!e) return;
    const response = await this.workspace.completar(
      e.id,
      this.respuestas.getRawValue(),
      this.estrellas.value,
      this.comentario.value,
    );
    if (response) {
      this.mensaje.set(
        response.puntos
          ? 'Encuesta enviada. Has sumado ' + this.workspace.euros(response.puntos) + ' a tu saldo.'
          : 'Encuesta enviada. Gracias por participar.',
      );
      this.cerrar();
    }
  }
}
