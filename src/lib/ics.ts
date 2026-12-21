import type { Evaluacion } from '../tipos.ts';
import { sumarDias } from './fechas.ts';
import { nombreDe } from './asignaturas.ts';
import { tareasNoEval, type TareaFecha } from './avisos.ts';

export interface OpcionesIcs {
  /** Recordatorio 1 día antes en cada evento. */
  alarma?: boolean;
  /** Entregas de tareas de Classroom (se omiten las que ya son evaluaciones). */
  tareas?: TareaFecha[];
}

const CRLF = '\r\n';
const enc = new TextEncoder();

/** Escapa texto según RFC 5545 §3.3.11: \ ; , y saltos de línea. */
export const escapar = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n|\r/g, '\\n');

/** Pliega una línea a 75 octetos UTF-8 (sin partir caracteres); las continuaciones llevan un espacio. */
export function plegar(linea: string): string {
  const partes: string[] = [];
  let actual = '';
  let bytes = 0;
  let tope = 75;
  for (const ch of linea) {
    const n = enc.encode(ch).length;
    if (bytes + n > tope) {
      partes.push(actual);
      actual = ' ';
      bytes = 1;
      tope = 75;
    }
    actual += ch;
    bytes += n;
  }
  partes.push(actual);
  return partes.join(CRLF);
}

/** Hash FNV-1a de 32 bits en hex: da UIDs estables sin guardar nada. */
function hash(s: string): string {
  let h = 0x811c9dc5;
  for (const b of enc.encode(s)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
}

const sinGuiones = (iso: string) => iso.replace(/-/g, '');
const dos = (n: number) => String(n).padStart(2, '0');
const sello = (d: Date) =>
  `${d.getUTCFullYear()}${dos(d.getUTCMonth() + 1)}${dos(d.getUTCDate())}T${dos(d.getUTCHours())}${dos(d.getUTCMinutes())}${dos(d.getUTCSeconds())}Z`;

function evento(uid: string, fecha: string, resumen: string, descripcion: string | undefined, stamp: string, alarma: boolean): string[] {
  return [
    'BEGIN:VEVENT',
    `UID:${uid}@estudio-8basico`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${sinGuiones(fecha)}`,
    `DTEND;VALUE=DATE:${sinGuiones(sumarDias(fecha, 1))}`,
    `SUMMARY:${escapar(resumen)}`,
    ...(descripcion ? [`DESCRIPTION:${escapar(descripcion)}`] : []),
    ...(alarma
      ? ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapar(resumen)}`, 'TRIGGER:-P1D', 'END:VALARM']
      : []),
    'END:VEVENT',
  ];
}

/**
 * Archivo iCalendar con las evaluaciones (y, si se pide, las entregas de tareas) como eventos de día completo.
 * El UID depende de fecha + asignatura + título, así que al volver a importarlo el calendario actualiza en vez de duplicar.
 */
export function generarIcs(evs: Evaluacion[], opciones: OpcionesIcs = {}, ahora = new Date()): string {
  const stamp = sello(ahora);
  const alarma = !!opciones.alarma;
  const lineas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Estudio 8//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Estudio 8° - Evaluaciones',
  ];
  for (const e of evs) {
    lineas.push(
      ...evento(
        `eval-${e.fecha}-${e.asig}-${hash(e.titulo.toLowerCase())}`,
        e.fecha,
        `${nombreDe(e.asig)}: ${e.titulo}`,
        e.contenidos,
        stamp,
        alarma,
      ),
    );
  }
  for (const t of tareasNoEval(opciones.tareas ?? [], evs)) {
    lineas.push(
      ...evento(`tarea-${t.fecha}-${t.asig}-${hash(t.titulo.toLowerCase())}`, t.fecha, `Entrega ${nombreDe(t.asig)}: ${t.titulo}`, undefined, stamp, alarma),
    );
  }
  lineas.push('END:VCALENDAR');
  return lineas.map(plegar).join(CRLF) + CRLF;
}
