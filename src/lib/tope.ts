import type { Datos } from '../tipos.ts';
import { totalDia } from './estudio.ts';
import { sumarDias } from './fechas.ts';
import { TOPE_DIA } from './semana.ts';

export { TOPE_DIA };

/** Pantallas donde se estudia: el reloj corre aquí y se bloquean al llegar al tope. */
export const RUTAS_ESTUDIO = new Set(['quiz', 'tarjetas', 'estudiar', 'generador', 'huecos', 'herramientas']);

/** Minutos estudiados el día: focos completados + tiempo con la app abierta en pantallas de estudio. */
export const minutosDia = (d: Pick<Datos, 'minutos' | 'segundos'>, fecha: string): number =>
  totalDia(d.minutos, fecha) + (d.segundos[fecha] ?? 0) / 60;

export const restanteDia = (d: Pick<Datos, 'minutos' | 'segundos'>, fecha: string): number =>
  Math.max(0, TOPE_DIA - minutosDia(d, fecha));

export const topeAlcanzado = (d: Pick<Datos, 'minutos' | 'segundos'>, fecha: string): boolean =>
  minutosDia(d, fecha) >= TOPE_DIA;

/** Un foco del temporizador corriendo ya cuenta el tiempo: no se suma el de la pantalla. */
export const focoCorriendo = (d: Pick<Datos, 'temporizador'>): boolean =>
  !!d.temporizador && d.temporizador.fase === 'foco' && d.temporizador.restante === null;

export function sumarSegundos(seg: Datos['segundos'], fecha: string, s: number): Datos['segundos'] {
  const corte = sumarDias(fecha, -60);
  const vigente = Object.fromEntries(Object.entries(seg).filter(([f]) => f >= corte));
  return { ...vigente, [fecha]: (vigente[fecha] ?? 0) + s };
}

/** "1 h 05 min", "45 min", "2 h 30 min" */
export function hhmm(min: number): string {
  const m = Math.round(min);
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${r} min`;
  return r === 0 ? `${h} h` : `${h} h ${String(r).padStart(2, '0')} min`;
}
