import type { Evaluacion } from '../tipos.ts';
import { deISO, diasEntre, sumarDias } from './fechas.ts';
import { nombreDe } from './asignaturas.ts';

/** Tarea con entrega, en la forma mínima que necesitan los avisos y el .ics. */
export interface TareaFecha {
  titulo: string;
  /** YYYY-MM-DD */
  fecha: string;
  asig: string;
}

export interface Aviso {
  evaluacion: Evaluacion;
  /** Días que faltan: 0 = hoy. */
  dias: number;
  texto: string;
}

/** "es hoy", "falta 1 día", "faltan 3 días"; null si ya pasó. */
export function faltan(fecha: string, hoy: string): string | null {
  const n = diasEntre(hoy, fecha);
  if (n < 0) return null;
  if (n === 0) return 'es hoy';
  return n === 1 ? 'falta 1 día' : `faltan ${n} días`;
}

/** Evaluaciones de hoy o de los próximos `ventana` días, de la más cercana a la más lejana. */
export function avisosEvaluacion(evs: Evaluacion[], hoy: string, ventana = 2): Aviso[] {
  return evs
    .map((e) => ({ e, dias: diasEntre(hoy, e.fecha) }))
    .filter(({ dias }) => dias >= 0 && dias <= ventana)
    .sort((a, b) => a.dias - b.dias || a.e.fecha.localeCompare(b.e.fecha))
    .map(({ e, dias }) => {
      const que = `${e.titulo} (${nombreDe(e.asig)})`;
      const texto =
        dias === 0
          ? `Hoy: ${que}. Respira, repasa lo esencial y confía en lo que estudiaste.`
          : dias === 1
            ? `Mañana: ${que}. Última oportunidad: haz un simulacro.`
            : `En ${dias} días: ${que}. Haz un simulacro y repasa lo que falles.`;
      return { evaluacion: e, dias, texto };
    });
}

const clave = (x: { fecha: string; asig: string; titulo: string }) => `${x.fecha}|${x.asig}|${x.titulo.toLowerCase()}`;

/** Quita las tareas que ya cuentan como evaluación (Classroom las entrega con el mismo título). */
export function tareasNoEval<T extends TareaFecha>(tareas: T[], evs: Evaluacion[]): T[] {
  const claves = new Set(evs.map(clave));
  return tareas.filter((t) => !claves.has(clave(t)));
}

/** "Esta semana: 2 pruebas, 3 tareas": de hoy al domingo. */
export function resumenSemana(evs: Evaluacion[], tareas: TareaFecha[], hoy: string) {
  const domingo = sumarDias(hoy, (7 - deISO(hoy).getDay()) % 7);
  const dentro = (f: string) => f >= hoy && f <= domingo;
  const pruebas = evs.filter((e) => dentro(e.fecha)).length;
  const nTareas = tareasNoEval(tareas, evs).filter((t) => dentro(t.fecha)).length;
  const partes = [
    pruebas > 0 && `${pruebas} ${pruebas === 1 ? 'prueba' : 'pruebas'}`,
    nTareas > 0 && `${nTareas} ${nTareas === 1 ? 'tarea' : 'tareas'}`,
  ].filter(Boolean);
  return {
    pruebas,
    tareas: nTareas,
    texto: partes.length ? `Esta semana: ${partes.join(', ')}` : 'Esta semana: sin pruebas ni tareas con entrega',
  };
}

/** Días desde la última sincronización de Classroom (null si nunca). */
export function diasDesdeSync(actualizado: string | null, hoy: string): number | null {
  return actualizado ? diasEntre(actualizado.slice(0, 10), hoy) : null;
}

export const syncAntigua = (actualizado: string | null, hoy: string) => {
  const n = diasDesdeSync(actualizado, hoy);
  return n !== null && n > 3;
};
