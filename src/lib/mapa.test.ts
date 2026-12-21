import { test } from 'node:test';
import assert from 'node:assert/strict';
import { disponer, envolver } from './mapa.ts';

test('envolver: respeta ancho y límite de líneas', () => {
  assert.deepEqual(envolver('uno dos tres cuatro', 9), ['uno dos', 'tres', 'cuatro']);
  const l = envolver('una frase muy larga que no cabe en dos líneas cortas', 10, 2);
  assert.equal(l.length, 2);
  assert.ok(l[1].endsWith('…'));
  assert.deepEqual(envolver('', 10), []);
});

test('mapa: nada se sale del lienzo ni se pisa dentro de una rama', () => {
  const m = disponer({ centro: 'Tema', ramas: [['A', 'a1', 'a2', 'a3'], ['B', 'b1'], ['C', 'c1', 'c2'], ['D', 'd1']] });
  const todos = [m.centro, ...m.ramas.flatMap((r) => [r.rama, ...r.ideas])];
  for (const n of todos) {
    assert.ok(n.x >= 0 && n.x + n.w <= m.ancho, `x fuera ${n.lineas}`);
    assert.ok(n.y >= 0 && n.y + n.h <= m.alto, `y fuera ${n.lineas}`);
  }
  for (const r of m.ramas) {
    r.ideas.forEach((n, k) => k > 0 && assert.ok(n.y >= r.ideas[k - 1].y + r.ideas[k - 1].h));
  }
  assert.equal(m.ramas.filter((r) => r.lado === 1).length, 2);
});
