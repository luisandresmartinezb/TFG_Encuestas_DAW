// Programado por Luis Andres.
// Componente de la portada pública de Encuestados.
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',

  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
// La portada es estática. RouterLink permite navegar desde su plantilla.
export class Home {}
