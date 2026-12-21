import type { Pregunta } from '../tipos.ts';

type Hab = Pregunta['habilidad'];

/** Habilidad estimada por el texto del enunciado (cuando la pregunta no trae etiqueta). */
export function habilidadDe(enunciado: string): Hab {
  const t = enunciado.toLowerCase();
  if (/por qu[eé]|cu[aá]l afirmaci[oó]n|cu[aá]l de las siguientes|compara|diferencia|se puede concluir|explica|causa|consecuencia|infiere|qu[eé] ocurre si|qu[eé] pasar[ií]a|es incorrect|no es correct/.test(t)) return 'N';
  if (/cu[aá]nto|calcula|resuelve|valor de|=|\d\s*[+\-−×·÷*/^]\s*\d|\d{2,}|[a-z]\s*=\s*\d|[²³]/.test(t)) return 'A';
  return 'R';
}

/** 1 fácil, 2 media, 3 difícil: por habilidad y por largo del enunciado. */
export function nivelDe(enunciado: string, hab: Hab): 1 | 2 | 3 {
  const base = hab === 'R' ? 1 : hab === 'A' ? 2 : 3;
  const largo = enunciado.length > 150 ? 1 : 0;
  return Math.min(3, base + largo) as 1 | 2 | 3;
}

export const NOMBRE_HABILIDAD: Record<Hab, string> = { R: 'Recordar', A: 'Aplicar', N: 'Analizar' };
export const NOMBRE_NIVEL: Record<1 | 2 | 3, string> = { 1: 'Fácil', 2: 'Media', 3: 'Difícil' };
