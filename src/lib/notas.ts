import type { NotaReg } from '../tipos.ts';

export const NOTA_MIN = 1;
export const NOTA_MAX = 7;
export const APROBACION = 4;

const EPS = 1e-9;

/** Redondea a un decimal; 0,05 sube (3,95 -> 4,0). */
export const redondear = (n: number): number => Math.floor(n * 10 + 0.5 + EPS) / 10;

/** "5,5" -> "5,5"; 5 -> "5,0". */
export const fmt = (n: number): string => n.toFixed(1).replace('.', ',');

/** Acepta coma o punto, hasta 2 decimales. Devuelve null si no es un número válido. */
function numero(texto: string): number | null {
  const t = texto.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  return Number(t);
}

/** Nota 1,0–7,0. null si es inválida. */
export function leerNota(texto: string): number | null {
  const n = numero(texto);
  return n !== null && n >= NOTA_MIN && n <= NOTA_MAX ? n : null;
}

/** Ponderación en %: vacío = sin ponderación (undefined); 1–100; null si es inválida. */
export function leerPond(texto: string): number | undefined | null {
  if (texto.trim() === '') return undefined;
  const n = numero(texto);
  return n !== null && n > 0 && n <= 100 ? n : null;
}

type NP = Pick<NotaReg, 'nota' | 'pond'>;

/**
 * Pesos efectivos: las notas sin ponderación pesan como el promedio de las ponderadas
 * (o 1 si ninguna tiene). Los pesos no necesitan sumar 100: se normalizan.
 */
function pesos(notas: NP[]): number[] {
  const dadas = notas.filter((n) => n.pond !== undefined).map((n) => n.pond as number);
  const base = dadas.length ? dadas.reduce((a, b) => a + b, 0) / dadas.length : 1;
  return notas.map((n) => n.pond ?? base);
}

/** Promedio sin redondear (ponderado si hay ponderaciones). null si no hay notas. */
export function promedioExacto(notas: NP[]): number | null {
  if (notas.length === 0) return null;
  const w = pesos(notas);
  const total = w.reduce((a, b) => a + b, 0);
  return notas.reduce((s, n, i) => s + n.nota * w[i], 0) / total;
}

/** Promedio redondeado a un decimal. null si no hay notas. */
export function promedio(notas: NP[]): number | null {
  const p = promedioExacto(notas);
  return p === null ? null : redondear(p);
}

/** Promedio general: media de los promedios (ya redondeados) de cada asignatura con notas. */
export function promedioGeneral(notas: NotaReg[]): number | null {
  const ps = Object.values(agruparPorAsig(notas))
    .map(promedio)
    .filter((p): p is number => p !== null);
  return ps.length ? redondear(ps.reduce((a, b) => a + b, 0) / ps.length) : null;
}

export function agruparPorAsig(notas: NotaReg[]): Record<string, NotaReg[]> {
  const r: Record<string, NotaReg[]> = {};
  for (const n of notas) (r[n.asig] ??= []).push(n);
  return r;
}

export interface Necesaria {
  estado: 'posible' | 'imposible' | 'asegurado';
  /** Nota mínima (a un decimal, entre 1,0 y 7,0) para llegar al objetivo; en 'imposible' es 7,0. */
  nota: number;
  /** Promedio que se obtendría sacando 7,0. */
  maximo: number;
}

/**
 * Nota mínima en la próxima evaluación para que el promedio (redondeado) llegue a `objetivo`.
 * `pond` en %: undefined = una nota más con el mismo peso que las demás.
 */
export function notaNecesaria(notas: NP[], objetivo: number, pond?: number): Necesaria {
  const w = pesos(notas);
  const suma = w.reduce((a, b) => a + b, 0);
  const acumulado = notas.reduce((s, n, i) => s + n.nota * w[i], 0);
  const peso = pond ?? (notas.length ? suma / notas.length : 1);
  // El promedio redondea 0,05 hacia arriba: basta con llegar a objetivo - 0,05.
  const exacta = ((objetivo - 0.05) * (suma + peso) - acumulado) / peso;
  const nota = Math.ceil(exacta * 10 - EPS) / 10;
  const maximo = redondear((acumulado + NOTA_MAX * peso) / (suma + peso));
  if (nota <= NOTA_MIN) return { estado: 'asegurado', nota: NOTA_MIN, maximo };
  if (nota > NOTA_MAX) return { estado: 'imposible', nota: NOTA_MAX, maximo };
  return { estado: 'posible', nota, maximo };
}
