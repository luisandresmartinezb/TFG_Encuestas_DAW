// Programado por Luis Andres.
// Gestiona la navegación por pestañas y el envío de los formularios del administrador.
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { WorkspaceService } from '../../core/workspace.service';
import { AuthService } from '../../core/auth.service';
import { SurveyBrand } from '../shared/survey-brand';
type Tab = 'resumen' | 'usuarios' | 'encuestas' | 'recompensas' | 'estadisticas';
@Component({
  selector: 'app-admin',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, SurveyBrand],
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class Admin {
  readonly workspace = inject(WorkspaceService);
  readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  readonly activas = computed(
    () => this.workspace.datos().encuestas.filter((e) => e.activa).length,
  );
  readonly mensaje = signal('');
  readonly resultados = computed(() => {
    const { encuestas, respuestas } = this.workspace.datos();
    const grupos = new Map<number, number[]>();
    for (const respuesta of respuestas) {
      const recuentos = grupos.get(respuesta.encuestaId) ?? [0, 0, 0, 0, 0, 0];
      recuentos[respuesta.estrellas] += 1;
      grupos.set(respuesta.encuestaId, recuentos);
    }
    return encuestas.map((encuesta) => {
      const recuentos = grupos.get(encuesta.id) ?? [0, 0, 0, 0, 0, 0];
      return { encuesta, recuentos, total: recuentos.reduce((sum, count) => sum + count, 0) };
    });
  });
  tab: Tab = 'resumen';
  readonly encuesta = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(120), Validators.pattern(/\S/)]],
    marca: ['', Validators.maxLength(80)],
    descripcion: ['', Validators.maxLength(500)],
    preguntas: ['', [Validators.required, Validators.maxLength(2500), Validators.pattern(/\S/)]],
  });
  readonly premio = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(120), Validators.pattern(/\S/)]],
    puntos: [
      5,
      [
        Validators.required,
        Validators.min(0.01),
        Validators.max(1000),
        Validators.pattern(/^\d+(\.\d{1,2})?$/),
      ],
    ],
  });
  cambiar(tab: Tab): void {
    this.tab = tab;
    this.mensaje.set('');
    this.workspace.error.set('');
  }
  // El formulario pide una pregunta por línea. Separamos las líneas antes de enviarlas al servidor.
  async crearEncuesta(): Promise<void> {
    if (this.encuesta.invalid) {
      this.encuesta.markAllAsTouched();
      return;
    }
    const v = this.encuesta.getRawValue();
    if (await this.workspace.agregarEncuesta(v.titulo, v.preguntas.split(/\r?\n/), v.descripcion, v.marca)) {
      this.encuesta.reset();
      this.mensaje.set('Encuesta creada. Ya aparece en el panel de usuario.');
    }
  }
  async crearPremio(): Promise<void> {
    if (this.premio.invalid) {
      this.premio.markAllAsTouched();
      return;
    }
    const v = this.premio.getRawValue();
    if (await this.workspace.agregarPremio(v.nombre, v.puntos)) {
      this.premio.reset();
      this.mensaje.set('Recompensa añadida al catálogo.');
    }
  }
}
