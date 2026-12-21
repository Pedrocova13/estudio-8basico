import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analizar, bancoVigente, desafioDelDia, preguntasPorRepasar, tasaDeAciertos } from './banco.ts';
import { crearHuecos, respuestaCorrecta } from './huecos.ts';
import type { Pregunta } from '../tipos.ts';

const P = (id: string, nivel: 1 | 2 | 3, unidad = 'u1'): Pregunta => ({ id, asig: 'mat', unidad, enunciado: id, opciones: ['a', 'b', 'c', 'd'], correcta: 0, explicacion: 'xxxxxx', nivel, habilidad: 'R' });
const banco = [P('a', 1), P('b', 1), P('c', 2), P('d', 2), P('e', 3), P('f', 3)];

test('banco: sin reportadas y con propias', () => {
  const v = bancoVigente(banco, { reportes: [{ id: 'a', fecha: '2027-03-01', motivo: 'x' }], preguntasPropias: [{ id: '1', asig: 'mat', enunciado: 'q', opciones: ['1', '2', '3', '4'], correcta: 1, explicacion: '' }] });
  assert.ok(!v.some((p) => p.id === 'a'));
  assert.ok(v.some((p) => p.id === 'pp-1' && p.unidad === 'propias'));
});

test('desafío del día: estable en el día, distinto entre días, un nivel de cada uno', () => {
  const x = desafioDelDia(banco, '2027-03-10');
  assert.deepEqual(x.map((p) => p.id), desafioDelDia(banco, '2027-03-10').map((p) => p.id));
  assert.deepEqual(x.map((p) => p.nivel), [1, 2, 3]);
  assert.equal(new Set(x.map((p) => p.id)).size, 3);
});

test('repaso espaciado: solo lo vencido', () => {
  const r = preguntasPorRepasar(banco, { a: { caja: 1, prox: '2027-03-09' }, b: { caja: 2, prox: '2027-03-12' } }, '2027-03-10');
  assert.deepEqual(r.map((p) => p.id), ['a']);
});

test('análisis: peor primero', () => {
  const f = analizar([P('a', 1, 'u1'), P('b', 1, 'u2'), P('c', 1, 'u2')], [true, false, false], (p) => p.unidad);
  assert.deepEqual(f.map((x) => x.clave), ['u2', 'u1']);
});

test('tasa de aciertos pide al menos 10 respuestas', () => {
  assert.equal(tasaDeAciertos(banco, { a: { ok: 3, mal: 1, ultima: '' } }, 'mat'), null);
  assert.deepEqual(tasaDeAciertos(banco, { a: { ok: 8, mal: 2, ultima: '' } }, 'mat'), { tasa: 0.8, n: 10 });
});

test('huecos: tapa un término y la respuesta vuelve a armar la frase', () => {
  const t = 'La fotosíntesis ocurre en los cloroplastos de las células vegetales durante el día.';
  const [h] = crearHuecos(t);
  assert.ok(h.frase.includes('_____'));
  assert.equal(h.frase.replace('_____', h.respuesta), t);
  assert.deepEqual(crearHuecos('Corta.'), []);
  assert.equal(crearHuecos('El teorema se aplica en 3 casos distintos dentro de cualquier triángulo rectángulo.')[0].respuesta, '3');
});

test('respuesta: sin tildes, mayúsculas y una falta en palabras largas', () => {
  assert.ok(respuestaCorrecta('  Fotosintesis ', 'fotosíntesis'));
  assert.ok(respuestaCorrecta('fotosintesys', 'fotosíntesis'));
  assert.ok(!respuestaCorrecta('osmosis', 'fotosíntesis'));
  assert.ok(!respuestaCorrecta('4', '3'));
  assert.ok(!respuestaCorrecta('', 'x'));
});

test('contenido: todas las unidades tienen mapa y preguntas de desarrollo; ningún enunciado se repite', async () => {
  const { ASIGNATURAS, TODAS_PREGUNTAS } = await import('../contenido/index.ts');
  for (const u of ASIGNATURAS.flatMap((a) => a.unidades)) {
    assert.ok(u.mapa && u.mapa.ramas.length >= 3, `${u.id} sin mapa`);
    assert.ok(u.desarrollo.length >= 2, `${u.id} sin desarrollo`);
    for (const d of u.desarrollo) assert.ok(d.puntos.length >= 2, `${d.id} con pocos puntos`);
  }
  const vistos = new Set<string>();
  for (const p of TODAS_PREGUNTAS) {
    assert.ok(!vistos.has(p.enunciado), `enunciado repetido: ${p.enunciado}`);
    vistos.add(p.enunciado);
  }
});
