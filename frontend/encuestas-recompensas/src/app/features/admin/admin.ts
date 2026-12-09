// Programado por Luis Andres.
// Gestiona la navegación por pestañas y el envío de los formularios del administrador.
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { WorkspaceService } from '../../core/workspace.service';
import { AdminUsuarios } from './admin-usuarios';
import { AdminResultados } from './admin-resultados';
import { SurveyBrand } from '../shared/survey-brand';

// El menú se genera desde esta lista y cada identificador selecciona su vista.
const SECCIONES = [
  { id: 'resumen', etiqueta: 'Resumen', icono: 'grid' },
  { id: 'usuarios', etiqueta: 'Usuarios', icono: 'person' },
  { id: 'encuestas', etiqueta: 'Encuestas', icono: 'survey' },
  { id: 'recompensas', etiqueta: 'Recompensas y cheques', icono: 'gift' },
  { id: 'estadisticas', etiqueta: 'Resultados', icono: 'chart' },
] as const;

// TypeScript obtiene los identificadores válidos a partir de la lista del menú.
type Seccion = (typeof SECCIONES)[number]['id'];

@Component({
  selector: 'app-admin',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, SurveyBrand, AdminUsuarios, AdminResultados],
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class Admin {
  readonly workspace = inject(WorkspaceService);
  private readonly fb = inject(FormBuilder);
  readonly activas = computed(
    () =>
      this.workspace
        .datos()
        .encuestas.filter((e) => e.estado === 'abierta' || (!e.estado && e.activa)).length,
  );
  readonly mensaje = signal('');
  readonly secciones = SECCIONES;
  seccionActual: Seccion = 'resumen';

  // Los formularios viven aquí para conservar el borrador al cambiar de pestaña.
  readonly encuesta = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(120), Validators.pattern(/\S/)]],
    marca: ['', Validators.maxLength(80)],
    descripcion: ['', Validators.maxLength(500)],
    preguntas: ['', [Validators.required, Validators.maxLength(2500), Validators.pattern(/\S/)]],
    apertura: [''],
    cierre: [''],
  });
  readonly estados = {
    abierta: 'Abierta',
    programada: 'Programada',
    cerrada: 'Cerrada',
    pausada: 'Pausada',
  };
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
  // Al pasar a otra sección limpiamos los avisos de la anterior.
  cambiar(seccion: Seccion): void {
    this.seccionActual = seccion;
    this.mensaje.set('');
    this.workspace.error.set('');
  }
  // El formulario pide una pregunta por línea. Separamos las líneas antes de enviarlas al servidor.
  async crearEncuesta(): Promise<void> {
    if (this.encuesta.invalid) {
      this.encuesta.markAllAsTouched();
      return;
    }
    const { titulo, preguntas, descripcion, marca, apertura, cierre } = this.encuesta.getRawValue();
    if (apertura && cierre && apertura > cierre) {
      this.mensaje.set('');
      this.workspace.error.set('El último día debe ser igual o posterior al primero.');
      return;
    }
    if (
      await this.workspace.agregarEncuesta(
        titulo,
        preguntas.split(/\r?\n/),
        descripcion,
        marca,
        apertura,
        cierre,
      )
    ) {
      this.encuesta.reset();
      this.mensaje.set('Encuesta guardada. Estará disponible durante las fechas indicadas.');
    }
  }
  async crearPremio(): Promise<void> {
    if (this.premio.invalid) {
      this.premio.markAllAsTouched();
      return;
    }
    const { nombre, puntos } = this.premio.getRawValue();
    // Vaciamos el formulario después de que la API confirme el alta.
    if (await this.workspace.agregarPremio(nombre, puntos)) {
      this.premio.reset();
      this.mensaje.set('Recompensa añadida al catálogo.');
    }
  }
}
