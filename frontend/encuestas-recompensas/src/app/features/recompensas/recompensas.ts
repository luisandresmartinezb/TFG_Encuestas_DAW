import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { DemoDataService } from '../../core/demo-data.service';
@Component({
  selector: 'app-recompensas',
  imports: [DatePipe],
  templateUrl: './recompensas.html',
  styleUrl: './recompensas.scss',
})
export class Recompensas {
  readonly demo = inject(DemoDataService);
  readonly mensaje = signal('');
  readonly pendiente = signal<number | null>(null);
  solicitar(id: number): void {
    this.pendiente.set(id);
    this.mensaje.set('');
    this.demo.error.set('');
  }
  canjear(): void {
    const id = this.pendiente();
    if (id !== null && this.demo.canjear(id))
      this.mensaje.set('Solicitud registrada. Puedes consultar su estado en tu historial.');
    this.pendiente.set(null);
  }
}
