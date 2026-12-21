import { sumarDias } from './fechas.ts';

/** Días hasta el próximo repaso según la caja (1–5). */
export const INTERVALOS = [1, 2, 4, 8, 16];

export interface EstadoTarjeta {
  caja: number;
  prox: string;
}

/** Acierto sube una caja; fallo vuelve a la 1 y se repite mañana. */
export function calificar(actual: EstadoTarjeta | undefined, acierto: boolean, hoy: string): EstadoTarjeta {
  const caja = acierto ? Math.min(5, (actual?.caja ?? 0) + 1) : 1;
  return { caja, prox: sumarDias(hoy, INTERVALOS[caja - 1]) };
}

export const venceHoy = (e: EstadoTarjeta | undefined, hoy: string) => !!e && e.prox <= hoy;
