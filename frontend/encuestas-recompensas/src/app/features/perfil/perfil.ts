// Programado por Luis Andres.
// Prepara la foto elegida y envía los cambios del perfil al pulsar Guardar.
import { Component, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ProfileService } from '../../core/profile.service';
@Component({
  selector: 'app-perfil',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './perfil.html',
  styleUrl: './perfil.scss',
})
export class Perfil {
  readonly auth = inject(AuthService);
  readonly profiles = inject(ProfileService);
  private readonly fb = inject(FormBuilder);
  readonly form = this.fb.nonNullable.group({
    nombre: [
      this.profiles.perfil().nombre,
      [Validators.required, Validators.maxLength(80), Validators.pattern(/\S/)],
    ],
    apellidos: [this.profiles.perfil().apellidos, Validators.maxLength(120)],
    nick: [this.profiles.perfil().nick, Validators.maxLength(40)],
    telefono: [
      this.profiles.perfil().telefono,
      [Validators.maxLength(20), Validators.pattern(/^[+\d\s()-]*$/)],
    ],
  });
  readonly imagen = signal(this.profiles.perfil().foto);
  readonly mensaje = signal('');
  readonly error = signal('');
  readonly leyendo = signal(false);
  private lectura = 0;
  constructor() {
    effect(() => {
      const profile = this.profiles.perfil();
      if (this.form.pristine && !this.lectura) {
        this.form.patchValue(profile);
        this.imagen.set(profile.foto);
      }
    });
  }
  async guardar(): Promise<void> {
    this.error.set('');
    this.mensaje.set('');
    if (this.form.invalid || this.leyendo()) {
      this.form.markAllAsTouched();
      return;
    }
    try {
      const values = this.form.getRawValue();
      await this.profiles.guardar({
        ...values,
        nombre: values.nombre.trim(),
        correo: this.auth.usuario()?.email ?? '',
        foto: this.imagen(),
      });
      this.mensaje.set('Cambios guardados.');
    } catch {
      this.error.set(
        'No se pudo guardar el perfil. Inténtalo de nuevo.',
      );
    }
  }
  quitarFoto(): void {
    this.lectura++;
    this.leyendo.set(false);
    this.imagen.set('');
    this.mensaje.set('Guarda los cambios para confirmar.');
  }
  // Comprobamos el tipo y el tamaño de la imagen antes de mostrar una vista previa.
  async foto(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const lectura = ++this.lectura;
    this.leyendo.set(false);
    this.error.set('');
    this.mensaje.set('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 1024 * 1024) {
      this.error.set('Elige una imagen JPG, PNG o WebP de máximo 1 MB.');
      return;
    }
    this.leyendo.set(true);
    try {
      const bitmap = await createImageBitmap(file);
      bitmap.close();
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === 'string' ? resolve(reader.result) : reject();
        reader.onerror = () => reject();
        reader.readAsDataURL(file);
      });
      if (lectura === this.lectura) {
        this.imagen.set(data);
        this.mensaje.set('Foto preparada. Guarda los cambios para conservarla.');
      }
    } catch {
      if (lectura === this.lectura)
        this.error.set('No se ha podido leer la imagen. Selecciona otra fotografía.');
    } finally {
      if (lectura === this.lectura) this.leyendo.set(false);
    }
  }
}
