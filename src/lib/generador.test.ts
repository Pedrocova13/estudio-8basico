import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ASIGNATURAS, TODAS_PREGUNTAS } from '../contenido/index.ts';
import {
  afirmacion,
  agregarAlHistorial,
  calcularResultado,
  clonarPrueba,
  generarPrueba,
  hidratar,
  limitarCantidad,
  type ConfigPrueba,
  type Prueba,
  type Respuestas,
} from './generador.ts';
import { nota } from './nota.ts';

const TODAS_UNIDADES = ASIGNATURAS.flatMap((a) => a.unidades.map((u) => u.id));
const cfg = (extra: Partial<ConfigPrueba> = {}): ConfigPrueba => ({
  unidades: TODAS_UNIDADES,
  cantidad: 20,
  prioridad: 'azar',
  modo: 'examen',
  minutos: 0,
  tipo: 'alternativas',
  ...extra,
});
const gen = (extra: Partial<ConfigPrueba> = {}, semilla = 1, respuestas: Respuestas = {}) =>
  generarPrueba(cfg(extra), { semilla, respuestas, ahora: '2027-03-10T10:00:00.000Z' }) as Prueba;

test('selección: sin repetir, ids de ítem únicos', () => {
  for (const tipo of ['alternativas', 'vf', 'mixta'] as const) {
    for (let s = 1; s <= 20; s++) {
      const p = gen({ tipo, cantidad: 30 }, s);
      assert.equal(new Set(p.items.map((i) => i.p)).size, p.items.length);
      const h = hidratar(p);
      assert.equal(h.length, p.items.length);
      assert.equal(new Set(h.map((i) => i.id)).size, h.length);
    }
  }
});

test('selección: solo unidades elegidas', () => {
  const p = gen({ unidades: ['mat-1', 'len-2'], cantidad: 30 });
  const enBanco = TODAS_PREGUNTAS.filter((q) => q.unidad === 'mat-1' || q.unidad === 'len-2').length;
  assert.equal(p.items.length, enBanco);
  const ids = new Set(TODAS_PREGUNTAS.filter((q) => ['mat-1', 'len-2'].includes(q.unidad)).map((q) => q.id));
  assert.ok(p.items.every((i) => ids.has(i.p)));
  assert.equal(generarPrueba(cfg({ unidades: [] })), null);
});

test('límites de cantidad: 5–30 y máximo lo disponible', () => {
  assert.equal(limitarCantidad(1, 80), 5);
  assert.equal(limitarCantidad(99, 80), 30);
  assert.equal(limitarCantidad(12, 8), 8);
  assert.equal(limitarCantidad(10, 3), 3);
  assert.equal(limitarCantidad(NaN, 80), 5);
  assert.equal(gen({ cantidad: 2 }).items.length, 5);
  assert.equal(gen({ cantidad: 500 }).items.length, 30);
  const enQf1 = TODAS_PREGUNTAS.filter((q) => q.unidad === 'qf-1').length;
  assert.equal(gen({ unidades: ['qf-1'], cantidad: 30 }).items.length, Math.min(30, enQf1));
});

test('prioridad: mis errores primero', () => {
  const malas = TODAS_PREGUNTAS.slice(10, 17); // 7 con errores
  const resp: Respuestas = Object.fromEntries(malas.map((q) => [q.id, { ok: 0, mal: 3, ultima: '2027-03-01' }]));
  for (const q of TODAS_PREGUNTAS.slice(30, 40)) resp[q.id] = { ok: 4, mal: 0, ultima: '2027-03-01' };
  for (let s = 1; s <= 10; s++) {
    const ids = new Set(gen({ prioridad: 'errores', cantidad: 7 }, s, resp).items.map((i) => i.p));
    assert.deepEqual([...ids].sort(), malas.map((q) => q.id).sort());
  }
  // sin errores no hay sesgo: las bien contestadas quedan al final
  const ult = gen({ prioridad: 'errores', cantidad: 30 }, 3, resp).items.map((i) => i.p);
  assert.ok(!TODAS_PREGUNTAS.slice(30, 40).some((q) => ult.includes(q.id)));
});

test('prioridad: las que menos he visto primero', () => {
  const vistas = TODAS_PREGUNTAS.slice(5).map((q) => [q.id, { ok: 2, mal: 1, ultima: '2027-03-01' }] as const);
  const resp: Respuestas = Object.fromEntries(vistas);
  const sinVer = TODAS_PREGUNTAS.slice(0, 5).map((q) => q.id).sort();
  for (let s = 1; s <= 10; s++) {
    const ids = gen({ prioridad: 'menos-vistas', cantidad: 5 }, s, resp).items.map((i) => i.p).sort();
    assert.deepEqual(ids, sinVer);
  }
});

test('azar: cambia con la semilla pero no con la misma', () => {
  const a = gen({}, 7);
  assert.deepEqual(gen({}, 7), a);
  assert.notDeepEqual(gen({}, 8).items.map((i) => i.p), a.items.map((i) => i.p));
});

test('reproducibilidad: misma semilla, misma prueba hidratada', () => {
  for (const tipo of ['alternativas', 'vf', 'mixta'] as const) {
    const a = gen({ tipo }, 42);
    const b = JSON.parse(JSON.stringify(gen({ tipo }, 42))) as Prueba; // pasa por localStorage
    assert.deepEqual(hidratar(b), hidratar(a));
  }
});

test('alternativas: opciones barajadas conservan la correcta', () => {
  for (let s = 1; s <= 30; s++) {
    for (const it of hidratar(gen({ cantidad: 30 }, s))) {
      const p = TODAS_PREGUNTAS.find((q) => q.id === it.pid)!;
      assert.equal(it.opciones[it.correcta], p.opciones[p.correcta]);
      assert.deepEqual([...it.opciones].sort(), [...p.opciones].sort());
    }
  }
});

test('V/F derivado: todo el banco, verdad correcta y sin afirmaciones vacías', () => {
  for (const q of TODAS_PREGUNTAS) {
    q.opciones.forEach((op, k) => {
      const a = afirmacion(q.enunciado, op);
      assert.ok(a.trim().length > q.enunciado.trim().length - 4, `vacía ${q.id}`);
      assert.ok(a.includes(op.trim()), `sin opción ${q.id}`);
      assert.ok(!a.includes('___'), `hueco sin llenar ${q.id}`);
      assert.ok(!/undefined|null/.test(a), q.id);
      assert.notEqual(a, afirmacion(q.enunciado, q.opciones[(k + 1) % q.opciones.length]), `no distingue ${q.id}`);
    });
  }
  // Cada pregunta del banco, propuesta como verdadera y como falsa, queda con el valor de verdad correcto.
  for (const q of TODAS_PREGUNTAS) {
    q.opciones.forEach((_, v) => {
      const prueba: Prueba = {
        id: 'x', fecha: '', semilla: 0, titulo: '', config: cfg({ tipo: 'vf' }),
        items: [{ p: q.id, t: 'vf', o: [], v }],
      };
      const [it] = hidratar(prueba);
      assert.deepEqual(it.opciones, ['Verdadero', 'Falso']);
      assert.equal(it.correcta, v === q.correcta ? 0 : 1, q.id);
      assert.ok(it.texto.trim().length > 0 && it.explicacion.length > 5, q.id);
      if (v !== q.correcta) assert.ok(it.explicacion.includes(q.opciones[q.correcta]), q.id);
    });
  }
});

test('V/F derivado: frases de ejemplo', () => {
  assert.equal(afirmacion('El personaje que se opone al protagonista se llama:', 'Antagonista'), 'El personaje que se opone al protagonista se llama: Antagonista.');
  assert.equal(afirmacion('She ___ her homework.', 'has finished'), 'She has finished her homework.');
  assert.equal(afirmacion('2/3 + 1/6 =', '5/6'), '2/3 + 1/6 = 5/6');
  assert.equal(afirmacion('¿Cuánto es 2+2?', '4'), '¿Cuánto es 2+2? — respuesta propuesta: 4');
});

test('V/F: mitad verdaderas, mitad falsas', () => {
  for (let s = 1; s <= 10; s++) {
    const p = gen({ tipo: 'vf', cantidad: 20 }, s);
    const verdaderas = hidratar(p).filter((i) => i.correcta === 0).length;
    assert.equal(verdaderas, 10);
  }
  const m = gen({ tipo: 'mixta', cantidad: 30 }, 5);
  assert.ok(m.items.some((i) => i.t === 'alt') && m.items.some((i) => i.t === 'vf'));
});

test('historial: tope de 30, más reciente primero, sin ids repetidos', () => {
  let h: Prueba[] = [];
  for (let s = 1; s <= 40; s++) h = agregarAlHistorial(h, gen({}, s));
  assert.equal(h.length, 30);
  assert.equal(h[0].id, (40).toString(36));
  assert.equal(h.at(-1)?.id, (11).toString(36));
  const rep = agregarAlHistorial(h, { ...h[5], titulo: 'otra' });
  assert.equal(rep.length, 30);
  assert.equal(rep[0].titulo, 'otra');
  assert.equal(rep.filter((p) => p.id === h[5].id).length, 1);
});

test('nota y resultado', () => {
  const r = calcularResultado([true, true, true, false, false], 90, '2027-03-10');
  assert.equal(r.aciertos, 3);
  assert.equal(r.total, 5);
  assert.equal(r.nota, nota(0.6));
  assert.equal(r.nota, 4);
  assert.equal(calcularResultado(Array(10).fill(true), 1, 'x').nota, 7);
  assert.equal(calcularResultado(Array(10).fill(false), 1, 'x').nota, 1);
});

test('reintentar fallos y repetir', () => {
  const p = gen({ cantidad: 10 }, 9);
  assert.equal(clonarPrueba(p, { soloFallos: true, semilla: 1 }), null); // sin resultado aún
  const ok = p.items.map((_, i) => i % 3 !== 0);
  const rendida: Prueba = { ...p, resultado: calcularResultado(ok, 10, 'x') };
  const fallos = clonarPrueba(rendida, { soloFallos: true, semilla: 2 })!;
  assert.deepEqual(fallos.items.map((i) => i.p), p.items.filter((_, i) => !ok[i]).map((i) => i.p));
  assert.equal(fallos.resultado, undefined);
  assert.equal(fallos.config.cantidad, fallos.items.length);
  const copia = clonarPrueba(rendida, { semilla: 3 })!;
  assert.deepEqual(copia.items.map((i) => i.p), p.items.map((i) => i.p));
  assert.notEqual(copia.id, p.id);
  // las opciones barajadas siguen siendo válidas
  for (const it of hidratar(copia)) assert.ok(it.correcta >= 0 && it.correcta < it.opciones.length);
});
