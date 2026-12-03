import { Component, computed, input } from '@angular/core';

const iconosMarca = new Map([
  ['fnac', 'fnac'],
  ['norma comics', 'norma-comics'],
  ['mcdonalds', 'mcdonalds'],
  ['el corte ingles', 'el-corte-ingles'],
  ['cinesa', 'cinesa'],
]);

@Component({
  selector: 'app-survey-brand',
  template: `
    <span class="icon-tile" aria-hidden="true">
      @if (icono(); as imagen) {
        <img [src]="imagen" alt="" width="40" height="40" loading="lazy" />
      } @else {
        <svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
          <use href="/images/interface-icons.svg#survey" />
        </svg>
      }
    </span>
    <span>{{ marca() || 'Marca no indicada' }}</span>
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
  readonly icono = computed(() => {
    const clave = this.marca()?.trim().toLowerCase().normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/['’]/g, '')
      .replace(/\s+/g, ' ');
    const archivo = clave && iconosMarca.get(clave);
    return archivo ? '/images/marcas/' + archivo + '.png' : null;
  });
}
