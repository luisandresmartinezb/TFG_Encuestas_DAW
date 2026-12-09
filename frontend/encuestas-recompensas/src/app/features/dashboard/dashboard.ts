// Programado por Luis Andres.
// Conecta el panel de usuario con el servicio que carga encuestas, saldo y canjes.
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WorkspaceService } from '../../core/workspace.service';
@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  // La plantilla obtiene los indicadores directamente del estado compartido.
  readonly workspace = inject(WorkspaceService);
}
