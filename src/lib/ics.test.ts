import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Evaluacion } from '../tipos.ts';
import { escapar, generarIcs, plegar } from './ics.ts';

const AHORA = new Date(Date.UTC(2027, 2, 10, 14, 5, 9));
const ev = (o: Partial<Evaluacion> = {}): Evaluacion => ({
  id: 'x', fecha: '2027-03-25', asig: 'mat', titulo: 'Prueba unidad 1', origen: 'manual', ...o,
});
const octetos = (s: string) => new TextEncoder().encode(s).length;

test('formato exacto de un evento de día completo', () => {
  const ics = generarIcs([ev({ contenidos: 'Enteros y potencias' })], {}, AHORA);
  const lineas = ics.split('\r\n');
  assert.equal(lineas.at(-1), ''); // termina en CRLF
  assert.ok(!ics.replace(/\r\n/g, '').includes('\n'), 'solo CRLF');
  assert.deepEqual(lineas.slice(0, 6), ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Estudio 8//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Estudio 8° - Evaluaciones']);
  const i = lineas.indexOf('BEGIN:VEVENT');
  assert.match(lineas[i + 1], /^UID:eval-2027-03-25-mat-[0-9a-f]{8}@estudio-8basico$/);
  assert.deepEqual(lineas.slice(i + 2, i + 9), [
    'DTSTAMP:20270310T140509Z',
    'DTSTART;VALUE=DATE:20270325',
    'DTEND;VALUE=DATE:20270326',
    'SUMMARY:Matemática: Prueba unidad 1',
    'DESCRIPTION:Enteros y potencias',
    'END:VEVENT',
    'END:VCALENDAR',
  ]);
  assert.ok(!ics.includes('VALARM'));
});

test('DTEND cruza fin de mes y de año', () => {
  assert.match(generarIcs([ev({ fecha: '2027-12-31' })], {}, AHORA), /DTEND;VALUE=DATE:20280101/);
  assert.match(generarIcs([ev({ fecha: '2027-03-31' })], {}, AHORA), /DTEND;VALUE=DATE:20270401/);
});

test('alarma 1 día antes opcional', () => {
  const ics = generarIcs([ev()], { alarma: true }, AHORA);
  assert.match(ics, /BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Matemática: Prueba unidad 1\r\nTRIGGER:-P1D\r\nEND:VALARM\r\nEND:VEVENT/);
});

test('escapes de , ; \\ y saltos de línea', () => {
  assert.equal(escapar('a,b;c\\d\ne\r\nf'), 'a\\,b\\;c\\\\d\\ne\\nf');
  const ics = generarIcs([ev({ titulo: 'Prueba, unidad; 1', contenidos: 'Línea 1\nLínea 2' })], {}, AHORA);
  assert.match(ics, /SUMMARY:Matemática: Prueba\\, unidad\\; 1\r\n/);
  assert.match(ics, /DESCRIPTION:Línea 1\\nLínea 2\r\n/);
});

test('plegado a 75 octetos con UTF-8, sin partir caracteres y reversible', () => {
  const largo = 'DESCRIPTION:' + 'Educación física, año ñandú áéíóú '.repeat(8);
  const p = plegar(largo);
  const partes = p.split('\r\n');
  assert.ok(partes.length > 1);
  for (const [i, x] of partes.entries()) {
    assert.ok(octetos(x) <= 75, `línea ${i} con ${octetos(x)} octetos`);
    if (i > 0) assert.ok(x.startsWith(' '));
    assert.ok(!x.includes('\uFFFD'));
  }
  assert.equal(partes.map((x, i) => (i ? x.slice(1) : x)).join(''), largo); // desplegar devuelve el original
  assert.equal(plegar('corta'), 'corta');
  assert.equal(plegar('a'.repeat(75)), 'a'.repeat(75));
  assert.equal(plegar('a'.repeat(76)).split('\r\n').length, 2);
  // una ñ (2 octetos) en el límite pasa entera a la línea siguiente
  const borde = plegar('a'.repeat(74) + 'ñ').split('\r\n');
  assert.deepEqual(borde, ['a'.repeat(74), ' ñ']);
});

test('todas las líneas del archivo respetan 75 octetos', () => {
  const ics = generarIcs([ev({ titulo: 'Evaluación sumativa de comprensión lectora y producción de textos argumentativos', contenidos: 'ñ'.repeat(120) })], { alarma: true }, AHORA);
  for (const l of ics.split('\r\n')) assert.ok(octetos(l) <= 75, l);
});

test('UID estable entre exportaciones y distinto entre evaluaciones', () => {
  const uids = (ics: string) => ics.split('\r\n').filter((l) => l.startsWith('UID:'));
  const a = generarIcs([ev(), ev({ titulo: 'Control 2' })], {}, AHORA);
  const b = generarIcs([ev({ id: 'otro-id' }), ev({ titulo: 'Control 2' })], { alarma: true }, new Date(AHORA.getTime() + 86_400_000));
  assert.deepEqual(uids(a), uids(b));
  assert.equal(new Set(uids(a)).size, 2);
  assert.equal(uids(generarIcs([ev({ titulo: 'PRUEBA UNIDAD 1' })], {}, AHORA))[0], uids(a)[0]); // mayúsculas no cambian el UID
});

test('tareas de Classroom: se incluyen y se omiten las que ya son evaluación', () => {
  const tareas = [
    { titulo: 'Guía 3', fecha: '2027-03-20', asig: 'len' },
    { titulo: 'Prueba unidad 1', fecha: '2027-03-25', asig: 'mat' },
  ];
  const ics = generarIcs([ev()], { tareas }, AHORA);
  assert.equal(ics.split('BEGIN:VEVENT').length - 1, 2);
  assert.match(ics, /SUMMARY:Entrega Lenguaje: Guía 3\r\n/);
  assert.match(ics, /UID:tarea-2027-03-20-len-[0-9a-f]{8}@estudio-8basico/);
  assert.equal(generarIcs([ev()], {}, AHORA).split('BEGIN:VEVENT').length - 1, 1);
});
