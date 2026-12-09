import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-reward-balance',
  template: `
    <figure class="balance">
      <div>
        <figcaption>{{ titulo() }}</figcaption>
        <strong>{{ euros(saldo()) }}</strong>
        <dl>
          <div><dt>Saldo disponible</dt><dd>{{ euros(saldo()) }}</dd></div>
          <div><dt>Saldo canjeado</dt><dd>{{ euros(canjeado()) }}</dd></div>
        </dl>
      </div>
      <div class="chart" [class.empty]="saldo() + canjeado() === 0" [style.--disponible]="porcentaje() + '%'" aria-hidden="true">
        <svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><use href="/images/interface-icons.svg#gift" /></svg>
      </div>
    </figure>
  `,
  styles: `
    .balance {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 20px;
      margin: 0 0 28px;
      padding: clamp(20px, 4vw, 40px);
      border-radius: 20px;
      color: white;
      background: linear-gradient(110deg, #162e4d, #205d72);
    }
    figcaption { font-weight: 650; color: #d3e8f4; }
    strong { display: block; margin-top: 6px; font-size: clamp(2rem, 5vw, 3.25rem); }
    dl { display: flex; flex-wrap: wrap; gap: 12px 24px; margin: 18px 0 0; }
    dt { color: #e4f2f8; }
    dt::before { content: ''; display: inline-block; width: 9px; height: 9px; margin-right: 7px; border-radius: 50%; background: #64dbc5; }
    dl div + div dt::before { background: #f7bd78; }
    dd { margin: 4px 0 0 16px; font-weight: 700; }
    .chart {
      display: grid;
      place-items: center;
      width: clamp(104px, 20vw, 152px);
      aspect-ratio: 1;
      border-radius: 50%;
      background: conic-gradient(#64dbc5 0 var(--disponible), #f7bd78 var(--disponible) 100%);
    }
    .chart.empty { background: #60798d; }
    .chart .ui-icon { width: 70%; height: 70%; padding: 18%; border-radius: 50%; background: #1c435e; }
  `,
})
export class RewardBalance {
  readonly titulo = input('Saldo para recompensas');
  // Este componente recibe importes en céntimos del panel real o de la demostración.
  readonly saldo = input.required<number>();
  readonly canjeado = input.required<number>();
  private readonly formato = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
  // El gráfico circular usa el porcentaje del saldo que todavía está disponible.
  readonly porcentaje = computed(() => {
    const total = this.saldo() + this.canjeado();
    return total > 0 ? this.saldo() / total * 100 : 0;
  });

  euros(centimos: number): string {
    return this.formato.format(centimos / 100);
  }
}
