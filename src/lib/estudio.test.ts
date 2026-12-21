import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avanzar, CONF_INICIAL, duracionMs, iniciar, pausar, reanudar, restanteMs, semana, sumarMinutos, ultimos7, validarConf, type Minutos } from './estudio.ts';

const MIN = 60_000;
const T0 = new Date(2027, 2, 10, 12, 0, 0).getTime(); // mié 10 mar 2027, mediodía local

test('validarConf: rangos y valores por defecto', () => {
  assert.deepEqual(validarConf(null), CONF_INICIAL);
  assert.deepEqual(validarConf({ foco: 45, pausa: 10, pausaLarga: false }), { foco: 45, pausa: 10, pausaLarga: false });
  assert.deepEqual(validarConf({ foco: 5, pausa: 99 }), CONF_INICIAL);
  assert.equal(validarConf({ foco: 25.5 }).foco, 25);
});

test('temporizador: cuenta por marcas de tiempo', () => {
  const t = iniciar(CONF_INICIAL, 'mat', T0);
  assert.equal(restanteMs(t, T0), 25 * MIN);
  assert.equal(restanteMs(t, T0 + 10 * MIN), 15 * MIN);
  const a = avanzar(t, T0 + 24 * MIN);
  assert.equal(a.focos.length, 0);
  assert.equal(a.t, t);
});

test('foco -> pausa corta automática, acredita el foco', () => {
  const t = iniciar(CONF_INICIAL, 'mat', T0);
  const a = avanzar(t, T0 + 26 * MIN);
  assert.deepEqual(a.focos, [{ fecha: '2027-03-10', asig: 'mat', minutos: 25 }]);
  assert.equal(a.t.fase, 'pausa');
  assert.equal(a.t.ciclo, 1);
  assert.equal(restanteMs(a.t, T0 + 26 * MIN), 4 * MIN);
  assert.deepEqual(a.terminadas, [{ fase: 'foco', fin: T0 + 25 * MIN }]);
});

test('al volver tras mucho tiempo: un foco acreditado y queda un foco listo', () => {
  const t = iniciar(CONF_INICIAL, 'len', T0);
  const a = avanzar(t, T0 + 8 * 60 * MIN);
  assert.equal(a.focos.length, 1);
  assert.equal(a.t.fase, 'foco');
  assert.equal(a.t.restante, 25 * MIN); // a la espera de que el alumno inicie
  assert.deepEqual(a.terminadas.map((x) => x.fase), ['foco', 'pausa']);
  // es idempotente
  assert.equal(avanzar(a.t, T0 + 9 * 60 * MIN).terminadas.length, 0);
});

test('cuarto foco lleva a pausa larga y luego reinicia la ronda', () => {
  let t = { ...iniciar(CONF_INICIAL, 'mat', T0), ciclo: 3 };
  let a = avanzar(t, T0 + 25 * MIN);
  assert.equal(a.t.fase, 'larga');
  assert.equal(restanteMs(a.t, T0 + 25 * MIN), 15 * MIN);
  a = avanzar(a.t, T0 + 41 * MIN);
  assert.equal(a.t.fase, 'foco');
  assert.equal(a.t.ciclo, 0);
  // sin pausa larga configurada: pausa corta
  t = { ...iniciar({ ...CONF_INICIAL, pausaLarga: false }, 'mat', T0), ciclo: 3 };
  assert.equal(avanzar(t, T0 + 25 * MIN).t.fase, 'pausa');
});

test('pausar y reanudar conservan el tiempo restante', () => {
  const t = iniciar(CONF_INICIAL, 'mat', T0);
  const p = pausar(t, T0 + 10 * MIN);
  assert.equal(p.restante, 15 * MIN);
  // pausado una hora: no avanza ni acredita
  const a = avanzar(p, T0 + 70 * MIN);
  assert.equal(a.focos.length, 0);
  assert.equal(restanteMs(a.t, T0 + 70 * MIN), 15 * MIN);
  const r = reanudar(p, T0 + 70 * MIN);
  assert.equal(r.restante, null);
  assert.equal(restanteMs(r, T0 + 75 * MIN), 10 * MIN);
  assert.equal(avanzar(r, T0 + 86 * MIN).focos.length, 1);
});

test('el reloj que retrocede no alarga la fase', () => {
  const t = iniciar(CONF_INICIAL, 'mat', T0);
  assert.equal(restanteMs(t, T0 - 5 * MIN), duracionMs('foco', CONF_INICIAL));
});

test('agregación semanal y últimos 7 días', () => {
  let m: Minutos = {};
  m = sumarMinutos(m, '2027-03-08', 'mat', 25); // lunes
  m = sumarMinutos(m, '2027-03-08', 'mat', 25);
  m = sumarMinutos(m, '2027-03-10', 'len', 30);
  m = sumarMinutos(m, '2027-03-07', 'mat', 60); // domingo anterior: no cuenta
  m = sumarMinutos(m, '2027-03-15', 'mat', 99); // lunes siguiente: no cuenta
  const s = semana(m, '2027-03-14'); // domingo
  assert.equal(s.lunes, '2027-03-08');
  assert.equal(s.total, 80);
  assert.deepEqual(s.porAsig, [{ asig: 'mat', minutos: 50 }, { asig: 'len', minutos: 30 }]);
  assert.equal(semana({}, '2027-03-10').total, 0);
  const u = ultimos7(m, '2027-03-10');
  assert.equal(u.length, 7);
  assert.equal(u[0].fecha, '2027-03-04');
  assert.deepEqual(u.map((x) => x.minutos), [0, 0, 0, 60, 50, 0, 30]);
});
