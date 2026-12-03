// Programado por Luis Andres.
// Comprueba qué valoraciones permite enviar el formulario.
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Encuestas } from './encuestas';

const encuesta = {
  id: 7,
  titulo: 'Transporte',
  descripcion: 'Cuéntanos cómo te desplazas.',
  activa: true,
  preguntas: ['¿Cómo valoras el servicio?'],
};

describe('Encuestas', () => {
  let component: Encuestas;
  let fixture: ComponentFixture<Encuestas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
      imports: [Encuestas],
    }).compileComponents();

    fixture = TestBed.createComponent(Encuestas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('crea el componente', () => {
    expect(component).toBeTruthy();
  });

  it('marca las valoraciones pendientes y evita enviar una encuesta incompleta', async () => {
    const completar = vi.spyOn(component.workspace, 'completar');
    component.abrir(encuesta);

    await component.enviar();

    expect(completar).not.toHaveBeenCalled();
    expect(component.respuestas.at(0).touched).toBe(true);
    expect(component.estrellas.touched).toBe(true);
    expect(component.seleccionada()).toEqual(encuesta);
  });

  it('envía cero estrellas como valoración válida y cierra el formulario tras confirmarse', async () => {
    const completar = vi.spyOn(component.workspace, 'completar').mockResolvedValue({
      id: 'respuesta-1',
      correo: 'ana@example.com',
      encuestaId: encuesta.id,
      titulo: encuesta.titulo,
      valores: [0],
      estrellas: 0,
      comentario: 'El servicio no estaba disponible.',
      puntos: 0,
      fecha: '2026-12-03T10:00:00Z',
    });
    component.abrir(encuesta);
    component.respuestas.at(0).setValue(0);
    component.estrellas.setValue(0);
    component.comentario.setValue('El servicio no estaba disponible.');

    await component.enviar();

    expect(completar).toHaveBeenCalledExactlyOnceWith(7, [0], 0, 'El servicio no estaba disponible.');
    expect(component.seleccionada()).toBeNull();
    expect(component.mensaje()).toContain('Encuesta enviada');
  });
});
