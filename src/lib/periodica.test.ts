import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTOS } from '../contenido/periodica.ts';

test('tabla periódica: 118 elementos, sin casillas repetidas y posiciones conocidas', () => {
  assert.equal(ELEMENTOS.length, 118);
  assert.equal(new Set(ELEMENTOS.map((e) => `${e.fila}-${e.columna}`)).size, 118);
  const e = (s: string) => ELEMENTOS.find((x) => x.simbolo === s)!;
  assert.deepEqual([e('H').periodo, e('H').grupo], [1, 1]);
  assert.deepEqual([e('Na').periodo, e('Na').grupo], [3, 1]);
  assert.deepEqual([e('Cl').periodo, e('Cl').grupo], [3, 17]);
  assert.deepEqual([e('Fe').periodo, e('Fe').grupo], [4, 8]);
  assert.deepEqual([e('Au').periodo, e('Au').grupo], [6, 11]);
  assert.deepEqual([e('Og').periodo, e('Og').grupo], [7, 18]);
  assert.deepEqual([e('Ne').periodo, e('Ne').grupo], [2, 18]);
  assert.equal(e('C').categoria, 'nometal');
  assert.equal(e('Si').categoria, 'metaloide');
  assert.equal(e('Ca').categoria, 'alcalinoterreo');
  assert.equal(e('La').categoria, 'lantanido');
  assert.equal(e('U').categoria, 'actinido');
  assert.equal(e('Hf').grupo, 4);
  assert.equal(e('Rf').grupo, 4);
});
