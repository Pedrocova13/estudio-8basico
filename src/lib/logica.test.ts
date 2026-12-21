import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diasEntre, racha, sumarDias, lunesDe } from './fechas.ts';
import { calificar } from './leitner.ts';
import { planEstudio } from './plan.ts';
import { importarTexto } from './importar.ts';
import { idPorNombre } from './asignaturas.ts';
import { nota } from './nota.ts';

test('fechas', () => {
  assert.equal(sumarDias('2027-03-31', 1), '2027-04-01');
  assert.equal(diasEntre('2027-03-01', '2027-03-15'), 14);
  assert.equal(lunesDe('2027-03-14'), '2027-03-08'); // domingo -> lunes anterior
  assert.equal(racha(['2027-03-10', '2027-03-09', '2027-03-08'], '2027-03-10'), 3);
  assert.equal(racha(['2027-03-09', '2027-03-08'], '2027-03-10'), 2); // hoy aún no estudia
  assert.equal(racha(['2027-03-05'], '2027-03-10'), 0);
});

test('leitner: acierto sube caja, fallo vuelve a 1', () => {
  const a = calificar(undefined, true, '2027-03-01');
  assert.deepEqual(a, { caja: 1, prox: '2027-03-02' });
  const b = calificar({ caja: 3, prox: '2027-03-01' }, true, '2027-03-01');
  assert.deepEqual(b, { caja: 4, prox: '2027-03-09' });
  assert.deepEqual(calificar({ caja: 5, prox: '2027-03-01' }, true, '2027-03-01'), { caja: 5, prox: '2027-03-17' });
  assert.deepEqual(calificar({ caja: 4, prox: '2027-03-01' }, false, '2027-03-01'), { caja: 1, prox: '2027-03-02' });
});

test('plan: simulacro el día antes y todas las unidades cubiertas', () => {
  const p = planEstudio('2027-03-20', '2027-03-10', 4);
  assert.equal(p.at(-1)?.tipo, 'simulacro');
  assert.equal(p.at(-1)?.fecha, '2027-03-19');
  const cubiertas = new Set(p.flatMap((d) => d.unidades));
  assert.deepEqual([...cubiertas].sort(), [0, 1, 2, 3]);
  // pocos días: varias unidades por día
  const corto = planEstudio('2027-03-13', '2027-03-10', 6); // 3 días: 2 repaso + simulacro
  assert.equal(corto.length, 3);
  assert.deepEqual(new Set(corto.flatMap((d) => d.unidades)).size, 6);
  // mañana: solo simulacro; pasada o hoy: nada
  assert.deepEqual(planEstudio('2027-03-11', '2027-03-10', 3).map((d) => d.tipo), ['simulacro']);
  assert.deepEqual(planEstudio('2027-03-10', '2027-03-10', 3), []);
  // lejos: máximo 14 días de plan
  assert.equal(planEstudio('2027-06-01', '2027-03-01', 3).length, 14);
});

test('importar texto', () => {
  const t = [
    '12/03 Matemática: Prueba unidad 1',
    '2027-03-15;Lenguaje;Control de lectura;capítulos 1 a 3',
    '20 de marzo Historia - Prueba Renacimiento',
    'sin fecha aquí',
    '31/02 Inglés: Quiz',
  ].join('\n');
  const { evals, errores } = importarTexto(t, 2027);
  assert.equal(evals.length, 3);
  assert.deepEqual(evals[0], { fecha: '2027-03-12', asig: 'mat', titulo: 'Prueba unidad 1', contenidos: undefined });
  assert.deepEqual(evals[1], { fecha: '2027-03-15', asig: 'len', titulo: 'Control de lectura', contenidos: 'capítulos 1 a 3' });
  assert.equal(evals[2].asig, 'his');
  assert.equal(evals[2].titulo, 'Prueba Renacimiento');
  assert.deepEqual(errores, ['sin fecha aquí', '31/02 Inglés: Quiz']);
});

test('nota chilena', () => {
  assert.equal(nota(0), 1);
  assert.equal(nota(0.6), 4);
  assert.equal(nota(1), 7);
  assert.equal(nota(0.8), 5.5);
});

test('contenido: ids únicos, respuesta válida, opciones distintas', async () => {
  const { TODAS_PREGUNTAS, TODAS_TARJETAS } = await import('../contenido/index.ts');
  const ids = [...TODAS_PREGUNTAS, ...TODAS_TARJETAS].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(TODAS_PREGUNTAS.length >= 60);
  for (const p of TODAS_PREGUNTAS) {
    assert.ok(Number.isInteger(p.correcta) && p.correcta >= 0 && p.correcta < p.opciones.length, p.id);
    assert.equal(p.opciones.length, 4, p.id);
    assert.equal(new Set(p.opciones).size, p.opciones.length, `opciones repetidas ${p.id}`);
    assert.ok(p.explicacion.length > 5, p.id);
  }
});

test('asignatura por nombre', () => {
  assert.equal(idPorNombre('8°B - Matemática'), 'mat');
  assert.equal(idPorNombre('8°B - Historia, Geografía y Ciencias Sociales'), 'his');
  assert.equal(idPorNombre('8°B - Química y Física'), 'qf');
  assert.equal(idPorNombre('8°B - Biología y tecnología'), 'bio');
  assert.equal(idPorNombre('English'), 'ing');
  assert.equal(idPorNombre('Taller raro'), 'otra');
});
