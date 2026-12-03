import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { DemoDataService } from '../../core/demo-data.service';
import { AuthService } from '../../core/auth.service';
type Tab = 'resumen' | 'usuarios' | 'encuestas' | 'recompensas' | 'estadisticas';
@Component({
  selector: 'app-admin',
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class Admin {
  readonly demo = inject(DemoDataService);
  readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  readonly activas = computed(() => this.demo.datos().encuestas.filter((e) => e.activa).length);
  readonly mensaje = signal('');
  tab: Tab = 'resumen';
  readonly encuesta = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(120), Validators.pattern(/\S/)]],
    descripcion: ['', Validators.maxLength(500)],
    preguntas: ['', [Validators.required, Validators.maxLength(2500), Validators.pattern(/\S/)]],
    puntos: [
      100,
      [Validators.required, Validators.min(1), Validators.max(10000), Validators.pattern(/^\d+$/)],
    ],
  });
  readonly premio = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(120), Validators.pattern(/\S/)]],
    puntos: [
      250,
      [Validators.required, Validators.min(1), Validators.max(100000), Validators.pattern(/^\d+$/)],
    ],
  });
  cambiar(tab: Tab): void {
    this.tab = tab;
    this.mensaje.set('');
    this.demo.error.set('');
  }
  crearEncuesta(): void {
    if (this.encuesta.invalid) {
      this.encuesta.markAllAsTouched();
      return;
    }
    const v = this.encuesta.getRawValue();
    if (this.demo.agregarEncuesta(v.titulo, v.puntos, v.preguntas.split(/\r?\n/), v.descripcion)) {
      this.encuesta.reset();
      this.mensaje.set('Encuesta creada. Ya aparece en el panel de usuario.');
    }
  }
  crearPremio(): void {
    if (this.premio.invalid) {
      this.premio.markAllAsTouched();
      return;
    }
    const v = this.premio.getRawValue();
    if (this.demo.agregarPremio(v.nombre, v.puntos)) {
      this.premio.reset();
      this.mensaje.set('Recompensa añadida al catálogo.');
    }
  }
}
