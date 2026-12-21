import type { Bloque, PlanConf } from './lib/semana.ts';

/** Pregunta: [enunciado, opciones, índice de la correcta, explicación, nivel 1–3 (opcional), habilidad R/A/N (opcional)]. Se baraja al mostrar. */
export type PreguntaRaw = [string, string[], number, string, (1 | 2 | 3)?, ('R' | 'A' | 'N')?];
/** Desarrollo: [enunciado, puntos clave]. */
export type DesarrolloRaw = [string, string[]];
/** Mapa conceptual: centro y ramas [título de la rama, ideas…]. */
export interface MapaRaw {
  centro: string;
  ramas: [string, ...string[]][];
}
/** Tarjeta: [frente, reverso]. */
export type TarjetaRaw = [string, string];

export interface UnidadRaw {
  titulo: string;
  /** Preguntas de desarrollo: [enunciado, puntos clave que debe contener una buena respuesta]. */
  d?: DesarrolloRaw[];
  /** Mapa conceptual: nodo central y ramas con sus ideas. */
  mapa?: MapaRaw;
  /** Párrafos del resumen. Una línea que empieza con "• " se muestra como viñeta. */
  resumen: string[];
  q: PreguntaRaw[];
  f: TarjetaRaw[];
}

export interface AsignaturaRaw {
  id: string;
  nombre: string;
  color: string;
  unidades: UnidadRaw[];
}

export interface Pregunta {
  id: string;
  asig: string;
  unidad: string;
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
  /** 1 fácil, 2 media, 3 difícil. */
  nivel: 1 | 2 | 3;
  /** R recordar, A aplicar, N analizar. */
  habilidad: 'R' | 'A' | 'N';
}

export interface Desarrollo {
  id: string;
  asig: string;
  unidad: string;
  enunciado: string;
  puntos: string[];
}

export interface Tarjeta {
  id: string;
  asig: string;
  unidad: string;
  frente: string;
  reverso: string;
}

export interface Unidad {
  id: string;
  asig: string;
  titulo: string;
  resumen: string[];
  preguntas: Pregunta[];
  tarjetas: Tarjeta[];
  desarrollo: Desarrollo[];
  mapa?: MapaRaw;
}

export interface Asignatura {
  id: string;
  nombre: string;
  color: string;
  unidades: Unidad[];
}

export type Origen = 'manual' | 'classroom' | 'calendario';

export interface Evaluacion {
  id: string;
  /** YYYY-MM-DD */
  fecha: string;
  /** id de asignatura conocida (mat, len…) */
  asig: string;
  titulo: string;
  contenidos?: string;
  origen: Origen;
}

export interface ItemClassroom {
  tipo: 'tarea' | 'material';
  titulo: string;
  tema: string;
  /** YYYY-MM-DD: entrega (tarea) o publicación (material) */
  fecha?: string;
  url?: string;
}

export interface ClaseClassroom {
  id: string;
  nombre: string;
  items: ItemClassroom[];
}

export interface DatosClassroom {
  /** ISO de la última sincronización; null si nunca se sincronizó. */
  actualizado: string | null;
  curso: string | null;
  clases: ClaseClassroom[];
  /** Calendario de evaluaciones publicado por el colegio. */
  evaluaciones: { fecha: string; asignatura: string; titulo: string; contenidos?: string }[];
}

/** Nota registrada por el alumno (escala chilena 1,0–7,0). */
export interface NotaReg {
  id: string;
  asig: string;
  /** YYYY-MM-DD */
  fecha: string;
  nota: number;
  /** Ponderación en % (opcional). */
  pond?: number;
  titulo: string;
}

export type FaseTemp = 'foco' | 'pausa' | 'larga';

export interface ConfTemp {
  /** Minutos de foco (15–60). */
  foco: number;
  /** Minutos de pausa corta (3–15). */
  pausa: number;
  /** Pausa larga (15 min) cada 4 focos. */
  pausaLarga: boolean;
}

/** Temporizador por marcas de tiempo: sigue contando con la pestaña en segundo plano. */
export interface Temporizador {
  fase: FaseTemp;
  /** ms epoch en que termina la fase (solo importa si corre). */
  fin: number;
  /** ms que quedan si está en pausa o a la espera de iniciar; null si corre. */
  restante: number | null;
  /** Focos completados en la ronda actual. */
  ciclo: number;
  /** id de asignatura o '' */
  asig: string;
  conf: ConfTemp;
}

export interface Ajustes {
  paleta: 'cuaderno' | 'oceano' | 'bosque' | 'atardecer';
  /** 0 normal, 1 grande, 2 muy grande. */
  texto: 0 | 1 | 2;
  contraste: boolean;
  lectura: boolean;
  sonidos: boolean;
  /** Hash SHA-256 (hex) del PIN de adulto; '' si no hay. */
  pin: string;
}

export interface Premio {
  id: string;
  titulo: string;
  tipo: 'racha' | 'dias' | 'bloques' | 'nivel';
  valor: number;
  /** Fecha en que se logró. */
  logrado?: string;
}

export interface TarjetaPropia {
  id: string;
  asig: string;
  frente: string;
  reverso: string;
}

export interface PreguntaPropia {
  id: string;
  asig: string;
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
}

export interface BloqueActivo {
  clave: string;
  /** ms epoch en que termina. */
  fin: number;
  min: number;
  titulo: string;
  href: string;
}

export interface ClaseHorario {
  /** 1 = lunes … 5 = viernes. */
  dia: number;
  /** HH:MM */
  hora: string;
  asig: string;
}

export interface Datos {
  version: 1;
  respuestas: Record<string, { ok: number; mal: number; ultima: string }>;
  /** Caja de Leitner (1–5) y próxima fecha de repaso. */
  tarjetas: Record<string, { caja: number; prox: string }>;
  evaluaciones: Evaluacion[];
  simulacros: { fecha: string; asig: string; total: number; correctas: number; seg: number }[];
  /** Días (YYYY-MM-DD) en que estudió algo. */
  actividad: string[];
  /** Tareas de Classroom marcadas como hechas (clave: ver claveTarea). */
  hechas: string[];
  tema: 'claro' | 'oscuro';
  notas: NotaReg[];
  /** Minutos de foco completados: fecha ISO -> asignatura -> minutos. */
  minutos: Record<string, Record<string, number>>;
  /** Meta semanal de estudio en minutos. */
  metaSemanal: number;
  confTemp: ConfTemp;
  temporizador: Temporizador | null;
  /** Plan de estudio: 5 días a la semana y minutos por día. */
  plan: PlanConf;
  /** Bloques del plan marcados como hechos: "fecha|id". */
  bloquesHechos: string[];
  /** Segundos con la app abierta en pantallas de estudio: fecha ISO -> segundos. */
  segundos: Record<string, number>;
  /** Días en que dijo «hoy no puedo». */
  omitidos: string[];
  /** Unidades que ya vieron en clase (el plan las prefiere). */
  vistas: string[];
  bloqueActivo: BloqueActivo | null;
  /** Promedio que quiere lograr en el semestre. */
  metaPromedio: number;
  ajustes: Ajustes;
  /** Repaso espaciado de preguntas (mismas cajas que las tarjetas). */
  srsPreg: Record<string, { caja: number; prox: string }>;
  favoritas: string[];
  reportes: { id: string; fecha: string; motivo: string }[];
  tarjetasPropias: TarjetaPropia[];
  preguntasPropias: PreguntaPropia[];
  /** Apuntes propios por unidad. */
  apuntes: Record<string, string>;
  premios: Premio[];
  horario: ClaseHorario[];
  /** Ya pasó la guía de primera vez. */
  inicio: boolean;
  /** Desafío del día: fecha -> acertó. */
  desafios: Record<string, boolean>;
  /** Bloques que se mostraron cada día (para reprogramar lo pendiente). */
  instantaneas: Record<string, Bloque[]>;
}
