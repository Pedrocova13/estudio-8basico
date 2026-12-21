import type { Pregunta } from '../tipos.ts';
import { ASIGNATURAS, TODAS_PREGUNTAS } from '../contenido/index.ts';
import { nota } from './nota.ts';

/* ---------- Tipos ---------- */

export type Prioridad = 'azar' | 'errores' | 'menos-vistas';
export type ModoPrueba = 'examen' | 'practica';
export type TipoItem = 'alternativas' | 'vf' | 'mixta';

export interface ConfigPrueba {
  /** Ids de unidades incluidas (ej. "mat-1"). */
  unidades: string[];
  cantidad: number;
  prioridad: Prioridad;
  modo: ModoPrueba;
  /** 0 = sin cronómetro. */
  minutos: number;
  tipo: TipoItem;
}

/** Referencia compacta a un ítem: con el banco y esto se reconstruye idéntico. */
export interface ItemRef {
  /** id de la pregunta del banco */
  p: string;
  t: 'alt' | 'vf';
  /** alt: orden en que se muestran las opciones (índices originales) */
  o: number[];
  /** vf: índice de la opción que se propone como afirmación */
  v?: number;
}

export interface ItemPrueba {
  /** Estable: id de la pregunta + tipo. */
  id: string;
  pid: string;
  asig: string;
  unidad: string;
  tipo: 'alt' | 'vf';
  texto: string;
  /** Opciones tal como se muestran (ya barajadas). */
  opciones: string[];
  correcta: number;
  explicacion: string;
}

export interface Resultado {
  fecha: string;
  aciertos: number;
  total: number;
  nota: number;
  seg: number;
  /** Alineado con items; lo no respondido cuenta como falso. */
  ok: boolean[];
}

export interface Prueba {
  id: string;
  fecha: string;
  semilla: number;
  titulo: string;
  config: ConfigPrueba;
  items: ItemRef[];
  resultado?: Resultado;
}

export const MIN_PREGUNTAS = 5;
export const MAX_PREGUNTAS = 30;
export const TOPE_HISTORIAL = 30;
export const OPCIONES_VF = ['Verdadero', 'Falso'];

export type Respuestas = Record<string, { ok: number; mal: number; ultima: string }>;

/* ---------- Azar con semilla ---------- */

/** mulberry32: mismo número => misma secuencia. */
export function crearAzar(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const nuevaSemilla = () => Math.floor(Math.random() * 4294967296) >>> 0;

function barajar<T>(a: T[], azar: () => number): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/* ---------- Verdadero / falso derivado ---------- */

const termina = (s: string) => /[.!?]$/.test(s);

/**
 * Convierte "enunciado + opción" en una afirmación.
 * - "… ___ …" (inglés): la opción rellena el espacio.
 * - "…es:" o "… =": la opción continúa la frase.
 * - Cualquier otro (p. ej. "¿…?"): "enunciado — respuesta propuesta: X".
 */
export function afirmacion(enunciado: string, opcion: string): string {
  const e = enunciado.trim();
  const o = opcion.trim();
  if ((e.match(/___/g) ?? []).length === 1) return e.replace('___', o);
  if (e.endsWith('=')) return `${e} ${o}`;
  if (e.endsWith(':')) return `${e} ${o}${termina(o) ? '' : '.'}`;
  return `${e} — respuesta propuesta: ${o}`;
}

const afirmable = (p: Pregunta) => p.enunciado.trim().length > 0 && p.opciones.length >= 2;

/* ---------- Selección ---------- */

export function limitarCantidad(cantidad: number, disponibles: number): number {
  const c = Math.min(MAX_PREGUNTAS, Math.max(MIN_PREGUNTAS, Math.round(Number.isFinite(cantidad) ? cantidad : MIN_PREGUNTAS)));
  return Math.min(c, disponibles);
}

export function preguntasDe(config: Pick<ConfigPrueba, 'unidades' | 'tipo'>, banco: Pregunta[] = TODAS_PREGUNTAS): Pregunta[] {
  const u = new Set(config.unidades);
  return banco.filter((p) => u.has(p.unidad) && (config.tipo === 'alternativas' || afirmable(p)));
}

/** Ordena según prioridad; los empates se resuelven al azar (la lista ya viene barajada). */
export function ordenarPorPrioridad(ps: Pregunta[], prioridad: Prioridad, respuestas: Respuestas, azar: () => number): Pregunta[] {
  const b = barajar(ps, azar);
  const r = (p: Pregunta) => respuestas[p.id] ?? { ok: 0, mal: 0 };
  if (prioridad === 'errores') return b.sort((x, y) => r(y).mal - r(y).ok - (r(x).mal - r(x).ok));
  if (prioridad === 'menos-vistas') return b.sort((x, y) => r(x).ok + r(x).mal - (r(y).ok + r(y).mal));
  return b;
}

export interface OpcionesGenerar {
  semilla?: number;
  /** Fecha ISO de creación. */
  ahora?: string;
  respuestas?: Respuestas;
  banco?: Pregunta[];
}

export function tituloDe(unidades: string[]): string {
  const nombres = ASIGNATURAS.filter((a) => a.unidades.some((u) => unidades.includes(u.id))).map((a) => a.nombre);
  if (nombres.length === 0) return 'Prueba';
  return nombres.length <= 2 ? `Prueba de ${nombres.join(' y ')}` : `Prueba mixta (${nombres.length} asignaturas)`;
}

/** Elige preguntas sin repetir según la configuración. Devuelve null si no hay con qué armar una prueba. */
export function generarPrueba(config: ConfigPrueba, op: OpcionesGenerar = {}): Prueba | null {
  const semilla = op.semilla ?? nuevaSemilla();
  const azar = crearAzar(semilla);
  const banco = op.banco ?? TODAS_PREGUNTAS;
  const pool = preguntasDe(config, banco);
  if (pool.length === 0) return null;
  const n = limitarCantidad(config.cantidad, pool.length);
  const elegidas = barajar(ordenarPorPrioridad(pool, config.prioridad, op.respuestas ?? {}, azar).slice(0, n), azar);

  const tipos: ('alt' | 'vf')[] = elegidas.map(() =>
    config.tipo === 'alternativas' ? 'alt' : config.tipo === 'vf' ? 'vf' : azar() < 0.5 ? 'alt' : 'vf',
  );
  // Verdaderas y falsas parejas (±1), en orden al azar.
  const nVf = tipos.filter((t) => t === 'vf').length;
  const verdades = barajar(Array.from({ length: nVf }, (_, i) => i % 2 === 0), azar);

  const items = elegidas.map((p, i): ItemRef => {
    if (tipos[i] === 'alt') return { p: p.id, t: 'alt', o: barajar(p.opciones.map((_, k) => k), azar) };
    const verdad = verdades.pop() as boolean;
    const falsas = p.opciones.map((_, k) => k).filter((k) => k !== p.correcta);
    return { p: p.id, t: 'vf', o: [], v: verdad ? p.correcta : falsas[Math.floor(azar() * falsas.length)] };
  });

  return {
    id: semilla.toString(36),
    fecha: op.ahora ?? new Date().toISOString(),
    semilla,
    titulo: tituloDe(config.unidades),
    config: { ...config, cantidad: n },
    items,
  };
}

/* ---------- Reconstrucción ---------- */

/** Arma los ítems visibles a partir de las referencias. Ignora preguntas que ya no existan. */
export function hidratar(prueba: Prueba, banco: Pregunta[] = TODAS_PREGUNTAS): ItemPrueba[] {
  const porId = new Map(banco.map((p) => [p.id, p]));
  const out: ItemPrueba[] = [];
  for (const ref of prueba.items) {
    const p = porId.get(ref.p);
    if (!p) continue;
    const base = { id: `${p.id}:${ref.t}`, pid: p.id, asig: p.asig, unidad: p.unidad, tipo: ref.t };
    if (ref.t === 'alt') {
      const orden = ref.o.length === p.opciones.length ? ref.o : p.opciones.map((_, k) => k);
      out.push({ ...base, texto: p.enunciado, opciones: orden.map((k) => p.opciones[k]), correcta: orden.indexOf(p.correcta), explicacion: p.explicacion });
    } else {
      const v = ref.v ?? p.correcta;
      const verdad = v === p.correcta;
      out.push({
        ...base,
        texto: afirmacion(p.enunciado, p.opciones[v]),
        opciones: OPCIONES_VF,
        correcta: verdad ? 0 : 1,
        explicacion: verdad ? `Verdadero. ${p.explicacion}` : `Falso. Lo correcto: ${p.opciones[p.correcta]}. ${p.explicacion}`,
      });
    }
  }
  return out;
}

export function calcularResultado(ok: boolean[], seg: number, fecha: string): Resultado {
  const aciertos = ok.filter(Boolean).length;
  return { fecha, aciertos, total: ok.length, nota: ok.length ? nota(aciertos / ok.length) : 1, seg, ok };
}

/** Copia de una prueba (entera o solo lo fallado) con opciones barajadas de nuevo. Null si no hay nada que repetir. */
export function clonarPrueba(origen: Prueba, opciones: { soloFallos?: boolean; semilla?: number; ahora?: string; banco?: Pregunta[] } = {}): Prueba | null {
  const semilla = opciones.semilla ?? nuevaSemilla();
  const azar = crearAzar(semilla);
  const banco = opciones.banco ?? TODAS_PREGUNTAS;
  const porId = new Map(banco.map((p) => [p.id, p]));
  const refs = origen.items.filter((r, i) => porId.has(r.p) && (!opciones.soloFallos || (origen.resultado && !origen.resultado.ok[i])));
  if (refs.length === 0) return null;
  const items = refs.map((r) => (r.t === 'alt' ? { ...r, o: barajar(r.o, azar) } : r));
  return {
    id: semilla.toString(36),
    fecha: opciones.ahora ?? new Date().toISOString(),
    semilla,
    titulo: origen.titulo,
    config: { ...origen.config, cantidad: items.length },
    items,
  };
}

/* ---------- Historial (localStorage propio) ---------- */

const CLAVE = (typeof localStorage !== 'undefined' && localStorage.getItem('e8-perfil') ? `e8-pruebas-${localStorage.getItem('e8-perfil')}` : 'e8-pruebas');

/** Más reciente primero, sin ids repetidos y con tope. */
export function agregarAlHistorial(h: Prueba[], p: Prueba, tope = TOPE_HISTORIAL): Prueba[] {
  return [p, ...h.filter((x) => x.id !== p.id)].slice(0, tope);
}

const esPrueba = (x: unknown): x is Prueba => {
  const p = x as Prueba | null;
  return !!p && typeof p.id === 'string' && Array.isArray(p.items) && !!p.config && Array.isArray(p.config.unidades);
};

let historial: Prueba[] | null = null;
const oyentes = new Set<() => void>();
let actual: Prueba | null = null;

/** Siempre devuelve la misma referencia hasta que cambie (apto para useSyncExternalStore). */
export function leerHistorial(): Prueba[] {
  if (historial) return historial;
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
    historial = Array.isArray(d) ? d.filter(esPrueba).slice(0, TOPE_HISTORIAL) : [];
  } catch {
    historial = [];
  }
  return historial;
}

function escribir(h: Prueba[]) {
  historial = h;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(h));
  } catch {
    /* sin espacio o modo privado: sigue en memoria */
  }
  oyentes.forEach((o) => o());
}

export function suscribirHistorial(cb: () => void) {
  oyentes.add(cb);
  return () => {
    oyentes.delete(cb);
  };
}

export const guardarPrueba = (p: Prueba) => escribir(agregarAlHistorial(leerHistorial(), p));

export function guardarResultado(id: string, r: Resultado) {
  escribir(leerHistorial().map((p) => (p.id === id ? { ...p, resultado: r } : p)));
}

export const borrarPrueba = (id: string) => escribir(leerHistorial().filter((p) => p.id !== id));

export const setPruebaActual = (p: Prueba | null) => {
  actual = p;
  if (p) guardarPrueba(p);
};
export const getPruebaActual = () => actual;

/** La prueba en curso, o la del historial con ese id (así sobrevive a recargar la página). */
export const buscarPrueba = (id: string): Prueba | null =>
  leerHistorial().find((p) => p.id === id) ?? (actual?.id === id ? actual : null);
