// Programado por Luis Andres.
// Prepara la foto elegida y envía los cambios del perfil al pulsar Guardar.
import { Component, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ProfileService } from '../../core/profile.service';
import { apiError } from '../../core/api.service';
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
  readonly guardando = signal(false);
  private readonly fotoEditada = signal(false);
  private lectura = 0;
  // Aplicamos el perfil recibido a los campos que todavía no se han editado.
  constructor() {
    effect(() => {
      const profile = this.profiles.perfil();
      if (this.form.pristine) {
        this.form.patchValue(profile);
      }
      if (!this.fotoEditada()) {
        this.imagen.set(profile.foto);
      }
    });
  }
  async guardar(): Promise<void> {
    if (this.guardando() || !this.profiles.cargado() || this.leyendo()) return;
    this.error.set('');
    this.mensaje.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Revisa los campos marcados antes de guardar.');
      return;
    }
    this.guardando.set(true);
    try {
      const values = this.form.getRawValue();
      const guardado = await this.profiles.guardar({
        ...values,
        nombre: values.nombre.trim(),
        correo: this.auth.usuario()?.email ?? '',
        foto: this.imagen(),
      });
      this.form.reset(guardado);
      this.imagen.set(guardado.foto);
      this.fotoEditada.set(false);
      this.mensaje.set('Cambios guardados.');
    } catch (error) {
      this.error.set(apiError(error));
    } finally {
      this.guardando.set(false);
    }
  }
  // Invalidamos cualquier lectura anterior y dejamos el cambio pendiente de guardar.
  quitarFoto(): void {
    this.lectura++;
    this.leyendo.set(false);
    this.fotoEditada.set(true);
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
    const tipoCompatible = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
    const extensionCompatible = !file.type && /\.(jpe?g|png|webp)$/i.test(file.name);
    if ((!tipoCompatible && !extensionCompatible) || file.size > 15 * 1024 * 1024) {
      this.error.set('Elige una imagen JPG, PNG o WebP de máximo 15 MB.');
      return;
    }
    this.leyendo.set(true);
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      // Reducimos la foto a 512 píxeles como máximo en su lado más largo.
      const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('No se pudo preparar la fotografía');
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL('image/jpeg', 0.85);
      // Una lectura anterior no debe sustituir la última foto elegida.
      if (lectura === this.lectura) {
        this.fotoEditada.set(true);
        this.imagen.set(data);
        this.mensaje.set('Foto preparada. Guarda los cambios para conservarla.');
      }
    } catch {
      if (lectura === this.lectura)
        this.error.set('No se ha podido leer la imagen. Selecciona otra fotografía.');
    } finally {
      // Soltamos la URL temporal después de preparar la vista previa.
      URL.revokeObjectURL(url);
      if (lectura === this.lectura) this.leyendo.set(false);
    }
  }
}
