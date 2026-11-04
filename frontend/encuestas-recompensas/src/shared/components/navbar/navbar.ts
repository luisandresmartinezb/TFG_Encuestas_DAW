import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../app/core/auth.service';
@Component({selector:'app-navbar',standalone:true,imports:[RouterLink,RouterLinkActive],templateUrl:'./navbar.html',styleUrl:'./navbar.scss'})
export class Navbar { readonly auth=inject(AuthService); }
