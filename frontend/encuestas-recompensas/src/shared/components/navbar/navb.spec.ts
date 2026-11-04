import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Navb } from './navbar';

describe('Navb', () => {
  let component: Navb;
  let fixture: ComponentFixture<Navb>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Navb],
    }).compileComponents();

    fixture = TestBed.createComponent(Navb);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
