import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/auth.service';
import { WorkspaceService } from '../../core/workspace.service';

// La pestaña usa el listado compartido y consulta la sesión para identificar la cuenta propia.
@Component({
  selector: 'app-admin-usuarios',
  templateUrl: './admin-usuarios.html',
  styleUrl: './admin-usuarios.scss',
})
export class AdminUsuarios {
  readonly workspace = inject(WorkspaceService);
  readonly auth = inject(AuthService);
}
