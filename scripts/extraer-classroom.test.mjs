import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { parsearLineas } = createRequire(import.meta.url)('./extraer-classroom.cjs');

// Texto real (resumido) de "Trabajo de clase" de 7°B Lenguaje, leído de Classroom el 2026-12-21.
const TEXTO = `Todos los temas
Ocultar todo
Sin tema
Ocultar tema
Tarea
assignment
Encuesta Canto a lo poeta y escritura de décimas
Fecha de entrega: 8 sept, 15:25
more_vert
Más opciones
Unidad 3: "El terror y lo extraño"
Ocultar tema
more_vert
Tarea
assignment
Entrega Booktube
Fecha de entrega: 27 nov, 20:00
more_vert
Más opciones
Material
book
Indicaciones y rúbrica video Booktube
Publicado: 20 nov
more_vert
Más opciones
Tarea semanal
Ocultar tema
more_vert
Tarea
assignment_turned_in
Tarea semanal Lectópolis: páginas 139, 140, 141 y 142
Sin fecha de entrega
more_vert
Más opciones
Tarea
assignment
Tarea semanal Lectópolis 7: páginas 144 y 145
Fecha de entrega: 1 oct
more_vert
Más opciones
Ver más
Unidad 1
Ocultar tema
Material
book
Presentación Hecho y opinión
Publicado: 30 mar
more_vert`.split('\n');

test('parsea temas, tipos y fechas del texto real de Classroom', () => {
  const items = parsearLineas(TEXTO, '2026-12-21');
  assert.deepEqual(items, [
    { tipo: 'tarea', titulo: 'Encuesta Canto a lo poeta y escritura de décimas', tema: 'Sin tema', fecha: '2026-09-08' },
    { tipo: 'tarea', titulo: 'Entrega Booktube', tema: 'Unidad 3: "El terror y lo extraño"', fecha: '2026-11-27' },
    { tipo: 'material', titulo: 'Indicaciones y rúbrica video Booktube', tema: 'Unidad 3: "El terror y lo extraño"', fecha: '2026-11-20' },
    { tipo: 'tarea', titulo: 'Tarea semanal Lectópolis: páginas 139, 140, 141 y 142', tema: 'Tarea semanal' },
    { tipo: 'tarea', titulo: 'Tarea semanal Lectópolis 7: páginas 144 y 145', tema: 'Tarea semanal', fecha: '2026-10-01' },
    { tipo: 'material', titulo: 'Presentación Hecho y opinión', tema: 'Unidad 1', fecha: '2026-03-30' },
  ]);
});

test('año de las fechas', () => {
  const l = ['T', 'Ocultar tema', 'assignment', 'Prueba', 'Fecha de entrega: 12 mar, 8:00', 'more_vert'];
  assert.equal(parsearLineas(l, '2027-03-01')[0].fecha, '2027-03-12');
  // Con año explícito (Classroom lo muestra si no es el actual) se respeta.
  const con = ['T', 'Ocultar tema', 'assignment', 'Prueba', 'Fecha de entrega: 12 mar 2027', 'more_vert'];
  assert.equal(parsearLineas(con, '2026-12-21')[0].fecha, '2027-03-12');
  // Lo ya publicado nunca queda en el futuro.
  const pub = ['T', 'Ocultar tema', 'book', 'Guía', 'Publicado: 28 dic', 'more_vert'];
  assert.equal(parsearLineas(pub, '2027-03-01')[0].fecha, '2026-12-28');
  const l2 = ['T', 'Ocultar tema', 'assignment', 'Guía', 'Fecha de entrega: mañana', 'more_vert'];
  assert.equal(parsearLineas(l2, '2027-03-01')[0].fecha, '2027-03-02');
});
