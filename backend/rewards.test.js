// Programado por Luis Andres.
// Comprueba que cada valoración concede el importe correcto y que el contador se reinicia al llegar a la meta.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateReward } from './rewards.js';

// Probamos los límites entre tramos y el caso de un comentario con espacios.
test('aplica cada tramo de estrellas y conserva el progreso', () => {
  for (const stars of [0, 1]) {
    assert.deepEqual(calculateReward(stars, 'Comentario', 3, 8), { credit: 0, progress: 3 });
  }
  for (const stars of [2, 3]) {
    assert.deepEqual(calculateReward(stars, '', 3, 8), { credit: 500, progress: 3 });
  }
  assert.deepEqual(calculateReward(4, '  ', 3, 8), { credit: 0, progress: 3 });
  assert.deepEqual(calculateReward(4, 'Comentario', 3, 8), { credit: 0, progress: 4 });
});

// La última respuesta del ciclo concede el cheque con cualquiera de las dos metas admitidas.
test('concede el cheque al alcanzar la meta y reinicia el contador', () => {
  for (const goal of [8, 10]) {
    assert.deepEqual(calculateReward(5, 'Comentario', goal - 1, goal), { credit: 2000, progress: 0 });
  }
});
