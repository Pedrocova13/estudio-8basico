import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generarProblema, respuestaDeProblema, TIPOS } from './problemas.ts';

test('problemas: misma semilla, mismo problema; la respuesta es positiva y entera cuando corresponde', () => {
  for (const { id } of TIPOS) {
    for (let s = 1; s <= 200; s++) {
      const p = generarProblema(id, s);
      assert.deepEqual(p, generarProblema(id, s));
      assert.ok(Number.isFinite(p.respuesta), `${id} ${s}`);
      assert.ok(p.pasos.length >= 3, `${id} ${s} pasos`);
      if (id !== 'ecuacion' && id !== 'cilindro') assert.ok(Number.isInteger(p.respuesta) && p.respuesta > 0, `${id} ${s} ${p.respuesta}`);
    }
  }
});

test('problemas: la respuesta coincide con una resolución independiente', () => {
  const [a, b] = [generarProblema('razon', 7), generarProblema('diferencia', 7)];
  const [, tot, , , ra, rb] = /reparten \$([\d.]+) en la razón (\d+) : (\d+)/.exec(a.enunciado) ?? [];
  void tot; void ra; void rb;
  const m = /\$([\d.]+) en la razón (\d+) : (\d+)/.exec(a.enunciado)!;
  const total = Number(m[1].replace(/\./g, ''));
  assert.equal(a.respuesta, (total / (Number(m[2]) + Number(m[3]))) * Number(m[3]));
  const d = /tiene \$([\d.]+) más.*tienen \$([\d.]+)/.exec(b.enunciado)!;
  assert.equal(b.respuesta, (Number(d[2].replace(/\./g, '')) + Number(d[1].replace(/\./g, ''))) / 2);
  const f = generarProblema('fracciones', 3);
  const q = Number(/Le quedaron \$([\d.]+)/.exec(f.enunciado)![1].replace(/\./g, ''));
  assert.equal(f.respuesta, (q / 2) * 5);
  const pc = generarProblema('porcentaje', 11);
  const [, precio, desc] = /cuesta \$([\d.]+) con un (\d+) %/.exec(pc.enunciado)!;
  assert.equal(pc.respuesta, Number(precio.replace(/\./g, '')) * (1 - Number(desc) / 100));
  const e = generarProblema('ecuacion', 5);
  const x = /\$(\d+)x ([+−]) (\d+) = (-?\d+)\$/.exec(e.enunciado)!;
  const aa = Number(x[1]), bb = x[2] === '+' ? Number(x[3]) : -Number(x[3]);
  assert.equal(aa * e.respuesta + bb, Number(x[4]));
});

test('respuesta de problema: coma o punto decimal, miles con punto', () => {
  const p = { respuesta: 1256.5, decimales: 2 };
  assert.ok(respuestaDeProblema('1256,5', p));
  assert.ok(respuestaDeProblema('1256.50', p));
  assert.ok(respuestaDeProblema('1.256,5', p));
  assert.ok(!respuestaDeProblema('1256', p));
  assert.ok(!respuestaDeProblema('abc', p));
  assert.ok(respuestaDeProblema('12.000', { respuesta: 12000, decimales: 0 }));
});
