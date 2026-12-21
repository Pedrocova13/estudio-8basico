export interface Ultima {
  hash: string;
  titulo: string;
  /** ms epoch */
  t: number;
}

const CLAVE = 'e8-ultima';

export function guardarUltima(u: Ultima) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(u));
  } catch {
    /* sin espacio */
  }
}

export function leerUltima(): Ultima | null {
  try {
    const u = JSON.parse(localStorage.getItem(CLAVE) ?? 'null');
    return u && typeof u.hash === 'string' && typeof u.titulo === 'string' && typeof u.t === 'number' && u.hash.startsWith('#/') ? u : null;
  } catch {
    return null;
  }
}

/** "hace 5 min", "hace 2 h", "ayer" */
export function haceCuanto(t: number, ahora = Date.now()): string {
  const m = Math.max(0, Math.round((ahora - t) / 60_000));
  if (m < 1) return 'hace un momento';
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  const dd = Math.round(h / 24);
  return dd === 1 ? 'ayer' : `hace ${dd} días`;
}
