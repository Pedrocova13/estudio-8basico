import { test } from 'node:test';
import assert from 'node:assert/strict';
import { circuito, planoInclinado, proyectil } from './fisica.ts';

const cerca = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≉ ${b}`);

test('plano inclinado: sin roce a = g·sen θ; con roce alto no desliza; roce intermedio', () => {
  cerca(planoInclinado(30, 2, 0).a, 5);
  const quieto = planoInclinado(20, 5, 0.8);
  assert.equal(quieto.desliza, false);
  assert.equal(quieto.a, 0);
  cerca(quieto.roce, quieto.pesoParalelo);
  const d = planoInclinado(45, 1, 0.5);
  assert.equal(d.desliza, true);
  cerca(d.a, 10 * (Math.SQRT1_2 - 0.5 * Math.SQRT1_2));
  cerca(planoInclinado(0, 3, 0.1).normal, 30);
});

test('circuitos: serie suma, paralelo comparte voltaje y conserva la corriente', () => {
  const s = circuito('serie', 12, [2, 4]);
  cerca(s.rTotal, 6);
  cerca(s.iTotal, 2);
  cerca(s.partes[0].v + s.partes[1].v, 12);
  const p = circuito('paralelo', 12, [6, 12]);
  cerca(p.rTotal, 4);
  cerca(p.partes[0].i + p.partes[1].i, p.iTotal);
  assert.deepEqual(circuito('serie', 5, [0, -1]).partes, []);
});

test('proyectil: alcance máximo a 45° y simetría de ángulos complementarios', () => {
  cerca(proyectil(20, 45).alcance, 40);
  cerca(proyectil(20, 30).alcance, proyectil(20, 60).alcance);
  cerca(proyectil(20, 90).alturaMax, 20);
});
