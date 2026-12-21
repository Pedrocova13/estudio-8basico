/** Ejercicios de «completar el hueco» hechos con heurística local (sin IA ni servidor): se tapa un término clave de una frase. */
export interface Hueco {
  /** Frase con el término tapado ("_____"). */
  frase: string;
  respuesta: string;
}

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const PALABRAS_VACIAS = new Set(['porque', 'cuando', 'donde', 'entre', 'sobre', 'tambien', 'ademas', 'segun', 'puede', 'pueden', 'cada', 'desde', 'hasta', 'siempre', 'ejemplo', 'tiene', 'tienen', 'hacia', 'aunque']);

/** Elige qué tapar: un número, una sigla/nombre propio (no al inicio) o la palabra más larga. */
function elegirTermino(frase: string): string | null {
  const palabras = frase.match(/[\p{L}\p{N}][\p{L}\p{N}.,/-]*/gu) ?? [];
  const limpio = (w: string) => w.replace(/[.,]+$/, '');
  const num = palabras.map(limpio).find((w) => /^\d+([.,]\d+)?$/.test(w));
  if (num) return num;
  const propio = palabras.slice(1).map(limpio).find((w) => /^\p{Lu}[\p{L}]{3,}$/u.test(w));
  if (propio) return propio;
  const largas = palabras.map(limpio).filter((w) => /^\p{L}{7,}$/u.test(w) && !PALABRAS_VACIAS.has(sinTildes(w)));
  largas.sort((a, b) => b.length - a.length);
  return largas[0] ?? null;
}

/** Hasta `max` huecos de un texto (resumen o apuntes). Frases de 40 a 220 caracteres. */
export function crearHuecos(texto: string, max = 8): Hueco[] {
  const frases = texto
    .split(/(?<=[.!?])\s+|\n+/)
    .map((f) => f.replace(/^[•\-*\s]+/, '').trim())
    .filter((f) => f.length >= 40 && f.length <= 220);
  const salida: Hueco[] = [];
  for (const f of frases) {
    const t = elegirTermino(f);
    if (!t) continue;
    const i = f.indexOf(t);
    if (i < 0) continue;
    salida.push({ frase: `${f.slice(0, i)}_____${f.slice(i + t.length)}`, respuesta: t.replace(/[.,]+$/, '') });
    if (salida.length >= max) break;
  }
  return salida;
}

function distancia(a: string, b: string): number {
  const m = a.length, n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

/** Compara sin tildes ni mayúsculas; en palabras de 6 letras o más tolera una falta de ortografía. */
export function respuestaCorrecta(dada: string, esperada: string): boolean {
  const a = sinTildes(dada).replace(/\s+/g, ' ');
  const b = sinTildes(esperada).replace(/\s+/g, ' ');
  if (!a) return false;
  if (a === b) return true;
  return b.length >= 6 && distancia(a, b) <= 1;
}
