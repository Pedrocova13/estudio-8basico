import type { Asignatura, Datos } from '../tipos.ts';
import { agruparPorAsig, promedio } from './notas.ts';

/** Cuánto bonus recibe una asignatura según su promedio (nota 1–7). Sin notas: 0. */
export function bonusAsignatura(prom: number | null): number {
  if (prom === null) return 0;
  if (prom < 4.5) return 3;
  if (prom < 5.5) return 2;
  if (prom < 6) return 1;
  return 0;
}

/**
 * Prioridad de repaso por unidad: errores reales (preguntas con más fallos que aciertos)
 * más un bonus si la asignatura tiene promedio bajo. Mayor = repasar antes.
 */
export function prioridadUnidades(d: Pick<Datos, 'respuestas' | 'notas'>, asigs: Asignatura[]): (unidadId: string) => number {
  const proms = agruparPorAsig(d.notas);
  const mapa = new Map<string, number>();
  for (const a of asigs) {
    const bonus = bonusAsignatura(promedio(proms[a.id] ?? []));
    for (const u of a.unidades) {
      let errores = 0;
      for (const p of u.preguntas) {
        const r = d.respuestas[p.id];
        if (r && r.mal > r.ok) errores += Math.min(3, r.mal - r.ok);
      }
      // El bonus por promedio solo cuenta si la unidad ya tiene algún fallo o si no hay datos de errores.
      mapa.set(u.id, errores + (errores > 0 ? bonus : bonus > 1 ? 1 : 0));
    }
  }
  return (id) => mapa.get(id) ?? 0;
}
