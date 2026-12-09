import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SURVEY_CREDIT } from './rewards.js';

test('el abono fijo se expresa en céntimos', () => {
  assert.equal(SURVEY_CREDIT, 50);
});
