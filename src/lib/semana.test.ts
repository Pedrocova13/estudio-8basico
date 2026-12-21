import test from 'node:test';
import assert from 'node:assert/strict';
import { ASIGNATURAS } from '../contenido/index.ts';
import type { Evaluacion } from '../tipos.ts';
import { BLOQUE_MAX, PLAN_INICIAL, TOPE_DIA, estimarTarea, esSemanaDePruebas, partir, planSemanal, repartir, validarPlan, type Bloque } from './semana.ts';
import { prioridadUnidades, bonusAsignatura } from './prioridad.ts';
import { feriadosFijos, sumarPausas } from './feriados.ts';
import { hhmm, minutosDia, restanteDia, sumarSegundos, topeAlcanzado } from './tope.ts';
import { nivelDe, xpTotal, logros } from './logros.ts';
import { VACIO } from './datos.ts';
import { sumarDias } from './fechas.ts';

const HOY = '2027-03-01'; // lunes
const ev = (fecha: string, asig = 'mat', titulo = 'Prueba'): Evaluacion => ({ id: fecha + asig, fecha, asig, titulo, origen: 'manual' });
const plan = (evals: Evaluacion[] = [], conf = PLAN_INICIAL, n = 14) => planSemanal({ hoy: HOY, n, conf, evals, asigs: ASIGNATURAS });

test('partir: suma exacta, múltiplos de 5 y parejo', () => {
  assert.deepEqual(partir(60, 2), [30, 30]);
  assert.deepEqual(partir(90, 3), [30, 30, 30]);
  assert.deepEqual(partir(45, 2), [25, 20]);
  assert.deepEqual(partir(90, 4), [25, 25, 20, 20]);
  for (const t of [30, 35, 60, 75, 90, 150]) for (let n = 1; n <= 6; n++) {
    const p = partir(t, n);
    assert.equal(p.reduce((a, b) => a + b, 0), t);
    assert.ok(p.every((x) => x % 5 === 0));
  }
});

test('validarPlan: 5 días exactos y minutos válidos', () => {
  assert.deepEqual(validarPlan(null), PLAN_INICIAL);
  assert.deepEqual(validarPlan({ dias: [1, 2, 3], base: 60, prueba: 90 }).dias, [1, 2, 3, 4, 5]);
  assert.deepEqual(validarPlan({ dias: [0, 6, 1, 3, 4], base: 45, prueba: 75 }), { ...PLAN_INICIAL, dias: [1, 3, 4, 6, 0], base: 45, prueba: 75 });
  assert.equal(validarPlan({ dias: [1, 2, 3, 4, 5], base: 200, prueba: 90 }).base, 60);
  assert.equal(validarPlan({ dias: [1, 2, 3, 4, 5], base: 61, prueba: 17 }).prueba, 90);
});

test('días normales: 5 de 7 días estudian, 60 min en 2 bloques', () => {
  const p = plan([], PLAN_INICIAL, 7);
  assert.equal(p.dias.filter((d) => d.estudia).length, 5);
  for (const d of p.dias.filter((x) => x.estudia)) {
    assert.equal(d.total, 60);
    assert.equal(d.bloques.length, 2);
    assert.ok(d.bloques.every((b) => b.min <= BLOQUE_MAX));
  }
  assert.ok(p.dias.filter((d) => !d.estudia).every((d) => d.bloques.length === 0));
});

test('con prueba a la vista: 90 min en 3 bloques de 30; simulacro el último día de estudio', () => {
  const p = plan([ev('2027-03-05')]); // viernes
  const [lun, mar, mie, jue, vie] = p.dias;
  for (const d of [lun, mar, mie, jue]) {
    assert.equal(d.total, 90);
    assert.equal(d.bloques.length, 3);
    assert.ok(d.bloques.every((b) => b.min === 30));
  }
  assert.ok(jue.bloques.some((b) => b.tipo === 'simulacro'));
  assert.ok(!lun.bloques.some((b) => b.tipo === 'simulacro'));
  assert.equal(vie.rinde.length, 1); // día de la prueba
  assert.equal(vie.bloques[0].tipo, 'relampago');
});

test('nunca más de 2 h 30 por día, con muchas pruebas juntas', () => {
  const evals = ['mat', 'len', 'his', 'bio', 'qf', 'ing'].map((a, i) => ev(`2027-03-0${3 + (i % 3)}`, a, 'P' + i));
  const p = plan(evals, { dias: [1, 2, 3, 4, 5], base: 90, prueba: 90 });
  for (const d of p.dias) assert.ok(d.total <= TOPE_DIA, `${d.fecha}: ${d.total}`);
  for (const d of p.dias.filter((x) => x.estudia && x.prepara.length)) {
    assert.equal(d.total, 90);
    assert.ok(d.bloques.every((b) => b.min >= 15 && b.min <= BLOQUE_MAX));
  }
});

test('repartir: la prueba más cercana lleva más y se respeta el mínimo', () => {
  assert.deepEqual(repartir(90, 1), [90]);
  assert.deepEqual(repartir(90, 2), [60, 30]);
  assert.equal(repartir(90, 3).reduce((a, b) => a + b, 0), 90);
  assert.deepEqual(repartir(30, 2), [30]); // la segunda quedaría bajo 15 min
});

test('asignatura sin contenido propio usa bloques de apuntes', () => {
  const p = plan([ev('2027-03-04', 'art')]);
  assert.ok(p.dias[0].bloques.every((b) => b.tipo === 'apuntes' || b.tipo === 'unidad' || b.tipo === 'tarjetas'));
  assert.ok(p.dias[0].bloques.some((b) => b.tipo === 'apuntes'));
});

test('avisa si no hay un día de estudio antes de la prueba', () => {
  const p = planSemanal({ hoy: '2027-03-06', n: 3, conf: PLAN_INICIAL, evals: [ev('2027-03-07')], asigs: ASIGNATURAS }); // sáb -> dom
  assert.equal(p.avisos.length, 1);
});

test('ids de bloque únicos dentro del día', () => {
  const p = plan([ev('2027-03-09'), ev('2027-03-10', 'len')]);
  for (const d of p.dias) assert.equal(new Set(d.bloques.map((b) => b.id)).size, d.bloques.length);
});

test('tope diario: minutos de focos + tiempo en pantallas', () => {
  const d = { ...VACIO, minutos: { [HOY]: { mat: 100 } }, segundos: { [HOY]: 1800 } };
  assert.equal(minutosDia(d, HOY), 130);
  assert.equal(restanteDia(d, HOY), 20);
  assert.equal(topeAlcanzado(d, HOY), false);
  assert.equal(topeAlcanzado({ ...d, segundos: { [HOY]: 3000 } }, HOY), true);
  assert.equal(restanteDia({ ...d, segundos: { [HOY]: 99999 } }, HOY), 0);
  assert.equal(topeAlcanzado(VACIO, HOY), false);
});

test('sumarSegundos acumula y poda días viejos', () => {
  const s = sumarSegundos({ '2026-01-01': 5, [HOY]: 10 }, HOY, 5);
  assert.deepEqual(s, { [HOY]: 15 });
});

test('hhmm', () => {
  assert.equal(hhmm(150), '2 h 30 min');
  assert.equal(hhmm(60), '1 h');
  assert.equal(hhmm(45), '45 min');
  assert.equal(hhmm(65), '1 h 05 min');
});

test('nivel y logros', () => {
  assert.equal(nivelDe(0).nivel, 1);
  assert.equal(nivelDe(60).nivel, 2);
  assert.equal(nivelDe(240).nivel, 3);
  assert.ok(nivelDe(100).pct > 0 && nivelDe(100).pct < 1);
  assert.equal(xpTotal(VACIO), 0);
  assert.ok(logros(VACIO, HOY).every((l) => l.avance === 0));
  const d = { ...VACIO, respuestas: { a: { ok: 3, mal: 1, ultima: HOY } } };
  assert.equal(xpTotal(d), 33);
  assert.equal(logros(d, HOY)[0].avance, 1);
});

/* ---------- Plan inteligente ---------- */

const plano = (conf = PLAN_INICIAL, extra: Partial<Parameters<typeof planSemanal>[0]> = {}) =>
  planSemanal({ hoy: HOY, n: 7, conf, evals: [], asigs: ASIGNATURAS, ...extra });

test('«hoy no puedo»: el día queda sin bloques y se explica el motivo', () => {
  const p = plano(PLAN_INICIAL, { omitidos: [HOY] });
  assert.equal(p.dias[0].estudia, false);
  assert.equal(p.dias[0].motivo, 'omitido');
  assert.equal(p.dias[0].bloques.length, 0);
});

test('bloque pendiente de ayer se reprograma hoy, sin pasar los 60 min', () => {
  const ayer = '2027-02-26'; // viernes
  const pendiente: Bloque = { id: 'unidad:mat:#/estudiar/mat/mat-1:1', tipo: 'unidad', min: 30, titulo: 'Matemática: Enteros', detalle: '', href: '#/estudiar/mat/mat-1', asig: 'mat' };
  const p = plano(PLAN_INICIAL, { hoy: '2027-03-01', instantaneas: { [ayer]: [pendiente] }, hechos: [] });
  const d = p.dias[0];
  assert.equal(d.recuperados, 1);
  assert.ok(d.bloques[0].id.startsWith('rec|'));
  assert.ok(d.bloques[0].titulo.startsWith('Recupera: '));
  assert.equal(d.total, 60);
  // Si ya lo hizo, no vuelve.
  const hecho = plano(PLAN_INICIAL, { instantaneas: { [ayer]: [pendiente] }, hechos: [`${ayer}|${pendiente.id}`] });
  assert.equal(hecho.dias[0].recuperados, 0);
  // Si lo hizo recuperado hoy, tampoco vuelve mañana.
  const idRec = `rec|${ayer}|${pendiente.id}`;
  const manana = plano(PLAN_INICIAL, { hoy: '2027-03-02', instantaneas: { [ayer]: [pendiente], '2027-03-01': [{ ...pendiente, id: idRec }] }, hechos: [`2027-03-01|${idRec}`] });
  assert.equal(manana.dias[0].recuperados, 0);
});

test('pausas (vacaciones y feriados): sin estudio y con nombre', () => {
  const conf = { ...PLAN_INICIAL, pausas: [{ desde: '2027-03-02', hasta: '2027-03-03', nombre: 'Vacaciones' }] };
  const p = plano(conf);
  assert.equal(p.dias[1].motivo, 'pausa');
  assert.equal(p.dias[1].etiqueta, 'Vacaciones');
  assert.equal(p.dias[2].estudia, false);
  assert.equal(p.dias[3].estudia, true);
});

test('tareas de Classroom: se reparten antes de la entrega y no pasan de 30 min por día con base', () => {
  const tareas = [{ clave: 'c|Ensayo|2027-03-05', titulo: 'Ensayo de Historia', fecha: '2027-03-05', asig: 'his' }];
  const p = plano(PLAN_INICIAL, { tareas });
  const conTarea = p.dias.filter((d) => d.bloques.some((b) => b.tipo === 'tarea'));
  assert.ok(conTarea.length >= 1);
  assert.ok(conTarea.every((d) => d.fecha < '2027-03-05'));
  for (const d of p.dias) assert.ok(d.total <= 60);
  assert.equal(estimarTarea('Ensayo de Historia'), 60);
  assert.equal(estimarTarea('Guía 3'), 30);
  assert.equal(estimarTarea('Lectura capítulo 2'), 40);
});

test('día libre con prueba mañana ofrece plan de emergencia opcional', () => {
  const p = plano(PLAN_INICIAL, { hoy: '2027-03-07', evals: [ev('2027-03-08')] }); // domingo libre, prueba el lunes
  assert.equal(p.dias[0].emergencia, true);
  assert.equal(p.dias[0].estudia, false);
  assert.ok(p.dias[0].bloques.length > 0);
  assert.ok(p.dias[0].total <= TOPE_DIA);
});

test('semana de pruebas: 3 o más en la misma semana', () => {
  const evs = [ev('2027-03-02'), ev('2027-03-03', 'len'), ev('2027-03-05', 'his')];
  assert.equal(esSemanaDePruebas(evs, '2027-03-01'), true);
  assert.equal(esSemanaDePruebas(evs.slice(0, 2), '2027-03-01'), false);
  const p = plano(PLAN_INICIAL, { evals: evs });
  assert.ok(p.dias[0].semanaPruebas);
  for (const d of p.dias) assert.ok(d.total <= TOPE_DIA);
});

test('prioridad: errores reales y promedio bajo suben una unidad', () => {
  const u = ASIGNATURAS[0].unidades[0];
  const respuestas = { [u.preguntas[0].id]: { ok: 0, mal: 3, ultima: HOY } };
  const f = prioridadUnidades({ respuestas, notas: [] }, ASIGNATURAS);
  assert.ok(f(u.id) > 0);
  assert.equal(f(ASIGNATURAS[0].unidades[1].id), 0);
  assert.equal(bonusAsignatura(null), 0);
  assert.equal(bonusAsignatura(4.2), 3);
  assert.equal(bonusAsignatura(6.5), 0);
  // La unidad débil aparece en un día normal.
  const p = plano(PLAN_INICIAL, { prioridad: f, n: 5 });
  assert.ok(p.dias.some((d) => d.bloques.some((b) => b.href.includes(u.id))));
});

test('feriados fijos y sumar pausas sin repetir', () => {
  const f = feriadosFijos(2027);
  assert.ok(f.some((x) => x.desde === '2027-09-18'));
  const dos = sumarPausas(sumarPausas([], f), f);
  assert.equal(dos.length, f.length);
});

test('medianoche: el tope de ayer no bloquea hoy y el foco no se cuenta dos veces', () => {
  const ayer = { minutos: {}, segundos: { [HOY]: 150 * 60 } };
  assert.equal(topeAlcanzado(ayer, HOY), true);
  const manana = sumarDias(HOY, 1);
  assert.equal(topeAlcanzado(ayer, manana), false);
  assert.equal(restanteDia(ayer, manana), 150);
  // Se cruza la medianoche estudiando: los segundos nuevos van al día nuevo, no al anterior.
  const seg = sumarSegundos(ayer.segundos, manana, 30);
  assert.equal(seg[HOY], 150 * 60);
  assert.equal(seg[manana], 30);
});
