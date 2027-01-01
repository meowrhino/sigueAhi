import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cara, difer, formas, mil, hasta } from '../js/texto.mjs';
test('una diferencia pequeña no se da por segura', () => {
  assert.equal(cara(368, 435), 'up'); assert.equal(cara(608, 555), 'down'); assert.equal(cara(165, 162), 'same'); assert.equal(cara(371, 340), 'quiza');
  assert.match(difer(371, 340), /^quizá 31\.000 menos/); assert.match(difer(608, 555), /^53\.000 menos/);
});
test('los oficios salen en los dos géneros', () => {
  assert.deepEqual(formas('camarero/a'), ['camarero', 'camarera']); assert.deepEqual(formas('pintor/a artístico/a'), ['pintor artístico', 'pintora artística']);
  assert.deepEqual(formas('actor/actriz'), ['actor', 'actriz']); assert.deepEqual(formas('pianista'), ['pianista']);
});
test('un cambio que la encuesta no ve no se da por igual', () => assert.match(difer(165, 162), /^no se nota/));
test('números y fechas', () => { assert.equal(mil(6.2), '6.000'); assert.equal(mil(22597), '22.597.000'); assert.equal(hasta('2026-3'), 'septiembre de 2026'); });
