import type { Datos, Pregunta } from '../tipos.ts';
import { sumarDias } from './fechas.ts';

/** Preguntas propias del alumno convertidas al formato común. */
export function propiasComoPreguntas(d: Pick<Datos, 'preguntasPropias'>): Pregunta[] {
  return d.preguntasPropias.map((p) => ({
    id: `pp-${p.id}`,
    asig: p.asig,
    unidad: 'propias',
    enunciado: p.enunciado,
    opciones: p.opciones,
    correcta: p.correcta,
    explicacion: p.explicacion || 'Pregunta creada por ti.',
    nivel: 2,
    habilidad: 'R',
  }));
}

/** Banco completo sin las preguntas reportadas como erróneas, más las propias. */
export function bancoVigente(todas: Pregunta[], d: Pick<Datos, 'reportes' | 'preguntasPropias'>): Pregunta[] {
  const malas = new Set(d.reportes.map((r) => r.id));
  return [...todas.filter((p) => !malas.has(p.id)), ...propiasComoPreguntas(d)];
}

/** Preguntas cuyo repaso espaciado vence hoy o antes. */
export const preguntasPorRepasar = (banco: Pregunta[], srs: Datos['srsPreg'], hoy: string) =>
  banco.filter((p) => srs[p.id] && srs[p.id].prox <= hoy);

/** Hash simple y estable de una cadena (para elegir lo mismo todo el día). */
function semilla(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Desafío del día: las mismas `n` preguntas durante todo el día; una de cada nivel si se puede. */
export function desafioDelDia(banco: Pregunta[], hoy: string, n = 3): Pregunta[] {
  const pool = banco.filter((p) => p.unidad !== 'propias');
  const elegidas: Pregunta[] = [];
  for (let k = 0; k < n; k++) {
    const nivel = ((k % 3) + 1) as 1 | 2 | 3;
    const de = pool.filter((p) => p.nivel === nivel && !elegidas.includes(p));
    const lista = de.length ? de : pool.filter((p) => !elegidas.includes(p));
    if (!lista.length) break;
    elegidas.push(lista[semilla(`${hoy}|${k}`) % lista.length]);
  }
  return elegidas;
}

export interface FilaAnalisis {
  clave: string;
  total: number;
  buenas: number;
}

/** Agrupa aciertos por una clave (unidad, habilidad…). Ordena de peor a mejor. */
export function analizar(preguntas: Pregunta[], aciertos: boolean[], clave: (p: Pregunta) => string): FilaAnalisis[] {
  const m = new Map<string, FilaAnalisis>();
  preguntas.forEach((p, i) => {
    const k = clave(p);
    const f = m.get(k) ?? { clave: k, total: 0, buenas: 0 };
    f.total++;
    if (aciertos[i]) f.buenas++;
    m.set(k, f);
  });
  return [...m.values()].sort((a, b) => a.buenas / a.total - b.buenas / b.total);
}

/** Estimación de nota (60 % de exigencia) con las respuestas registradas de una asignatura; null si hay pocas. */
export function tasaDeAciertos(banco: Pregunta[], respuestas: Datos['respuestas'], asig: string): { tasa: number; n: number } | null {
  let ok = 0, mal = 0;
  for (const p of banco) {
    if (p.asig !== asig) continue;
    const r = respuestas[p.id];
    if (!r) continue;
    ok += r.ok;
    mal += r.mal;
  }
  const n = ok + mal;
  return n >= 10 ? { tasa: ok / n, n } : null;
}

export const mananaDe = sumarDias;
