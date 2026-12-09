import { Component, computed, inject, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { WorkspaceService } from '../../core/workspace.service';

@Component({
  selector: 'app-admin-resultados',
  imports: [DatePipe],
  templateUrl: './admin-resultados.html',
  styleUrl: './admin-resultados.scss',
})
export class AdminResultados {
  readonly workspace = inject(WorkspaceService);
  // El panel principal pasa el contador para reutilizar la cifra del resumen.
  readonly activas = input.required<number>();
  // El índice del array representa una valoración de 0 a 5 estrellas.
  readonly resultados = computed(() => {
    const { encuestas, respuestas } = this.workspace.datos();
    const recuentosPorEncuesta = new Map<number, number[]>();
    for (const respuesta of respuestas) {
      const recuentos = recuentosPorEncuesta.get(respuesta.encuestaId) ?? [0, 0, 0, 0, 0, 0];
      recuentos[respuesta.estrellas] += 1;
      recuentosPorEncuesta.set(respuesta.encuestaId, recuentos);
    }
    // Las encuestas sin respuestas también aparecen con los seis recuentos a cero.
    return encuestas.map((encuesta) => {
      const recuentos = recuentosPorEncuesta.get(encuesta.id) ?? [0, 0, 0, 0, 0, 0];
      return { encuesta, recuentos, total: recuentos.reduce((sum, count) => sum + count, 0) };
    });
  });
}
