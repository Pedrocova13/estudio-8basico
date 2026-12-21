import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leerNota, leerPond, notaNecesaria, promedio, promedioExacto, promedioGeneral, redondear, fmt } from './notas.ts';
import type { NotaReg } from '../tipos.ts';

const n = (nota: number, pond?: number, asig = 'mat'): NotaReg => ({ id: String(Math.random()), asig, fecha: '2027-03-10', nota, pond, titulo: 't' });

test('redondeo: 0,05 sube', () => {
  assert.equal(redondear(3.95), 4);
  assert.equal(redondear(5.45), 5.5);
  assert.equal(redondear(5.449), 5.4);
  assert.equal(redondear(6.04999), 6);
  assert.equal(fmt(4), '4,0');
});

test('promedio simple', () => {
  assert.equal(promedio([]), null);
  assert.equal(promedio([n(5), n(6)]), 5.5);
  assert.equal(promedio([n(4), n(4), n(5)]), 4.3); // 4,333
  assert.equal(promedio([n(3.9), n(4)]), 4); // 3,95 sube
});

test('promedio ponderado', () => {
  assert.equal(promedio([n(7, 30), n(4, 70)]), 4.9); // 2,1 + 2,8
  assert.equal(promedioExacto([n(7, 30), n(4, 70)]), 4.9);
});

test('ponderaciones que no suman 100 se normalizan', () => {
  assert.equal(promedio([n(7, 10), n(4, 30)]), 4.8); // (0,7+1,2)/0,4 = 4,75 -> 4,8
  assert.equal(promedio([n(6, 20)]), 6);
});

test('notas sin ponderación pesan como el promedio de las ponderadas', () => {
  // pesos 40 y (40) -> media simple
  assert.equal(promedio([n(7, 40), n(5)]), 6);
});

test('promedio general: media de promedios por asignatura', () => {
  const ns = [n(7, undefined, 'mat'), n(5, undefined, 'mat'), n(4, undefined, 'len')];
  assert.equal(promedioGeneral(ns), 5); // mat 6,0 y len 4,0
  assert.equal(promedioGeneral([]), null);
});

test('validación de entradas', () => {
  assert.equal(leerNota('5,5'), 5.5);
  assert.equal(leerNota('5.5'), 5.5);
  assert.equal(leerNota(' 7 '), 7);
  assert.equal(leerNota('1'), 1);
  for (const mal of ['0,9', '7,1', '8', '', 'abc', '5,555', '5,,5', '-4', '4;5']) assert.equal(leerNota(mal), null, mal);
  assert.equal(leerPond(''), undefined);
  assert.equal(leerPond('30'), 30);
  assert.equal(leerPond('12,5'), 12.5);
  for (const mal of ['0', '101', 'x', '-5']) assert.equal(leerPond(mal), null, mal);
});

test('nota necesaria: igual peso', () => {
  // 5,0 y 6,0 -> para 5,5... ya está: necesita 5,5 (3 notas: (11+x)/3 >= 5,45 -> x >= 5,35 -> 5,4)
  const r = notaNecesaria([n(5), n(6)], 5.5);
  assert.deepEqual([r.estado, r.nota], ['posible', 5.4]);
  // el promedio con 5,4 realmente redondea a 5,5
  assert.equal(promedio([n(5), n(6), n(5.4)]), 5.5);
  assert.notEqual(promedio([n(5), n(6), n(5.3)]), 5.5);
});

test('nota necesaria: ponderación dada', () => {
  // 60 % acumulado con 4,0; 40 % restante; objetivo 5,0 -> (2,4 + 0,4x)/1 >= 4,95 -> x >= 6,375 -> 6,4
  const r = notaNecesaria([n(4, 60)], 5, 40);
  assert.deepEqual([r.estado, r.nota], ['posible', 6.4]);
});

test('nota necesaria: imposible y asegurado', () => {
  const imp = notaNecesaria([n(3, 80)], 5, 20); // máx = (2,4+1,4)/1 = 3,8
  assert.equal(imp.estado, 'imposible');
  assert.equal(imp.maximo, 3.8);
  const seg = notaNecesaria([n(7, 90)], 4, 10); // (6,3 + 0,1x) >= 3,95 -> x < 1
  assert.equal(seg.estado, 'asegurado');
});

test('nota necesaria: ponderaciones que no suman 100 y sin notas', () => {
  const r = notaNecesaria([n(6, 20)], 5, 20); // (1,2 + 0,2x)/0,4 >= 4,95 -> x >= 3,9
  assert.deepEqual([r.estado, r.nota], ['posible', 3.9]);
  const vacio = notaNecesaria([], 4);
  assert.deepEqual([vacio.estado, vacio.nota], ['posible', 4]);
  assert.equal(notaNecesaria([], 7).nota, 7);
});
