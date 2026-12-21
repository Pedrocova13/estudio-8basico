import type { Asignatura, Evaluacion } from '../tipos.ts';
import { diasEntre, deISO, fechaCorta, lunesDe, sumarDias } from './fechas.ts';
import { nombreDe } from './asignaturas.ts';

/** Tope duro de estudio por día: 2 h 30. */
export const TOPE_DIA = 150;
/** Ningún bloque dura más que esto: así cada sesión queda dividida. */
export const BLOQUE_MAX = 30;
const BLOQUE_MIN = 15;
const VENTANA = 14;
const MAX_PRUEBAS_POR_DIA = 3;
/** Cuántos días hacia atrás se buscan bloques pendientes para reprogramar. */
const DIAS_RECUPERO = 3;
/** Pruebas en una misma semana para llamarla «semana de pruebas». */
export const PRUEBAS_SEMANA = 3;

export const DIAS_POR_SEMANA = 5;

export interface Pausa {
  desde: string;
  hasta: string;
  nombre: string;
}

export interface Recordatorio {
  on: boolean;
  /** HH:MM */
  hora: string;
}

export interface PlanConf {
  /** Días de estudio (0 = domingo … 6 = sábado). Siempre 5. */
  dias: number[];
  /** Minutos de un día normal. */
  base: number;
  /** Minutos de un día con prueba a la vista, repartidos en bloques. */
  prueba: number;
  /** Aviso diario (solo suena con la app abierta o instalada). */
  recordar: Recordatorio;
  /** Vacaciones y feriados: no se planifica estudio. */
  pausas: Pausa[];
}

export const PLAN_INICIAL: PlanConf = {
  dias: [1, 2, 3, 4, 5],
  base: 60,
  prueba: 90,
  recordar: { on: false, hora: '17:00' },
  pausas: [],
};

const minOk = (n: unknown, def: number): number =>
  typeof n === 'number' && Number.isInteger(n) && n % 5 === 0 && n >= 30 && n <= TOPE_DIA ? n : def;

const esFecha = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

/** Configuración válida: lo inválido vuelve al valor por defecto. */
export function validarPlan(p: unknown): PlanConf {
  const o = (p && typeof p === 'object' ? p : {}) as Record<string, unknown>;
  const dias = Array.isArray(o.dias) ? [...new Set(o.dias)] : [];
  const diasOk =
    dias.length === DIAS_POR_SEMANA && dias.every((x) => typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= 6);
  const rec = (o.recordar && typeof o.recordar === 'object' ? o.recordar : {}) as Record<string, unknown>;
  const pausas = Array.isArray(o.pausas)
    ? (o.pausas as Record<string, unknown>[])
        .filter((x) => x && esFecha(x.desde) && esFecha(x.hasta) && x.desde <= x.hasta)
        .map((x) => ({ desde: x.desde as string, hasta: x.hasta as string, nombre: typeof x.nombre === 'string' ? x.nombre.slice(0, 40) : 'Pausa' }))
        .slice(0, 60)
    : [];
  return {
    dias: diasOk ? (dias as number[]).sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)) : PLAN_INICIAL.dias,
    base: minOk(o.base, PLAN_INICIAL.base),
    prueba: minOk(o.prueba, PLAN_INICIAL.prueba),
    recordar: {
      on: rec.on === true,
      hora: typeof rec.hora === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(rec.hora) ? rec.hora : PLAN_INICIAL.recordar.hora,
    },
    pausas,
  };
}

export type TipoBloque = 'tarjetas' | 'unidad' | 'preguntas' | 'simulacro' | 'errores' | 'apuntes' | 'relampago' | 'tarea' | 'repaso';

export interface Bloque {
  /** Estable dentro del día: sirve para marcarlo como hecho. */
  id: string;
  tipo: TipoBloque;
  min: number;
  titulo: string;
  detalle: string;
  href: string;
  asig?: string;
}

type Borrador = Omit<Bloque, 'id' | 'min'>;

export interface DiaPlan {
  fecha: string;
  /** Es día de estudio según la configuración. */
  estudia: boolean;
  /** Por qué no hay estudio: día libre, pausa (vacaciones/feriado) o «hoy no puedo». */
  motivo?: 'libre' | 'pausa' | 'omitido';
  /** Nombre de la pausa. */
  etiqueta?: string;
  bloques: Bloque[];
  total: number;
  /** Pruebas para las que se estudia este día. */
  prepara: Evaluacion[];
  /** Pruebas que se rinden este día. */
  rinde: Evaluacion[];
  /** Bloques de días anteriores que se reprograman aquí. */
  recuperados: number;
  /** La semana tiene varias pruebas. */
  semanaPruebas: boolean;
  /** Día libre con prueba mañana: plan opcional de lo esencial. */
  emergencia: boolean;
}

export interface PlanSemanal {
  dias: DiaPlan[];
  avisos: string[];
}

export interface TareaPlan {
  clave: string;
  titulo: string;
  /** Entrega YYYY-MM-DD. */
  fecha: string;
  asig: string;
  url?: string;
}

export const claveBloque = (fecha: string, b: Bloque) => `${fecha}|${b.id}`;

/** Estima los minutos de una tarea por lo que dice su título. */
export function estimarTarea(titulo: string): number {
  const t = titulo.toLowerCase();
  if (/ensayo|informe|trabajo|proyecto|maqueta|disertaci|presentaci|investigaci/.test(t)) return 60;
  if (/lectura|leer|cap[ií]tulo|libro|comprensi/.test(t)) return 40;
  if (/vocabulario|tarjeta|dictado/.test(t)) return 20;
  return 30;
}

/** Reparte `total` minutos en `n` bloques de múltiplos de 5, lo más parejos posible. */
export function partir(total: number, n: number): number[] {
  const base = Math.floor(total / n / 5) * 5;
  let resto = total - base * n;
  return Array.from({ length: n }, () => {
    const extra = resto >= 5 ? 5 : 0;
    resto -= extra;
    return base + extra;
  });
}

const numBloques = (min: number) => Math.max(1, Math.ceil(min / BLOQUE_MAX));

function conMinutos(borradores: Borrador[], total: number): Bloque[] {
  const n = Math.max(1, Math.min(borradores.length, Math.floor(total / BLOQUE_MIN)));
  const mins = partir(total, n);
  const vistos: Record<string, number> = {};
  return borradores.slice(0, n).map((b, i) => {
    const k = `${b.tipo}:${b.asig ?? ''}:${b.href}`;
    vistos[k] = (vistos[k] ?? 0) + 1;
    return { ...b, min: mins[i], id: `${k}:${vistos[k]}` };
  });
}

/* ---------- Contenido de los bloques ---------- */

function relleno(a: Asignatura | undefined, asigId: string, n: number, extras: Borrador[]): Borrador[] {
  const lista = [...extras];
  const nombre = a?.nombre ?? nombreDe(asigId);
  const generico: Borrador[] = a
    ? [
        { tipo: 'tarjetas', asig: a.id, titulo: `Tarjetas de ${nombre}`, detalle: 'Memoriza lo clave con repaso espaciado.', href: `#/tarjetas/${a.id}` },
        { tipo: 'errores', asig: a.id, titulo: 'Mis errores', detalle: 'Practica lo que fallaste antes.', href: '#/quiz/errores/todas' },
        { tipo: 'preguntas', asig: a.id, titulo: 'Prueba rápida mezclada', detalle: `Preguntas de ${nombre} armadas a tu medida.`, href: '#/generador' },
      ]
    : [
        { tipo: 'apuntes', asig: asigId, titulo: `Repasa tu cuaderno de ${nombre}`, detalle: 'Relee la materia que entra en la prueba y subraya lo importante.', href: '#/temporizador' },
        { tipo: 'apuntes', asig: asigId, titulo: 'Resumen con tus palabras', detalle: 'Escribe una carilla o un mapa mental sin mirar el cuaderno.', href: '#/notas' },
        { tipo: 'apuntes', asig: asigId, titulo: 'Preguntas propias', detalle: 'Inventa 10 preguntas como las que pondría el profe y contéstalas.', href: '#/temporizador' },
      ];
  for (const g of generico) if (lista.length < n) lista.push(g);
  return lista;
}

function bloquesRepaso(a: Asignatura | undefined, asigId: string, idxs: number[], min: number): Bloque[] {
  const nBase = numBloques(min);
  if (!a || idxs.length === 0) return conMinutos(relleno(a, asigId, nBase, []), min);
  const nombre = a.nombre;
  const unidades = idxs.map((i) => a.unidades[i]).filter(Boolean);
  let extras: Borrador[];
  if (unidades.length === 1) {
    const u = unidades[0];
    extras = [
      { tipo: 'unidad', asig: a.id, titulo: `${nombre}: ${u.titulo}`, detalle: 'Lee el resumen y los ejemplos con calma.', href: `#/estudiar/${a.id}/${u.id}` },
      { tipo: 'preguntas', asig: a.id, titulo: `Preguntas: ${u.titulo}`, detalle: 'Contesta y lee la explicación de cada error.', href: `#/quiz/unidad/${u.id}` },
      { tipo: 'tarjetas', asig: a.id, titulo: `Tarjetas: ${u.titulo}`, detalle: 'Fija las definiciones y fórmulas.', href: `#/tarjetas/${u.id}` },
    ];
  } else {
    extras = unidades.map((u) => ({
      tipo: 'unidad' as const,
      asig: a.id,
      titulo: `${nombre}: ${u.titulo}`,
      detalle: 'Resumen y preguntas de la unidad.',
      href: `#/estudiar/${a.id}/${u.id}`,
    }));
  }
  const n = Math.min(Math.max(nBase, unidades.length), Math.floor(min / BLOQUE_MIN));
  return conMinutos(relleno(a, asigId, n, extras), min);
}

function bloquesSimulacro(a: Asignatura | undefined, asigId: string, min: number): Bloque[] {
  const nombre = a?.nombre ?? nombreDe(asigId);
  const n = numBloques(min);
  if (!a) {
    return conMinutos(
      relleno(undefined, asigId, n, [
        { tipo: 'apuntes', asig: asigId, titulo: `Repaso final de ${nombre}`, detalle: 'Recorre todo el cuaderno una vez y marca lo que aún dudas.', href: '#/temporizador' },
      ]),
      min,
    );
  }
  return conMinutos(
    [
      { tipo: 'simulacro', asig: a.id, titulo: `Simulacro de ${nombre}`, detalle: 'Como la prueba real: sin ayuda y con nota.', href: `#/quiz/simulacro/${a.id}` },
      { tipo: 'errores', asig: a.id, titulo: 'Corrige tus errores', detalle: 'Repasa lo que fallaste en el simulacro.', href: '#/quiz/errores/todas' },
      { tipo: 'tarjetas', asig: a.id, titulo: `Tarjetas de ${nombre}`, detalle: 'Último repaso de lo importante.', href: `#/tarjetas/${a.id}` },
    ].slice(0, Math.max(n, 1)) as Borrador[],
    min,
  );
}

interface OpcBase {
  /** Mayor = más débil (errores y notas bajas). */
  prioridad: (unidadId: string) => number;
  /** Unidades que ya vieron en clase. */
  vistas: string[];
}

function bloquesBase(asigs: Asignatura[], fecha: string, min: number, { prioridad, vistas }: OpcBase): Bloque[] {
  let plano = asigs.flatMap((a) => a.unidades.map((u) => ({ a, u })));
  // Si ya marcaron varias unidades como vistas, el repaso se limita a ellas.
  if (vistas.length >= 3) {
    const vistos = plano.filter((x) => vistas.includes(x.u.id));
    if (vistos.length >= 3) plano = vistos;
  }
  const n = numBloques(min);
  const rot = Math.abs(diasEntre('2026-01-01', fecha));
  const lista: Borrador[] = [
    { tipo: 'tarjetas', titulo: 'Tarjetas de repaso', detalle: 'Las que toca repasar hoy, más algunas nuevas.', href: '#/tarjetas/todas' },
  ];
  const debiles = plano
    .filter((x) => prioridad(x.u.id) > 0)
    .sort((x, y) => prioridad(y.u.id) - prioridad(x.u.id))
    .slice(0, 6);
  const usados = new Set<string>();
  for (let k = 0; k < n - 1 && plano.length > 0; k++) {
    // El primer bloque de materia va a lo más débil; el resto rota para variar.
    const elegido =
      k === 0 && debiles.length > 0 ? debiles[rot % debiles.length] : plano[(rot * 11 + k * 17) % plano.length];
    if (usados.has(elegido.u.id)) continue;
    usados.add(elegido.u.id);
    const fallas = prioridad(elegido.u.id) > 0 && k === 0 && debiles.length > 0;
    lista.push({
      tipo: 'unidad',
      asig: elegido.a.id,
      titulo: `${elegido.a.nombre}: ${elegido.u.titulo}`,
      detalle: fallas ? 'Aquí has fallado más: lee el resumen y repite las preguntas.' : 'Lee el resumen y contesta las preguntas.',
      href: `#/estudiar/${elegido.a.id}/${elegido.u.id}`,
    });
  }
  return conMinutos(lista, min);
}

/* ---------- Reparto de los días ---------- */

/** Reparte el presupuesto del día entre las pruebas activas: la más cercana lleva más. */
export function repartir(total: number, n: number, intenso = false): number[] {
  if (n <= 1) return [total];
  const pesos = n === 2 ? (intenso ? [3, 1] : [2, 1]) : intenso ? [3, 1, 1] : [2, 1, 1];
  const suma = pesos.slice(0, n).reduce((a, b) => a + b, 0);
  let partes = pesos.slice(0, n).map((p) => Math.round((total * p) / suma / 5) * 5);
  // Una parte menor que el mínimo se descarta y su tiempo pasa a la primera.
  const validas = partes.filter((x) => x >= BLOQUE_MIN);
  if (validas.length < partes.length) {
    partes = validas.length ? validas : [total];
  }
  partes[0] += total - partes.reduce((a, b) => a + b, 0);
  return partes;
}

/** La semana (lunes a domingo) de esa fecha tiene varias pruebas. */
export function esSemanaDePruebas(evals: Evaluacion[], fecha: string): boolean {
  const l = lunesDe(fecha);
  const fin = sumarDias(l, 6);
  return evals.filter((e) => e.fecha >= l && e.fecha <= fin).length >= PRUEBAS_SEMANA;
}

interface Calendario {
  e: Evaluacion;
  /** Días de estudio disponibles antes de la prueba, en orden. */
  dias: string[];
}

export interface Contexto {
  hoy: string;
  /** Cuántos días mostrar desde hoy. */
  n: number;
  conf: PlanConf;
  evals: Evaluacion[];
  asigs: Asignatura[];
  /** Días en que dijo «hoy no puedo». */
  omitidos?: string[];
  /** Bloques ya hechos ("fecha|id"). */
  hechos?: string[];
  prioridad?: (unidadId: string) => number;
  vistas?: string[];
  tareas?: TareaPlan[];
  /** Bloques que se mostraron en días pasados: de ahí salen los pendientes a reprogramar. */
  instantaneas?: Record<string, Bloque[]>;
}

const sinPrioridad = () => 0;

/** Pausa que cubre esa fecha, si la hay. */
export const pausaDe = (conf: PlanConf, f: string): Pausa | undefined => (conf.pausas ?? []).find((p) => f >= p.desde && f <= p.hasta);

export function planSemanal(ctx: Contexto): PlanSemanal {
  const { hoy, n, conf, evals, asigs } = ctx;
  const omitidos = new Set(ctx.omitidos ?? []);
  const hechos = new Set(ctx.hechos ?? []);
  const base: OpcBase = { prioridad: ctx.prioridad ?? sinPrioridad, vistas: ctx.vistas ?? [] };
  const avisos: string[] = [];
  const fechas = Array.from({ length: n }, (_, i) => sumarDias(hoy, i));
  const diaConf = (f: string) => conf.dias.includes(deISO(f).getDay()) && !pausaDe(conf, f);
  const estudia = (f: string) => diaConf(f) && !omitidos.has(f);

  const futuras = evals.filter((e) => e.fecha > hoy && diasEntre(hoy, e.fecha) <= n + VENTANA);
  const cals: Calendario[] = futuras.map((e) => {
    const desde = Math.max(0, diasEntre(hoy, e.fecha) - VENTANA);
    const hasta = diasEntre(hoy, e.fecha) - 1;
    const dias: string[] = [];
    for (let i = desde; i <= hasta; i++) if (estudia(sumarDias(hoy, i))) dias.push(sumarDias(hoy, i));
    if (dias.length === 0) avisos.push(`No tienes un día de estudio antes de «${e.titulo}» (${e.fecha}). Cambia tus días de estudio.`);
    return { e, dias };
  });

  /** Bloques de los últimos días de estudio que no se marcaron: se reprograman en el primer día normal. */
  const pendientesDeAntes = (): Bloque[] => {
    const recuperados = new Set<string>();
    for (const h of hechos) {
      const m = h.match(/\|rec\|(\d{4}-\d{2}-\d{2})\|(.+)$/);
      if (m && !h.startsWith(`${hoy}|`)) recuperados.add(`${m[1]}|${m[2]}`);
    }
    const faltan = new Map<string, Bloque>();
    const snap = ctx.instantaneas ?? {};
    for (let k = DIAS_RECUPERO; k >= 1; k--) {
      const f = sumarDias(hoy, -k);
      for (const b of snap[f] ?? []) {
        if (b.tipo === 'relampago' || b.tipo === 'tarea') continue;
        const origen = b.id.startsWith('rec|') ? b.id.slice(4) : `${f}|${b.id}`;
        if (hechos.has(`${f}|${b.id}`) || recuperados.has(origen)) continue;
        const id = `rec|${origen}`;
        if (faltan.has(id)) continue;
        const [fOrigen] = origen.split('|');
        faltan.set(id, { ...b, id, titulo: b.titulo.startsWith('Recupera: ') ? b.titulo : `Recupera: ${b.titulo}`, detalle: `Quedó pendiente el ${fechaCorta(fOrigen)}.` });
      }
    }
    return [...faltan.values()];
  };
  const pendientes = fechas[0] && estudia(fechas[0]) ? pendientesDeAntes() : [];

  /** Reparto de las tareas de Classroom en los últimos días normales antes de la entrega. */
  const tareasPorDia = new Map<string, Bloque[]>();
  for (const t of [...(ctx.tareas ?? [])].sort((a, b) => a.fecha.localeCompare(b.fecha))) {
    const total = estimarTarea(t.titulo);
    const libres = fechas.filter(
      (f) => f < t.fecha && estudia(f) && !cals.some((c) => c.dias.includes(f)) && !evals.some((e) => e.fecha === f),
    );
    if (libres.length === 0) continue;
    const nb = numBloques(total);
    const mins = partir(total, nb);
    const elegidos = libres.slice(-Math.min(nb, libres.length));
    for (let i = 0; i < nb; i++) {
      const f = elegidos[i % elegidos.length];
      const previos = tareasPorDia.get(f) ?? [];
      if (previos.reduce((s, b) => s + b.min, 0) + mins[i] > BLOQUE_MAX) continue;
      previos.push({
        id: `tarea:${t.clave}:${i + 1}`,
        tipo: 'tarea',
        min: mins[i],
        titulo: `Tarea: ${t.titulo}`,
        detalle: `${nombreDe(t.asig)} · se entrega ${fechaCorta(t.fecha)}${nb > 1 ? ` · parte ${i + 1} de ${nb}` : ''}`,
        href: t.url ?? '#/hoy',
        asig: t.asig,
      });
      tareasPorDia.set(f, previos);
    }
  }

  let pendientesUsados = 0;
  const dias: DiaPlan[] = fechas.map((fecha) => {
    const rinde = evals.filter((e) => e.fecha === fecha);
    const semanaPruebas = esSemanaDePruebas(evals, fecha);
    const vacio = (motivo: DiaPlan['motivo'], extra: Partial<DiaPlan> = {}): DiaPlan => ({
      fecha, estudia: false, motivo, bloques: [], total: 0, prepara: [], rinde, recuperados: 0, semanaPruebas, emergencia: false, ...extra,
    });
    const pausa = pausaDe(conf, fecha);
    if (pausa) return vacio('pausa', { etiqueta: pausa.nombre });
    if (omitidos.has(fecha) && diaConf(fecha)) return vacio('omitido');
    if (!estudia(fecha)) {
      // Día libre con una prueba mañana: se ofrece un plan de emergencia opcional.
      const manana = evals.filter((e) => e.fecha === sumarDias(fecha, 1));
      if (manana.length > 0 && fecha >= hoy) {
        const e = manana[0];
        const a = asigs.find((x) => x.id === e.asig);
        const bloques = bloquesSimulacro(a, e.asig, 60);
        return vacio('libre', { bloques, total: bloques.reduce((s, b) => s + b.min, 0), prepara: [e], emergencia: true });
      }
      return vacio('libre');
    }

    const activas = cals
      .filter((c) => c.dias.includes(fecha))
      .sort((a, b) => a.e.fecha.localeCompare(b.e.fecha))
      .slice(0, MAX_PRUEBAS_POR_DIA);

    let bloques: Bloque[];
    let recuperados = 0;
    if (activas.length === 0) {
      if (rinde.length) {
        bloques = conMinutos(
          [{ tipo: 'relampago', asig: rinde[0].asig, titulo: 'Repaso relámpago', detalle: 'Un vistazo rápido a las tarjetas antes de la prueba. Hoy confía en lo que ya sabes.', href: `#/tarjetas/${asigs.some((a) => a.id === rinde[0].asig) ? rinde[0].asig : 'todas'}` }],
          20,
        );
      } else {
        // Día normal: tareas de Classroom y un bloque pendiente de días anteriores van primero.
        const tareas = tareasPorDia.get(fecha) ?? [];
        const rec = fecha === hoy && pendientesUsados === 0 ? pendientes.slice(0, 1) : [];
        if (rec.length) pendientesUsados++;
        const fijos = [...tareas, ...rec.map((b) => ({ ...b, min: Math.min(b.min, BLOQUE_MAX) }))];
        const usados = fijos.reduce((s, b) => s + b.min, 0);
        const resto = conf.base - usados;
        bloques = [...fijos, ...(resto >= BLOQUE_MIN ? bloquesBase(asigs, fecha, resto, base) : [])];
        recuperados = rec.length;
      }
    } else {
      const partes = repartir(conf.prueba, activas.length, semanaPruebas);
      bloques = activas.slice(0, partes.length).flatMap((c, i) => {
        const a = asigs.find((x) => x.id === c.e.asig);
        const pos = c.dias.indexOf(fecha);
        if (pos === c.dias.length - 1) return bloquesSimulacro(a, c.e.asig, partes[i]);
        const k = c.dias.length - 1;
        const total = a?.unidades.length ?? 0;
        const desde = Math.floor((pos * total) / k);
        const hasta = Math.min(Math.max(Math.floor(((pos + 1) * total) / k), desde + 1), total);
        const idxs = Array.from({ length: Math.max(0, hasta - desde) }, (_, j) => desde + j);
        return bloquesRepaso(a, c.e.asig, idxs, partes[i]);
      });
    }

    // Tope duro: nunca más de 2 h 30 planificadas en un día.
    let suma = 0;
    bloques = bloques.filter((b) => (suma += b.min) <= TOPE_DIA);
    return {
      fecha,
      estudia: true,
      bloques,
      total: bloques.reduce((s, b) => s + b.min, 0),
      prepara: activas.map((c) => c.e),
      rinde,
      recuperados,
      semanaPruebas,
      emergencia: false,
    };
  });

  return { dias, avisos };
}
