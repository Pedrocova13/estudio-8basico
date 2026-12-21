const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
export const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

const dos = (n: number) => String(n).padStart(2, '0');

export function aISO(d: Date): string {
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

/** Fecha local a mediodía: evita saltos por cambio de hora. */
export function deISO(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d, 12);
}

export const hoyISO = () => aISO(new Date());

export function sumarDias(iso: string, n: number): string {
  const d = deISO(iso);
  d.setDate(d.getDate() + n);
  return aISO(d);
}

export function diasEntre(desde: string, hasta: string): number {
  return Math.round((deISO(hasta).getTime() - deISO(desde).getTime()) / 86_400_000);
}

export function esFechaISO(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  return aISO(deISO(s)) === s;
}

/** "mié 12 mar" */
export function fechaCorta(iso: string): string {
  const d = deISO(iso);
  return `${DIAS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`;
}

/** "en 3 días", "mañana", "hoy", "hace 2 días" */
export function relativo(iso: string, hoy = hoyISO()): string {
  const n = diasEntre(hoy, iso);
  if (n === 0) return 'hoy';
  if (n === 1) return 'mañana';
  if (n === -1) return 'ayer';
  return n > 0 ? `en ${n} días` : `hace ${-n} días`;
}

/** Lunes de la semana de la fecha. */
export function lunesDe(iso: string): string {
  const d = deISO(iso);
  return sumarDias(iso, -((d.getDay() + 6) % 7));
}

/** Racha: días consecutivos con actividad, contando hasta hoy o ayer. */
export function racha(actividad: string[], hoy = hoyISO()): number {
  const set = new Set(actividad);
  let dia = set.has(hoy) ? hoy : sumarDias(hoy, -1);
  let n = 0;
  while (set.has(dia)) {
    n++;
    dia = sumarDias(dia, -1);
  }
  return n;
}
