import type { Ajustes, Datos, FaseTemp, NotaReg, Premio, PreguntaPropia, ClaseHorario, TarjetaPropia, Temporizador } from '../tipos.ts';
import { CONF_INICIAL, META_INICIAL, validarConf } from './estudio.ts';
import { esFechaISO } from './fechas.ts';
import { NOTA_MAX, NOTA_MIN } from './notas.ts';
import { PLAN_INICIAL, validarPlan } from './semana.ts';

export const AJUSTES_INICIAL: Ajustes = { paleta: 'cuaderno', texto: 0, contraste: false, lectura: false, sonidos: false, pin: '' };

export const VACIO: Datos = {
  version: 1,
  respuestas: {},
  tarjetas: {},
  evaluaciones: [],
  simulacros: [],
  actividad: [],
  hechas: [],
  tema: 'claro',
  notas: [],
  minutos: {},
  metaSemanal: META_INICIAL,
  confTemp: CONF_INICIAL,
  temporizador: null,
  plan: PLAN_INICIAL,
  bloquesHechos: [],
  segundos: {},
  omitidos: [],
  vistas: [],
  bloqueActivo: null,
  metaPromedio: 6,
  ajustes: AJUSTES_INICIAL,
  srsPreg: {},
  favoritas: [],
  reportes: [],
  tarjetasPropias: [],
  preguntasPropias: [],
  apuntes: {},
  premios: [],
  horario: [],
  inicio: false,
  desafios: {},
  instantaneas: {},
};

const esObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);

function notaValida(n: unknown): n is NotaReg {
  if (!esObj(n)) return false;
  return (
    typeof n.id === 'string' &&
    typeof n.asig === 'string' &&
    typeof n.titulo === 'string' &&
    typeof n.fecha === 'string' &&
    esFechaISO(n.fecha) &&
    typeof n.nota === 'number' &&
    n.nota >= NOTA_MIN &&
    n.nota <= NOTA_MAX &&
    (n.pond === undefined || (typeof n.pond === 'number' && n.pond > 0 && n.pond <= 100))
  );
}

function minutosValidos(m: unknown): Datos['minutos'] {
  const r: Datos['minutos'] = {};
  if (!esObj(m)) return r;
  for (const [fecha, dia] of Object.entries(m)) {
    if (!esFechaISO(fecha) || !esObj(dia)) continue;
    const limpio = Object.fromEntries(
      Object.entries(dia).filter(([, v]) => typeof v === 'number' && Number.isFinite(v) && v >= 0),
    ) as Record<string, number>;
    r[fecha] = limpio;
  }
  return r;
}

function segundosValidos(s: unknown): Datos['segundos'] {
  if (!esObj(s)) return {};
  return Object.fromEntries(
    Object.entries(s).filter(
      ([f, v]) => esFechaISO(f) && typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 86_400,
    ),
  ) as Datos['segundos'];
}

const FASES: FaseTemp[] = ['foco', 'pausa', 'larga'];

function temporizadorValido(t: unknown): Temporizador | null {
  if (!esObj(t) || !FASES.includes(t.fase as FaseTemp)) return null;
  const restanteOk = t.restante === null || (typeof t.restante === 'number' && t.restante >= 0);
  if (!restanteOk || typeof t.fin !== 'number' || !Number.isFinite(t.fin)) return null;
  if (typeof t.ciclo !== 'number' || !Number.isInteger(t.ciclo) || t.ciclo < 0) return null;
  return {
    fase: t.fase as FaseTemp,
    fin: t.fin,
    restante: t.restante as number | null,
    ciclo: t.ciclo,
    asig: typeof t.asig === 'string' ? t.asig : '',
    conf: validarConf(esObj(t.conf) ? t.conf : null),
  };
}

/**
 * Convierte lo leído de localStorage / de un respaldo en Datos completos.
 * Datos viejos sin los campos nuevos (notas, minutos…) reciben sus valores por defecto;
 * lo corrupto se descarta en vez de romper la app. null si no es un respaldo de esta app.
 */
export function normalizarDatos(crudo: unknown): Datos | null {
  if (!esObj(crudo) || crudo.version !== 1) return null;
  const d = { ...VACIO, ...crudo } as Datos;
  return {
    ...d,
    notas: Array.isArray(crudo.notas) ? crudo.notas.filter(notaValida) : [],
    minutos: minutosValidos(crudo.minutos),
    metaSemanal:
      typeof crudo.metaSemanal === 'number' && crudo.metaSemanal >= 10 && crudo.metaSemanal <= 5000
        ? Math.round(crudo.metaSemanal)
        : META_INICIAL,
    confTemp: validarConf(esObj(crudo.confTemp) ? crudo.confTemp : null),
    temporizador: temporizadorValido(crudo.temporizador),
    plan: validarPlan(crudo.plan),
    bloquesHechos: Array.isArray(crudo.bloquesHechos)
      ? crudo.bloquesHechos.filter((x): x is string => typeof x === 'string').slice(-400)
      : [],
    segundos: segundosValidos(crudo.segundos),
    ...camposNuevos(crudo),
  };
}

/* ---------- Validadores de los campos nuevos ---------- */

const cadenas = (x: unknown, max: number, largo = 80): string[] =>
  Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string' && v.length <= largo).slice(-max) : [];

const mapaSrs = (x: unknown): Datos['srsPreg'] => {
  if (!esObj(x)) return {};
  const r: Datos['srsPreg'] = {};
  for (const [k, v] of Object.entries(x)) {
    if (esObj(v) && typeof v.caja === 'number' && v.caja >= 1 && v.caja <= 5 && typeof v.prox === 'string' && esFechaISO(v.prox)) {
      r[k] = { caja: Math.round(v.caja), prox: v.prox };
    }
  }
  return r;
};

export function ajustesValidos(a: unknown): Ajustes {
  const o = esObj(a) ? a : {};
  const paletas: Ajustes['paleta'][] = ['cuaderno', 'oceano', 'bosque', 'atardecer'];
  return {
    paleta: paletas.includes(o.paleta as Ajustes['paleta']) ? (o.paleta as Ajustes['paleta']) : 'cuaderno',
    texto: o.texto === 1 || o.texto === 2 ? o.texto : 0,
    contraste: o.contraste === true,
    lectura: o.lectura === true,
    sonidos: o.sonidos === true,
    pin: typeof o.pin === 'string' && /^[0-9a-f]{64}$/.test(o.pin) ? o.pin : '',
  };
}

const textoCorto = (x: unknown, max: number) => (typeof x === 'string' ? x.slice(0, max) : '');

function tarjetasPropiasValidas(x: unknown): TarjetaPropia[] {
  if (!Array.isArray(x)) return [];
  return x
    .filter((t) => esObj(t) && typeof t.id === 'string' && typeof t.asig === 'string' && typeof t.frente === 'string' && typeof t.reverso === 'string')
    .map((t) => ({ id: String(t.id), asig: String(t.asig), frente: textoCorto(t.frente, 300), reverso: textoCorto(t.reverso, 600) }))
    .slice(-300);
}

function preguntasPropiasValidas(x: unknown): PreguntaPropia[] {
  if (!Array.isArray(x)) return [];
  const r: PreguntaPropia[] = [];
  for (const p of x) {
    if (!esObj(p) || typeof p.id !== 'string' || typeof p.asig !== 'string' || typeof p.enunciado !== 'string') continue;
    if (!Array.isArray(p.opciones) || p.opciones.length < 2 || p.opciones.length > 6 || !p.opciones.every((o) => typeof o === 'string')) continue;
    if (typeof p.correcta !== 'number' || !Number.isInteger(p.correcta) || p.correcta < 0 || p.correcta >= p.opciones.length) continue;
    r.push({
      id: p.id,
      asig: p.asig,
      enunciado: textoCorto(p.enunciado, 400),
      opciones: (p.opciones as string[]).map((o) => textoCorto(o, 200)),
      correcta: p.correcta,
      explicacion: textoCorto(p.explicacion, 600),
    });
  }
  return r.slice(-300);
}

function premiosValidos(x: unknown): Premio[] {
  if (!Array.isArray(x)) return [];
  const tipos = ['racha', 'dias', 'bloques', 'nivel'];
  return x
    .filter((p) => esObj(p) && typeof p.id === 'string' && typeof p.titulo === 'string' && tipos.includes(p.tipo as string) && typeof p.valor === 'number' && p.valor > 0 && p.valor <= 10_000)
    .map((p) => ({
      id: String(p.id),
      titulo: textoCorto(p.titulo, 80),
      tipo: p.tipo as Premio['tipo'],
      valor: Math.round(p.valor as number),
      logrado: typeof p.logrado === 'string' && esFechaISO(p.logrado) ? p.logrado : undefined,
    }))
    .slice(-30);
}

function horarioValido(x: unknown): ClaseHorario[] {
  if (!Array.isArray(x)) return [];
  return x
    .filter((c) => esObj(c) && typeof c.dia === 'number' && c.dia >= 1 && c.dia <= 5 && typeof c.hora === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(c.hora) && typeof c.asig === 'string')
    .map((c) => ({ dia: Math.round(c.dia as number), hora: c.hora as string, asig: String(c.asig).slice(0, 20) }))
    .slice(-80);
}

export function camposNuevos(crudo: Record<string, unknown>): Pick<Datos, 'omitidos' | 'vistas' | 'bloqueActivo' | 'metaPromedio' | 'ajustes' | 'srsPreg' | 'favoritas' | 'reportes' | 'tarjetasPropias' | 'preguntasPropias' | 'apuntes' | 'premios' | 'horario' | 'inicio' | 'desafios' | 'instantaneas'> {
  const ba = crudo.bloqueActivo;
  return {
    omitidos: cadenas(crudo.omitidos, 120, 10).filter(esFechaISO),
    vistas: cadenas(crudo.vistas, 120, 20),
    bloqueActivo:
      esObj(ba) && typeof ba.clave === 'string' && typeof ba.fin === 'number' && typeof ba.min === 'number' && typeof ba.titulo === 'string' && typeof ba.href === 'string'
        ? { clave: ba.clave, fin: ba.fin, min: ba.min, titulo: ba.titulo.slice(0, 120), href: ba.href.slice(0, 200) }
        : null,
    metaPromedio: typeof crudo.metaPromedio === 'number' && crudo.metaPromedio >= 4 && crudo.metaPromedio <= 7 ? Math.round(crudo.metaPromedio * 10) / 10 : 6,
    ajustes: ajustesValidos(crudo.ajustes),
    srsPreg: mapaSrs(crudo.srsPreg),
    favoritas: cadenas(crudo.favoritas, 300, 30),
    reportes: Array.isArray(crudo.reportes)
      ? crudo.reportes
          .filter((r) => esObj(r) && typeof r.id === 'string' && typeof r.fecha === 'string' && typeof r.motivo === 'string')
          .map((r) => ({ id: String(r.id), fecha: String(r.fecha).slice(0, 10), motivo: textoCorto(r.motivo, 200) }))
          .slice(-100)
      : [],
    tarjetasPropias: tarjetasPropiasValidas(crudo.tarjetasPropias),
    preguntasPropias: preguntasPropiasValidas(crudo.preguntasPropias),
    apuntes: esObj(crudo.apuntes)
      ? Object.fromEntries(Object.entries(crudo.apuntes).filter(([k, v]) => k.length <= 30 && typeof v === 'string').map(([k, v]) => [k, (v as string).slice(0, 8000)]))
      : {},
    premios: premiosValidos(crudo.premios),
    horario: horarioValido(crudo.horario),
    inicio: crudo.inicio === true,
    desafios: esObj(crudo.desafios)
      ? (Object.fromEntries(Object.entries(crudo.desafios).filter(([k, v]) => esFechaISO(k) && typeof v === 'boolean').slice(-400)) as Record<string, boolean>)
      : {},
    instantaneas: esObj(crudo.instantaneas)
      ? Object.fromEntries(
          Object.entries(crudo.instantaneas)
            .filter(([k, v]) => esFechaISO(k) && Array.isArray(v))
            .map(([k, v]) => [
              k,
              (v as unknown[])
                .filter((b): b is Record<string, unknown> => esObj(b) && typeof b.id === 'string' && typeof b.titulo === 'string' && typeof b.href === 'string' && typeof b.min === 'number' && typeof b.tipo === 'string')
                .map((b) => ({ id: String(b.id).slice(0, 160), tipo: b.tipo as never, min: Math.min(150, Math.max(5, Math.round(b.min as number))), titulo: String(b.titulo).slice(0, 160), detalle: textoCorto(b.detalle, 200), href: String(b.href).slice(0, 200), asig: typeof b.asig === 'string' ? b.asig.slice(0, 20) : undefined })),
            ])
            .sort((a, b) => String(a[0]).localeCompare(String(b[0])))
            .slice(-20),
        )
      : {},
  };
}
