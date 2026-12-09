// Programado por Luis Andres.
// Pide confirmación al usuario y envía la solicitud de canje al servidor.
import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { WorkspaceService } from '../../core/workspace.service';
import { RewardBalance } from './reward-balance';
@Component({
  selector: 'app-recompensas',
  imports: [DatePipe, RewardBalance],
  templateUrl: './recompensas.html',
  styleUrl: './recompensas.scss',
})
export class Recompensas {
  readonly workspace = inject(WorkspaceService);
  // El total canjeado suma los importes de las solicitudes del usuario.
  readonly canjeado = computed(() =>
    this.workspace.misCanjes().reduce((total, canje) => total + canje.puntos, 0),
  );
  readonly mensaje = signal('');
  readonly pendiente = signal<number | null>(null);
  // Guardamos cuál es el premio elegido para pedir confirmación antes de descontar el saldo.
  solicitar(id: number): void {
    this.pendiente.set(id);
    this.mensaje.set('');
    this.workspace.error.set('');
  }
  // Confirmamos la selección con la API y mostramos el aviso si queda registrada.
  async canjear(): Promise<void> {
    const id = this.pendiente();
    if (id !== null && (await this.workspace.canjear(id)))
      this.mensaje.set('Solicitud registrada. Puedes consultar su estado en tu historial.');
    this.pendiente.set(null);
  }
}
