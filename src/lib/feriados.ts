import type { Pausa } from './semana.ts';

/**
 * Feriados de fecha fija en Chile. Los que cambian de año en año (Semana Santa, 29 de junio,
 * 12 de octubre, 31 de octubre, Pueblos Indígenas…) NO están: agrégalos tú como pausa.
 */
const FIJOS: [string, string][] = [
  ['01-01', 'Año Nuevo'],
  ['05-01', 'Día del Trabajo'],
  ['05-21', 'Glorias Navales'],
  ['07-16', 'Virgen del Carmen'],
  ['08-15', 'Asunción de la Virgen'],
  ['09-18', 'Independencia'],
  ['09-19', 'Glorias del Ejército'],
  ['11-01', 'Todos los Santos'],
  ['12-08', 'Inmaculada Concepción'],
  ['12-25', 'Navidad'],
];

export function feriadosFijos(anio: number): Pausa[] {
  return FIJOS.map(([md, nombre]) => ({ desde: `${anio}-${md}`, hasta: `${anio}-${md}`, nombre }));
}

/** Agrega pausas sin repetir las que ya existen (misma fecha y nombre). */
export function sumarPausas(actuales: Pausa[], nuevas: Pausa[]): Pausa[] {
  const clave = (p: Pausa) => `${p.desde}|${p.hasta}|${p.nombre}`;
  const ya = new Set(actuales.map(clave));
  return [...actuales, ...nuevas.filter((p) => !ya.has(clave(p)))].sort((a, b) => a.desde.localeCompare(b.desde)).slice(0, 60);
}
