import type { ConfTemp, FaseTemp, Temporizador } from '../tipos.ts';
import { aISO, lunesDe, sumarDias } from './fechas.ts';

export const CONF_INICIAL: ConfTemp = { foco: 25, pausa: 5, pausaLarga: true };
export const RANGO = { foco: [15, 60], pausa: [3, 15] } as const;
export const PAUSA_LARGA_MIN = 15;
export const FOCOS_POR_RONDA = 4;
export const META_INICIAL = 150;

const MIN = 60_000;

const enRango = (n: unknown, [a, b]: readonly [number, number]): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= a && n <= b;

/** Devuelve una configuración válida: lo inválido vuelve al valor por defecto. */
export function validarConf(c: Partial<ConfTemp> | null | undefined): ConfTemp {
  return {
    foco: enRango(c?.foco, RANGO.foco) ? c.foco : CONF_INICIAL.foco,
    pausa: enRango(c?.pausa, RANGO.pausa) ? c.pausa : CONF_INICIAL.pausa,
    pausaLarga: typeof c?.pausaLarga === 'boolean' ? c.pausaLarga : CONF_INICIAL.pausaLarga,
  };
}

export function duracionMs(fase: FaseTemp, c: ConfTemp): number {
  return (fase === 'foco' ? c.foco : fase === 'pausa' ? c.pausa : PAUSA_LARGA_MIN) * MIN;
}

/** Foco listo para iniciar (a la espera del usuario). */
export const temporizadorListo = (conf: ConfTemp, asig: string, ciclo = 0): Temporizador => ({
  fase: 'foco',
  fin: 0,
  restante: duracionMs('foco', conf),
  ciclo,
  asig,
  conf,
});

export const iniciar = (conf: ConfTemp, asig: string, ahora: number): Temporizador =>
  reanudar(temporizadorListo(conf, asig), ahora);

/** ms que quedan en la fase, nunca más que su duración (por si el reloj retrocede). */
export function restanteMs(t: Temporizador, ahora: number): number {
  const max = duracionMs(t.fase, t.conf);
  return Math.min(max, Math.max(0, t.restante ?? t.fin - ahora));
}

/** Corre = no está en pausa ni a la espera. */
export const corre = (t: Temporizador) => t.restante === null;

export function pausar(t: Temporizador, ahora: number): Temporizador {
  return corre(t) ? { ...t, restante: restanteMs(t, ahora), fin: 0 } : t;
}

export function reanudar(t: Temporizador, ahora: number): Temporizador {
  return corre(t) ? t : { ...t, fin: ahora + (t.restante as number), restante: null };
}

export interface FocoCompletado {
  /** Día (YYYY-MM-DD) en que terminó el foco. */
  fecha: string;
  asig: string;
  minutos: number;
}

export interface Avance {
  t: Temporizador;
  focos: FocoCompletado[];
  /** Fases que terminaron, con el instante exacto, en orden. */
  terminadas: { fase: FaseTemp; fin: number }[];
}

/**
 * Pone el temporizador al día con `ahora`. Tras un foco empieza sola la pausa (corta o larga cada
 * 4 focos); cuando termina la pausa se detiene y queda un foco listo. Así, ausentarse horas
 * acredita como máximo un foco.
 */
export function avanzar(t: Temporizador, ahora: number): Avance {
  const focos: FocoCompletado[] = [];
  const terminadas: Avance['terminadas'] = [];
  let x = t;
  while (corre(x) && ahora >= x.fin) {
    terminadas.push({ fase: x.fase, fin: x.fin });
    if (x.fase === 'foco') {
      focos.push({ fecha: aISO(new Date(x.fin)), asig: x.asig, minutos: x.conf.foco });
      const ciclo = x.ciclo + 1;
      const fase: FaseTemp = x.conf.pausaLarga && ciclo % FOCOS_POR_RONDA === 0 ? 'larga' : 'pausa';
      x = { ...x, fase, ciclo, fin: x.fin + duracionMs(fase, x.conf) };
    } else {
      x = temporizadorListo(x.conf, x.asig, x.fase === 'larga' ? 0 : x.ciclo);
    }
  }
  return { t: x, focos, terminadas };
}

/* ---------- Minutos por día y asignatura ---------- */

export type Minutos = Record<string, Record<string, number>>;

export function sumarMinutos(m: Minutos, fecha: string, asig: string, min: number): Minutos {
  const dia = m[fecha] ?? {};
  return { ...m, [fecha]: { ...dia, [asig]: (dia[asig] ?? 0) + min } };
}

export const totalDia = (m: Minutos, fecha: string): number =>
  Object.values(m[fecha] ?? {}).reduce((a, b) => a + b, 0);

export interface Semana {
  lunes: string;
  total: number;
  /** Minutos por asignatura, de mayor a menor. */
  porAsig: { asig: string; minutos: number }[];
}

/** Minutos de la semana (lunes a domingo) que contiene `hoy`. */
export function semana(m: Minutos, hoy: string): Semana {
  const lunes = lunesDe(hoy);
  const por: Record<string, number> = {};
  for (let i = 0; i < 7; i++) {
    for (const [asig, min] of Object.entries(m[sumarDias(lunes, i)] ?? {})) por[asig] = (por[asig] ?? 0) + min;
  }
  const porAsig = Object.entries(por)
    .map(([asig, minutos]) => ({ asig, minutos }))
    .sort((a, b) => b.minutos - a.minutos || a.asig.localeCompare(b.asig));
  return { lunes, total: porAsig.reduce((s, x) => s + x.minutos, 0), porAsig };
}

/** Últimos 7 días terminando en `hoy`, del más antiguo al más reciente. */
export const ultimos7 = (m: Minutos, hoy: string): { fecha: string; minutos: number }[] =>
  Array.from({ length: 7 }, (_, i) => {
    const fecha = sumarDias(hoy, i - 6);
    return { fecha, minutos: totalDia(m, fecha) };
  });
