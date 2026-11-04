import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
@Component({selector:'app-registro',standalone:true,imports:[ReactiveFormsModule,RouterLink],templateUrl:'./registro.html',styleUrl:'./registro.scss'})
export class Registro { private fb=inject(FormBuilder); mostrar=false; mostrarConfirmacion=false; enviado=false;
 form=this.fb.nonNullable.group({nombre:['',Validators.required],email:['',[Validators.required,Validators.email]],password:['',[Validators.required,Validators.minLength(8)]],confirmacion:['',Validators.required]});
 registrar(){this.enviado=true;}
}
