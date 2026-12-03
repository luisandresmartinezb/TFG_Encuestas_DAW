// Programado por Luis Andres.
// Comprueba que el componente puede crearse con la configuración que necesita.
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Encuestas } from './encuestas';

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

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
