import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diaEnMadrid, estadoEncuesta, fechaValida } from './surveys.js';

test('calcula el día de Madrid aunque UTC todavía esté en el día anterior', () => {
  assert.equal(diaEnMadrid(new Date('2026-07-01T22:00:00Z')), '2026-07-02');
  assert.equal(diaEnMadrid(new Date('2026-12-01T23:00:00Z')), '2026-12-02');
});

test('la encuesta se abre el primer día y se cierra al terminar el último', () => {
  const encuesta = { activa: true, apertura: '2026-12-09', cierre: '2026-12-10' };
  assert.equal(estadoEncuesta(encuesta, '2026-12-08'), 'programada');
  assert.equal(estadoEncuesta(encuesta, '2026-12-09'), 'abierta');
  assert.equal(estadoEncuesta(encuesta, '2026-12-10'), 'abierta');
  assert.equal(estadoEncuesta(encuesta, '2026-12-11'), 'cerrada');
  assert.equal(estadoEncuesta({ ...encuesta, activa: false }, '2026-12-09'), 'pausada');
  assert.equal(estadoEncuesta({ activa: true }, '2026-12-09'), 'abierta');
});

test('rechaza fechas inexistentes y formatos distintos del calendario', () => {
  assert.equal(fechaValida('2026-02-29'), false);
  assert.equal(fechaValida('2028-02-29'), true);
  assert.equal(fechaValida('09/12/2026'), false);
});
