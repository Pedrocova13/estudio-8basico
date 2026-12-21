import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizarDatos, VACIO } from './datos.ts';

test('datos antiguos sin notas/minutos cargan con valores por defecto', () => {
  const viejo = { version: 1, respuestas: { a: { ok: 1, mal: 0, ultima: '2027-03-01' } }, tarjetas: {}, evaluaciones: [], simulacros: [], actividad: ['2027-03-01'], hechas: [], tema: 'oscuro' };
  const d = normalizarDatos(viejo);
  assert.ok(d);
  assert.deepEqual(d.notas, []);
  assert.deepEqual(d.minutos, {});
  assert.equal(d.metaSemanal, 150);
  assert.equal(d.temporizador, null);
  assert.deepEqual(d.confTemp, { foco: 25, pausa: 5, pausaLarga: true });
  assert.equal(d.tema, 'oscuro'); // lo existente se conserva
  assert.equal(d.respuestas.a.ok, 1);
});

test('rechaza lo que no es respaldo de la app', () => {
  assert.equal(normalizarDatos(null), null);
  assert.equal(normalizarDatos([]), null);
  assert.equal(normalizarDatos({ version: 2 }), null);
});

test('respaldo con notas y minutos válidos se conserva (ida y vuelta)', () => {
  const d = {
    ...VACIO,
    notas: [{ id: 'x', asig: 'mat', fecha: '2027-03-10', nota: 6.5, pond: 30, titulo: 'Prueba' }],
    minutos: { '2027-03-10': { mat: 25 } },
    metaSemanal: 200,
    temporizador: { fase: 'foco' as const, fin: 0, restante: 1500000, ciclo: 1, asig: 'mat', conf: VACIO.confTemp },
  };
  assert.deepEqual(normalizarDatos(JSON.parse(JSON.stringify(d))), d);
});

test('campos corruptos se descartan sin romper', () => {
  const d = normalizarDatos({
    ...VACIO,
    notas: [{ id: 'x', asig: 'mat', fecha: '2027-03-10', nota: 9, titulo: 'mala' }, 'basura', { id: 'ok', asig: 'mat', fecha: '2027-03-10', nota: 5, titulo: 'b' }],
    minutos: { 'no-fecha': { mat: 5 }, '2027-03-10': { mat: -4, len: 10 } },
    metaSemanal: 'mucho',
    confTemp: { foco: 3 },
    temporizador: { fase: 'otra' },
  });
  assert.ok(d);
  assert.deepEqual(d.notas.map((n) => n.id), ['ok']);
  assert.deepEqual(d.minutos, { '2027-03-10': { len: 10 } });
  assert.equal(d.metaSemanal, 150);
  assert.equal(d.confTemp.foco, 25);
  assert.equal(d.temporizador, null);
});
