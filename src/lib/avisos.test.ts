import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Evaluacion } from '../tipos.ts';
import { avisosEvaluacion, diasDesdeSync, faltan, resumenSemana, syncAntigua, tareasNoEval } from './avisos.ts';

const ev = (fecha: string, asig = 'mat', titulo = 'Prueba unidad 1'): Evaluacion => ({ id: fecha + asig, fecha, asig, titulo, origen: 'manual' });

test('faltan: hoy, mañana, varios días y pasada', () => {
  assert.equal(faltan('2027-03-10', '2027-03-10'), 'es hoy');
  assert.equal(faltan('2027-03-11', '2027-03-10'), 'falta 1 día');
  assert.equal(faltan('2027-03-15', '2027-03-10'), 'faltan 5 días');
  assert.equal(faltan('2027-03-09', '2027-03-10'), null);
});

test('avisos: solo hoy y hasta 2 días, ordenados; textos por cercanía', () => {
  const evs = [ev('2027-03-12', 'len'), ev('2027-03-11'), ev('2027-03-10', 'his'), ev('2027-03-13'), ev('2027-03-09')];
  const a = avisosEvaluacion(evs, '2027-03-10');
  assert.deepEqual(a.map((x) => x.dias), [0, 1, 2]);
  assert.match(a[0].texto, /^Hoy: Prueba unidad 1 \(Historia\)/);
  assert.equal(a[1].texto, 'Mañana: Prueba unidad 1 (Matemática). Última oportunidad: haz un simulacro.');
  assert.match(a[2].texto, /^En 2 días: .*\(Lenguaje\)/);
  assert.deepEqual(avisosEvaluacion([ev('2027-03-20')], '2027-03-10'), []);
});

test('resumen de la semana: cuenta de hoy al domingo y no duplica evaluaciones', () => {
  // 2027-03-10 es miércoles; el domingo es 2027-03-14.
  const evs = [ev('2027-03-11'), ev('2027-03-14', 'len'), ev('2027-03-15'), ev('2027-03-09')];
  const tareas = [
    { titulo: 'Guía 3', fecha: '2027-03-12', asig: 'mat' },
    { titulo: 'Ensayo', fecha: '2027-03-14', asig: 'len' },
    { titulo: 'Guía 4', fecha: '2027-03-16', asig: 'mat' },
    { titulo: 'prueba unidad 1', fecha: '2027-03-11', asig: 'mat' }, // ya es evaluación
  ];
  const r = resumenSemana(evs, tareas, '2027-03-10');
  assert.equal(r.pruebas, 2);
  assert.equal(r.tareas, 2);
  assert.equal(r.texto, 'Esta semana: 2 pruebas, 2 tareas');
  assert.equal(resumenSemana([ev('2027-03-11')], [], '2027-03-10').texto, 'Esta semana: 1 prueba');
  assert.equal(resumenSemana([], [], '2027-03-10').texto, 'Esta semana: sin pruebas ni tareas con entrega');
  // domingo: la semana es solo hoy
  assert.equal(resumenSemana([ev('2027-03-14'), ev('2027-03-15')], [], '2027-03-14').pruebas, 1);
});

test('tareasNoEval', () => {
  const t = [{ titulo: 'Control 1', fecha: '2027-03-11', asig: 'mat' }, { titulo: 'Guía', fecha: '2027-03-11', asig: 'mat' }];
  assert.deepEqual(tareasNoEval(t, [ev('2027-03-11', 'mat', 'control 1')]).map((x) => x.titulo), ['Guía']);
});

test('sincronización antigua: más de 3 días', () => {
  assert.equal(diasDesdeSync('2027-03-07T10:00:00.000Z', '2027-03-10'), 3);
  assert.equal(syncAntigua('2027-03-07T10:00:00.000Z', '2027-03-10'), false);
  assert.equal(syncAntigua('2027-03-06T10:00:00.000Z', '2027-03-10'), true);
  assert.equal(syncAntigua(null, '2027-03-10'), false);
  assert.equal(diasDesdeSync(null, '2027-03-10'), null);
});
