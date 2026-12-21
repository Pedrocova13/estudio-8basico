export const G = 10; // m/s², como se usa en el colegio

export interface ResultadoPlano {
  /** Fuerza normal (N). */
  normal: number;
  /** Componente del peso a lo largo del plano (N). */
  pesoParalelo: number;
  /** Roce máximo posible (N). */
  roceMax: number;
  /** Roce que actúa (N): el que equilibra si no se mueve, o el máximo si desliza. */
  roce: number;
  /** Aceleración hacia abajo del plano (m/s²). */
  a: number;
  desliza: boolean;
}

/** Bloque sobre un plano inclinado con roce. Ángulo en grados (0–89). */
export function planoInclinado(anguloGrados: number, masa: number, mu: number): ResultadoPlano {
  const t = (anguloGrados * Math.PI) / 180;
  const normal = masa * G * Math.cos(t);
  const pesoParalelo = masa * G * Math.sin(t);
  const roceMax = mu * normal;
  const desliza = pesoParalelo > roceMax;
  return { normal, pesoParalelo, roceMax, roce: desliza ? roceMax : pesoParalelo, a: desliza ? G * (Math.sin(t) - mu * Math.cos(t)) : 0, desliza };
}

export interface ResultadoCircuito {
  rTotal: number;
  iTotal: number;
  /** Por resistencia: voltaje entre sus extremos y corriente que la atraviesa. */
  partes: { r: number; v: number; i: number }[];
}

export function circuito(modo: 'serie' | 'paralelo', volt: number, rs: number[]): ResultadoCircuito {
  const validas = rs.filter((r) => r > 0);
  if (!validas.length) return { rTotal: 0, iTotal: 0, partes: [] };
  const rTotal = modo === 'serie' ? validas.reduce((s, r) => s + r, 0) : 1 / validas.reduce((s, r) => s + 1 / r, 0);
  const iTotal = volt / rTotal;
  const partes = validas.map((r) => (modo === 'serie' ? { r, v: iTotal * r, i: iTotal } : { r, v: volt, i: volt / r }));
  return { rTotal, iTotal, partes };
}

export function proyectil(v0: number, anguloGrados: number) {
  const t = (anguloGrados * Math.PI) / 180;
  const vy = v0 * Math.sin(t);
  return { alcance: (v0 * v0 * Math.sin(2 * t)) / G, alturaMax: (vy * vy) / (2 * G), tiempo: (2 * vy) / G };
}
