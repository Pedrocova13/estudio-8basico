import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Asignatura, Evaluacion } from '../tipos.ts';
import { buscar, normalizar, palabrasDe, partirResaltado, recortar } from './buscar.ts';

const unidad = (id: string, asig: string, titulo: string, resumen: string[], f: [string, string][] = [], q: [string, string[], string][] = []) => ({
  id, asig, titulo, resumen,
  tarjetas: f.map(([frente, reverso], i) => ({ id: `${id}-f${i}`, asig, unidad: id, frente, reverso })),
  preguntas: q.map(([enunciado, opciones, explicacion], i) => ({ id: `${id}-q${i}`, asig, unidad: id, enunciado, opciones, correcta: 0, explicacion })),
});

const ASIGS: Asignatura[] = [
  {
    id: 'mat', nombre: 'Matemática', color: '#000',
    unidades: [
      unidad('mat-1', 'mat', 'Potencias', ['• Una potencia es un producto repetido.', 'Base y exponente.'], [['¿Qué es una potencia?', 'Un producto de factores iguales']], [['Calcula 2^3', ['8', '6'], 'Es la potencia de 2 con exponente 3.']]),
      unidad('mat-2', 'mat', 'Fracciones', ['Sumar fracciones requiere común denominador.']),
    ],
  },
  {
    id: 'his', nombre: 'Historia', color: '#000',
    unidades: [unidad('his-1', 'his', 'Renacimiento', ['El Renacimiento nació en Italia. La potencia económica de Florencia ayudó.'])],
  },
];

test('normalizar: sin tildes, minúsculas y mismo largo', () => {
  assert.equal(normalizar('Matemática ÁÉÍÓÚ Ñandú'), 'matematica aeiou nandu');
  const s = 'Educación física';
  assert.equal(normalizar(s).length, s.length);
  assert.deepEqual(palabrasDe('  Potencia   POTENCIA a  '), ['potencia']);
});

test('ignora tildes y mayúsculas', () => {
  const g = buscar('MATEMATICA', ASIGS);
  assert.deepEqual(g.map((x) => x.clave).sort(), ['mat-1', 'mat-2']); // por nombre de asignatura
  assert.equal(buscar('FLORÉNCIA', ASIGS)[0]?.clave, 'his-1'); // tilde de más en la consulta
  assert.equal(buscar('nacio', ASIGS)[0]?.clave, 'his-1'); // el texto dice "nació"
  assert.equal(buscar('matematica', ASIGS).length, 2);
});

test('varias palabras: todas deben aparecer, en cualquier orden', () => {
  assert.equal(buscar('exponente base', ASIGS)[0].clave, 'mat-1');
  assert.deepEqual(buscar('denominador potencia', ASIGS), []);
  assert.equal(buscar('producto repetido', ASIGS)[0].items[0].tipo, 'resumen');
});

test('sin resultados o consulta vacía', () => {
  assert.deepEqual(buscar('zzzzqq', ASIGS), []);
  assert.deepEqual(buscar('   ', ASIGS), []);
  assert.deepEqual(buscar('a', ASIGS), []);
});

test('ranking: título > resumen > tarjeta > pregunta', () => {
  const [g] = buscar('potencia', ASIGS);
  assert.equal(g.clave, 'mat-1');
  assert.deepEqual(g.items.map((i) => i.tipo), ['titulo', 'resumen', 'tarjeta', 'pregunta']);
  assert.equal(g.total, 4);
  // la unidad con título coincidente va antes que la de Historia (solo resumen)
  assert.deepEqual(buscar('potencia', ASIGS).map((x) => x.clave), ['mat-1', 'his-1']);
});

test('tarjeta lleva reverso; el resumen pierde la viñeta; pregunta muestra el campo que coincide', () => {
  const [g] = buscar('factores iguales', ASIGS);
  assert.equal(g.items[0].tipo, 'tarjeta');
  assert.equal(g.items[0].detalle, 'Un producto de factores iguales');
  assert.equal(buscar('producto repetido', ASIGS)[0].items[0].texto, 'Una potencia es un producto repetido.');
  const p = buscar('exponente 3', ASIGS)[0].items.find((i) => i.tipo === 'pregunta');
  assert.equal(p?.texto, 'Es la potencia de 2 con exponente 3.');
});

test('evaluaciones y Classroom van en un grupo que enlaza al calendario', () => {
  const evs: Evaluacion[] = [{ id: '1', fecha: '2027-03-25', asig: 'mat', titulo: 'Prueba unidad 1', contenidos: 'Potencias y raíces', origen: 'calendario' }];
  const cl = [{ tipo: 'tarea' as const, titulo: 'Guía de potencias', tema: 'Unidad 1', fecha: '2027-03-20', asig: 'mat' }];
  const g = buscar('potencia', ASIGS, evs, cl);
  const cal = g.find((x) => x.clave === 'calendario')!;
  assert.equal(cal.enlace, '#/calendario');
  assert.deepEqual(cal.items.map((i) => i.tipo), ['evaluacion', 'tarea']);
  // orden por mejor coincidencia: unidad con título (100) > calendario (90) > unidad solo con resumen (70)
  assert.deepEqual(g.map((x) => x.clave), ['mat-1', 'calendario', 'his-1']);
});

test('resaltado ignora tildes y conserva el texto original', () => {
  assert.deepEqual(partirResaltado('La Matemática es útil', palabrasDe('matematica util')), [
    { t: 'La ', m: false }, { t: 'Matemática', m: true }, { t: ' es ', m: false }, { t: 'útil', m: true },
  ]);
  assert.deepEqual(partirResaltado('sin nada', ['zz']), [{ t: 'sin nada', m: false }]);
  assert.equal(partirResaltado('aaa', ['aa']).filter((x) => x.m).map((x) => x.t).join(''), 'aaa'); // traslapes
});

test('recortar deja la coincidencia a la vista', () => {
  const largo = 'x '.repeat(100) + 'palabra clave ' + 'y '.repeat(100);
  const r = recortar(largo, ['clave']);
  assert.ok(r.includes('clave') && r.startsWith('…') && r.endsWith('…') && r.length < 160);
  assert.equal(recortar('corto', ['corto']), 'corto');
});

test('límite por grupo conserva el total', () => {
  const muchos = unidad('mat-9', 'mat', 'Mucho', Array.from({ length: 20 }, (_, i) => `linea ${i} tema`));
  const [g] = buscar('linea', [{ id: 'mat', nombre: 'Matemática', color: '#000', unidades: [muchos] }], [], [], 5);
  assert.equal(g.items.length, 5);
  assert.equal(g.total, 20);
});
