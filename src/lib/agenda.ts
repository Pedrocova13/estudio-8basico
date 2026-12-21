import type { ClaseClassroom, DatosClassroom, Datos, Evaluacion, ItemClassroom } from '../tipos.ts';
import { idPorNombre } from './asignaturas.ts';

const ES_EVALUACION = /prueba|evaluaci|control|examen|sumativa|test|quiz|disertaci/i;

export const asigDeClase = (c: ClaseClassroom) => idPorNombre(c.nombre);

/**
 * Todas las evaluaciones: calendario del colegio + tareas de Classroom que parecen evaluaciones
 * (por su título) + las que agregó el alumno. Sin duplicados (misma fecha, asignatura y título).
 */
export function evaluaciones(d: Datos, cl: DatosClassroom | null): Evaluacion[] {
  const lista: Evaluacion[] = [];
  for (const e of cl?.evaluaciones ?? []) {
    lista.push({
      id: `cal|${e.fecha}|${e.asignatura}|${e.titulo}`,
      fecha: e.fecha,
      asig: idPorNombre(e.asignatura),
      titulo: e.titulo,
      contenidos: e.contenidos,
      origen: 'calendario',
    });
  }
  for (const c of cl?.clases ?? []) {
    for (const it of c.items) {
      if (it.tipo === 'tarea' && it.fecha && ES_EVALUACION.test(it.titulo)) {
        lista.push({ id: `cl|${c.id}|${it.titulo}`, fecha: it.fecha, asig: asigDeClase(c), titulo: it.titulo, origen: 'classroom' });
      }
    }
  }
  lista.push(...d.evaluaciones);
  const vistos = new Set<string>();
  return lista
    .filter((e) => {
      const k = `${e.fecha}|${e.asig}|${e.titulo.toLowerCase()}`;
      if (vistos.has(k)) return false;
      vistos.add(k);
      return true;
    })
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
}

export interface Pendiente extends ItemClassroom {
  clase: ClaseClassroom;
  asig: string;
}

/** Tareas de Classroom con entrega desde hoy en adelante. */
export function pendientes(cl: DatosClassroom | null, hoy: string): Pendiente[] {
  return (cl?.clases ?? [])
    .flatMap((clase) =>
      clase.items
        .filter((i) => i.tipo === 'tarea' && i.fecha && i.fecha >= hoy)
        .map((i) => ({ ...i, clase, asig: asigDeClase(clase) })),
    )
    .sort((a, b) => (a.fecha ?? '').localeCompare(b.fecha ?? ''));
}
