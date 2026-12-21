import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codificarDatos, decodificarDatos, hashPin, icsDelPlan, leerNotasPegadas, parsearIcs } from './colegio.ts';

const ICS = `BEGIN:VCALENDAR
BEGIN:VEVENT
DTSTART;VALUE=DATE:20270412
SUMMARY:Prueba Matemática\\, unidad 1
DESCRIPTION:Potencias y raíces\\nCapítulo 2
END:VEVENT
BEGIN:VEVENT
DTSTART:20270420T080000Z
SUMMARY:Reunión de apoderados
END:VEVENT
BEGIN:VEVENT
DTSTART;VALUE=DATE:20270503
SUMMARY:Control de
 Historia
END:VEVENT
END:VCALENDAR`;

test('ics: lee evaluaciones, une líneas plegadas y descarta lo que no es evaluación', () => {
  const r = parsearIcs(ICS);
  assert.deepEqual(r.map((e) => [e.fecha, e.asig]), [['2027-04-12', 'mat'], ['2027-05-03', 'his']]);
  assert.equal(r[0].titulo, 'Prueba Matemática, unidad 1');
  assert.equal(r[0].contenidos, 'Potencias y raíces\nCapítulo 2');
  assert.equal(parsearIcs(ICS, false).length, 3);
  assert.deepEqual(parsearIcs('basura'), []);
});

test('ics del plan: horas seguidas con 5 min de descanso', () => {
  const ics = icsDelPlan([{ fecha: '2027-03-10', bloques: [{ id: 'a', tipo: 'unidad', min: 30, titulo: 'Mat', detalle: 'd', href: '#/x' }, { id: 'b', tipo: 'unidad', min: 30, titulo: 'Len', detalle: 'd', href: '#/y' }] }], '17:00', new Date(2027, 2, 9, 10, 0));
  assert.match(ics, /DTSTART:20270310T170000/);
  assert.match(ics, /DTEND:20270310T173000/);
  assert.match(ics, /DTSTART:20270310T173500/);
  assert.equal((ics.match(/BEGIN:VEVENT/g) ?? []).length, 2);
});

test('notas pegadas: solo líneas con asignatura y notas 1,0–7,0', () => {
  const r = leerNotasPegadas('Matemática 6,5 5.8 7,0\nLenguaje\t4,2\nTotal 2027\nHistoria 8,5 0,5');
  assert.deepEqual(r.map((n) => [n.asig, n.nota]), [['mat', 6.5], ['mat', 5.8], ['mat', 7], ['len', 4.2]]);
});

test('transferencia: ida y vuelta con tildes y emojis; basura devuelve null', () => {
  const j = JSON.stringify({ a: 'ñandú áéíóú ✓ 😀', n: [1, 2, 3] });
  assert.equal(decodificarDatos(codificarDatos(j)), j);
  assert.equal(decodificarDatos('hola'), null);
  assert.equal(decodificarDatos('E8:***'), null);
});

test('PIN: hash estable y distinto por PIN', async () => {
  assert.match(await hashPin('1234'), /^[0-9a-f]{64}$/);
  assert.equal(await hashPin('1234'), await hashPin('1234'));
  assert.notEqual(await hashPin('1234'), await hashPin('1235'));
});
