import type { Datos } from '../tipos.ts';
import { racha } from './fechas.ts';
import { totalDia } from './estudio.ts';

/** Puntos de experiencia, calculados siempre desde los datos: no hay nada extra que guardar. */
export function xpTotal(d: Datos): number {
  const r = Object.values(d.respuestas).reduce((s, x) => s + x.ok * 10 + x.mal * 3, 0);
  const t = Object.keys(d.tarjetas).length * 5;
  const sim = d.simulacros.reduce((s, x) => s + 40 + x.correctas * 4, 0);
  const min = Object.keys(d.minutos).reduce((s, f) => s + totalDia(d.minutos, f), 0);
  const seg = Object.values(d.segundos).reduce((s, x) => s + x, 0) / 60;
  return Math.round(r + t + sim + (min + seg) * 2 + d.bloquesHechos.length * 15);
}

const TITULOS = ['Novato', 'Aprendiz', 'Explorador', 'Estudioso', 'Constante', 'Crack', 'Maestro', 'Sabio', 'Leyenda'];

export interface Nivel {
  nivel: number;
  titulo: string;
  /** XP dentro del nivel actual y lo que pide el siguiente. */
  xpEnNivel: number;
  xpNivel: number;
  pct: number;
}

/** Nivel n empieza en 60·(n−1)² XP: sube rápido al principio y más lento después. */
export function nivelDe(xp: number): Nivel {
  const nivel = Math.floor(Math.sqrt(xp / 60)) + 1;
  const desde = 60 * (nivel - 1) ** 2;
  const hasta = 60 * nivel ** 2;
  return {
    nivel,
    titulo: TITULOS[Math.min(nivel - 1, TITULOS.length - 1)],
    xpEnNivel: xp - desde,
    xpNivel: hasta - desde,
    pct: (xp - desde) / (hasta - desde),
  };
}

export interface Logro {
  id: string;
  titulo: string;
  detalle: string;
  /** Avance 0–1; 1 = conseguido. */
  avance: number;
  actual: number;
  meta: number;
}

const logro = (id: string, titulo: string, detalle: string, actual: number, meta: number): Logro => ({
  id,
  titulo,
  detalle,
  actual: Math.min(actual, meta),
  meta,
  avance: Math.min(1, actual / meta),
});

export function logros(d: Datos, hoy: string): Logro[] {
  const buenas = Object.values(d.respuestas).reduce((s, x) => s + x.ok, 0);
  const mejorNota = Math.max(0, ...d.simulacros.map((s) => (s.total ? s.correctas / s.total : 0)));
  const diasEstudio = d.actividad.length;
  const hechos = d.bloquesHechos.length;
  return [
    logro('primer', 'Primer paso', 'Responde tu primera pregunta.', buenas, 1),
    logro('cien', 'Cien aciertos', 'Acierta 100 preguntas.', buenas, 100),
    logro('racha3', 'Tres seguidos', 'Estudia 3 días seguidos.', racha(d.actividad, hoy), 3),
    logro('racha5', 'Semana completa', 'Estudia 5 días seguidos.', racha(d.actividad, hoy), 5),
    logro('bloques', 'Bloque a bloque', 'Completa 10 bloques del plan.', hechos, 10),
    logro('sim', 'Como en la prueba', 'Termina un simulacro.', d.simulacros.length, 1),
    logro('sim80', 'Casi perfecto', 'Saca 80 % o más en un simulacro.', Math.round(mejorNota * 100), 80),
    logro('dias20', 'Constancia', 'Estudia 20 días en total.', diasEstudio, 20),
  ];
}
