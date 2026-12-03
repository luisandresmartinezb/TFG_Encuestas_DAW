// Programado por Luis Andres.
// Conecta los enlaces de navegación con la sesión y el perfil actuales.
import { NgOptimizedImage } from '@angular/common';
import { ProfileService } from '../../../app/core/profile.service';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../app/core/auth.service';
@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, NgOptimizedImage],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  readonly auth = inject(AuthService);
  readonly profiles = inject(ProfileService);
}
