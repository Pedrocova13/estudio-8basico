import type { Bloque } from './semana.ts';
import { aISO, esFechaISO, sumarDias } from './fechas.ts';
import { idPorNombre, nombreDe } from './asignaturas.ts';
import { escapar, plegar } from './ics.ts';
import type { EvalImportada } from './importar.ts';

const desplegar = (t: string) => t.replace(/\r?\n[ \t]/g, '');
const desescapar = (s: string) => s.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1');
const ES_EVALUACION = /prueba|evaluaci|control|examen|certamen|disertaci|test|quiz|trabajo|informe|exposici/i;

/** Lee un archivo .ics (por ejemplo, el calendario de evaluaciones del colegio) y devuelve las evaluaciones que encuentra. */
export function parsearIcs(texto: string, soloEvaluaciones = true): EvalImportada[] {
  const salida: EvalImportada[] = [];
  for (const bloque of desplegar(texto).split('BEGIN:VEVENT').slice(1)) {
    const cuerpo = bloque.split('END:VEVENT')[0];
    const campo = (n: string) => new RegExp(`^${n}[^:\\n]*:(.*)$`, 'mi').exec(cuerpo)?.[1].trim();
    const ini = campo('DTSTART');
    const resumen = campo('SUMMARY');
    if (!ini || !resumen) continue;
    const m = /^(\d{4})(\d{2})(\d{2})/.exec(ini);
    if (!m) continue;
    const fecha = `${m[1]}-${m[2]}-${m[3]}`;
    if (!esFechaISO(fecha)) continue;
    const titulo = desescapar(resumen);
    if (soloEvaluaciones && !ES_EVALUACION.test(titulo)) continue;
    const desc = campo('DESCRIPTION');
    salida.push({ fecha, asig: idPorNombre(titulo), titulo, ...(desc ? { contenidos: desescapar(desc).slice(0, 300) } : {}) });
  }
  return salida;
}

const dosd = (n: number) => String(n).padStart(2, '0');

/** .ics con los bloques de estudio de los días dados, uno detrás de otro desde `inicio` (HH:MM, hora local). */
export function icsDelPlan(dias: { fecha: string; bloques: Bloque[] }[], inicio = '17:00', ahora = new Date()): string {
  const [hh, mm] = inicio.split(':').map(Number);
  const stamp = `${aISO(ahora).replace(/-/g, '')}T${dosd(ahora.getHours())}${dosd(ahora.getMinutes())}00`;
  const l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Estudio 8//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Estudio 8° - Plan de estudio'];
  for (const d of dias) {
    let t = (Number.isFinite(hh) ? hh : 17) * 60 + (Number.isFinite(mm) ? mm : 0);
    for (const b of d.bloques) {
      const f = d.fecha.replace(/-/g, '');
      const hora = (min: number) => `${dosd(Math.floor(min / 60) % 24)}${dosd(min % 60)}00`;
      l.push('BEGIN:VEVENT', `UID:plan-${d.fecha}-${b.id}@estudio8`, `DTSTAMP:${stamp}`, `DTSTART:${f}T${hora(t)}`, `DTEND:${f}T${hora(t + b.min)}`, `SUMMARY:${escapar(`Estudiar: ${b.titulo}`)}`, `DESCRIPTION:${escapar(b.detalle)}`, 'END:VEVENT');
      t += b.min + 5;
    }
  }
  l.push('END:VCALENDAR');
  return l.map(plegar).join('\r\n') + '\r\n';
}

export interface NotaLeida {
  asig: string;
  nota: number;
  titulo: string;
}

/**
 * Lee notas pegadas desde el portal del colegio u otra tabla: cada línea con una asignatura y una o más notas (de 1,0 a 7,0).
 * Es lectura de texto pegado; no se conecta a ningún sitio.
 */
export function leerNotasPegadas(texto: string): NotaLeida[] {
  const r: NotaLeida[] = [];
  for (const linea of texto.split(/\r?\n/)) {
    const asig = idPorNombre(linea);
    if (asig === 'otra') continue;
    const notas = [...linea.matchAll(/(?<![\d,.])([1-7])[,.]([0-9])(?![\d])/g)].map((m) => Number(`${m[1]}.${m[2]}`));
    notas.forEach((nota, i) => r.push({ asig, nota, titulo: `${nombreDe(asig)} (importada ${i + 1})` }));
  }
  return r;
}

/* ---------- Transferencia entre dispositivos y PIN ---------- */

const PREFIJO = 'E8:';

function aBase64(texto: string): string {
  const bytes = new TextEncoder().encode(texto);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function deBase64(b64: string): string {
  const s = atob(b64.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(s, (c) => c.charCodeAt(0)));
}

/** Texto copiable con todos los datos (sirve para pasarlos a otro dispositivo). */
export const codificarDatos = (json: string) => PREFIJO + aBase64(json);
export function decodificarDatos(codigo: string): string | null {
  const t = codigo.trim();
  if (!t.startsWith(PREFIJO)) return null;
  try {
    return deBase64(t.slice(PREFIJO.length));
  } catch {
    return null;
  }
}

/** SHA-256 en hexadecimal. El PIN es solo un candado de cortesía para el apartado de adultos, no seguridad real. */
export async function hashPin(pin: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`estudio8|${pin}`));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const mananaIso = (hoy: string) => sumarDias(hoy, 1);
