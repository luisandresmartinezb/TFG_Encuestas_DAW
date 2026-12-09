import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RewardBalance } from '../recompensas/reward-balance';

// Las rutas públicas permiten probar el flujo con datos que viven solo en esta pantalla.
@Component({
  selector: 'app-public-preview',
  imports: [RouterLink, RewardBalance],
  templateUrl: './public-preview.html',
  styleUrls: ['../encuestas/encuestas.scss', '../recompensas/recompensas.scss'],
})
export class PublicPreview {
  // El dato de la ruta indica cuál de las dos demostraciones debe mostrarse.
  readonly recompensas = inject(ActivatedRoute).snapshot.data['recompensas'] === true;
  readonly preguntas = [
    '¿Cómo valoras el sabor de la hamburguesa?',
    '¿Cómo valoras la relación calidad-precio del menú?',
    '¿Cuál es tu valoración general?',
  ];
  readonly premios = [
    { nombre: 'Vale para cine', puntos: 1000, precio: '10,00 €', descripcion: 'Saldo para una entrada de cine.' },
    { nombre: 'Descuento en cómics', puntos: 500, precio: '5,00 €', descripcion: 'Descuento para una compra de cómics o manga.' },
    { nombre: 'Vale para música', puntos: 1500, precio: '15,00 €', descripcion: 'Saldo para discos o accesorios de música.' },
  ];
  readonly pendiente = signal<string | null>(null);
  readonly canjes = signal<string[]>([]);
  private readonly saldoInicial = 2000;
  private readonly canjeadoInicial = 500;
  // Sumamos los importes de los canjes de ejemplo al importe canjeado inicial.
  readonly canjeado = computed(() =>
    this.premios.filter((premio) => this.canjes().includes(premio.nombre))
      .reduce((total, premio) => total + premio.puntos, this.canjeadoInicial),
  );
  readonly saldo = computed(() => this.saldoInicial + this.canjeadoInicial - this.canjeado());
  readonly encuestaEnviada = signal(false);

  confirmarCanje(nombre: string, puntos: number): void {
    if (this.pendiente() !== nombre || this.saldo() < puntos || this.canjes().includes(nombre)) return;
    this.canjes.update((canjes) => [...canjes, nombre]);
    this.pendiente.set(null);
  }

  // El ejemplo intercepta el envío del navegador para mostrar una confirmación local.
  enviarEjemplo(event: Event): void {
    event.preventDefault();
    this.encuestaEnviada.set(true);
  }
}
