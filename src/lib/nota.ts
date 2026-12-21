/** Nota chilena 1,0–7,0 con 60 % de exigencia para el 4,0. `p` va de 0 a 1. */
export function nota(p: number): number {
  const x = Math.min(1, Math.max(0, p));
  const n = x >= 0.6 ? 4 + (3 * (x - 0.6)) / 0.4 : 1 + (3 * x) / 0.6;
  return Math.round(n * 10) / 10;
}

export function mezclar<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
