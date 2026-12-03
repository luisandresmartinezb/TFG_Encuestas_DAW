import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemoDataService } from '../../core/demo-data.service';
@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  readonly demo = inject(DemoDataService);
}
