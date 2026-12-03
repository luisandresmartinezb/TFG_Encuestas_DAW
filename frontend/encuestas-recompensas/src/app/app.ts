// Programado por Luis Andres.
// Componente principal que une la barra de navegación y el contenido de cada ruta.
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from '../shared/components/navbar/navbar';

@Component({
  selector: 'app-root',

  imports: [RouterOutlet, Navbar],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
