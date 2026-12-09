import { Component, computed, input } from '@angular/core';

const iconosMarca = new Map([
  ['fnac', 'fnac'],
  ['norma comics', 'norma-comics'],
  ['mcdonalds', 'mcdonalds'],
  ['el corte ingles', 'el-corte-ingles'],
  ['cinesa', 'cinesa'],
]);

const temas = new Map([
  ['habitos digitales', { nombre: 'Tecnología', icono: 'screen' }],
  ['experiencia de compra', { nombre: 'Compras', icono: 'shopping' }],
  ['ocio y cultura', { nombre: 'Ocio y cultura', icono: 'culture' }],
  ['movilidad', { nombre: 'Transporte', icono: 'transport' }],
  ['servicios digitales', { nombre: 'Servicios digitales', icono: 'screen' }],
  ['deporte', { nombre: 'Deporte', icono: 'sport' }],
  ['bibliotecas', { nombre: 'Lectura', icono: 'book' }],
  ['comercio local', { nombre: 'Comercio local', icono: 'store' }],
  ['espacios verdes', { nombre: 'Medio ambiente', icono: 'leaf' }],
  ['formacion', { nombre: 'Educación', icono: 'book' }],
  ['atencion al cliente', { nombre: 'Atención al cliente', icono: 'brand' }],
  ['envios', { nombre: 'Envíos', icono: 'parcel' }],
]);

// Normalizamos el texto antes de buscar una coincidencia en los catálogos de marca y tema.
function normalizar(texto: string): string {
  return texto.trim().toLowerCase().normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/['’]/g, '')
    .replace(/\s+/g, ' ');
}

@Component({
  selector: 'app-survey-brand',
  template: `
    <span class="icon-tile" aria-hidden="true">
      @if (icono(); as imagen) {
        <img [src]="imagen" alt="" width="40" height="40" loading="lazy" />
      } @else {
        <svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
          <use [attr.href]="'/images/interface-icons.svg#' + tema().icono" />
        </svg>
      }
    </span>
    <span>{{ marca()?.trim() || tema().nombre }}</span>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--accent);
      font-weight: 700;
      overflow-wrap: anywhere;
    }
    .icon-tile {
      flex: none;
      width: 48px;
      height: 48px;
      font-size: 1rem;
    }
    img {
      display: block;
      object-fit: contain;
      border-radius: 6px;
    }
  `,
})
export class SurveyBrand {
  readonly marca = input<string>();
  readonly titulo = input.required<string>();
  readonly tema = computed(() =>
    temas.get(normalizar(this.titulo())) ?? { nombre: 'Encuesta general', icono: 'survey' },
  );
  // Si hay una marca conocida, la plantilla utiliza su imagen.
  readonly icono = computed(() => {
    const archivo = iconosMarca.get(normalizar(this.marca() ?? ''));
    return archivo ? '/images/marcas/' + archivo + '.png' : null;
  });
}
