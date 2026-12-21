import { aISO, esFechaISO, MESES } from './fechas.ts';
import { idPorNombre, META } from './asignaturas.ts';

export interface EvalImportada {
  fecha: string;
  asig: string;
  titulo: string;
  contenidos?: string;
}

/** Busca una fecha en la línea; devuelve ISO y el texto restante, o null. */
function sacarFecha(linea: string, anio: number): { iso: string; resto: string } | null {
  const cand = (a: number, m: number, d: number) => {
    const iso = aISO(new Date(a, m - 1, d, 12));
    return esFechaISO(iso) && new Date(a, m - 1, d).getMonth() === m - 1 ? iso : null;
  };
  let m = linea.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) {
    const iso = cand(+m[1], +m[2], +m[3]);
    if (iso) return { iso, resto: linea.replace(m[0], ' ') };
  }
  m = linea.match(/\b(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?\b/);
  if (m) {
    const a = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : anio;
    const iso = cand(a, +m[2], +m[1]);
    if (iso) return { iso, resto: linea.replace(m[0], ' ') };
  }
  const meses = MESES.join('|');
  m = linea.match(new RegExp(`\\b(\\d{1,2})\\s+de\\s+(${meses})(?:\\s+de\\s+(\\d{4}))?`, 'i'));
  if (m) {
    const iso = cand(m[3] ? +m[3] : anio, MESES.indexOf(m[2].toLowerCase()) + 1, +m[1]);
    if (iso) return { iso, resto: linea.replace(m[0], ' ') };
  }
  return null;
}

/**
 * Convierte texto pegado (una evaluación por línea) en evaluaciones.
 * Acepta "12/03 Matemática: Prueba unidad 1", "2027-03-12;Lenguaje;Control;contenidos…",
 * "12 de marzo Historia - Prueba". Las líneas sin fecha se devuelven en `errores`.
 */
export function importarTexto(texto: string, anio: number): { evals: EvalImportada[]; errores: string[] } {
  const evals: EvalImportada[] = [];
  const errores: string[] = [];
  for (const cruda of texto.split(/\r?\n/)) {
    const linea = cruda.trim();
    if (!linea) continue;
    const f = sacarFecha(linea, anio);
    if (!f) {
      errores.push(linea);
      continue;
    }
    const partes = f.resto
      .split(/[;|\t]|\s[-–—]\s|:\s/)
      .map((p) => p.replace(/^[\s,.\-–—:]+|[\s,.\-–—:]+$/g, ''))
      .filter(Boolean);
    const asig = idPorNombre(partes.join(' '));
    const i = partes.findIndex((p) => idPorNombre(p) === asig && asig !== 'otra');
    const resto = partes.filter((_, j) => j !== i);
    const titulo = resto[0] ?? (asig !== 'otra' ? `Evaluación de ${META[asig].nombre}` : 'Evaluación');
    evals.push({ fecha: f.iso, asig, titulo, contenidos: resto.slice(1).join('. ') || undefined });
  }
  return { evals, errores };
}
