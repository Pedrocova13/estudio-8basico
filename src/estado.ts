import { useSyncExternalStore } from 'react';
import type { Ajustes, ClaseHorario, ConfTemp, Datos, DatosClassroom, Evaluacion, FaseTemp, NotaReg, Premio } from './tipos.ts';
import { hoyISO } from './lib/fechas.ts';
import { calificar } from './lib/leitner.ts';
import { VACIO, ajustesValidos, normalizarDatos } from './lib/datos.ts';
import { type Bloque, type PlanConf, validarPlan } from './lib/semana.ts';
import { restanteDia, sumarSegundos } from './lib/tope.ts';
import { avanzar, iniciar, pausar, reanudar, sumarMinutos, temporizadorListo, validarConf } from './lib/estudio.ts';

/* ---------- Perfiles: cada alumno tiene sus propios datos ---------- */

export const PERFIL_ACTIVO = (typeof localStorage !== 'undefined' && localStorage.getItem('e8-perfil')) || '';
const sufijo = PERFIL_ACTIVO ? `-${PERFIL_ACTIVO}` : '';
const CLAVE = `e8-datos${sufijo}`;
export const CLAVE_PRUEBAS = `e8-pruebas${sufijo}`;

export interface Perfil {
  id: string;
  nombre: string;
}

export function leerPerfiles(): Perfil[] {
  try {
    const p = JSON.parse(localStorage.getItem('e8-perfiles') ?? '[]');
    return Array.isArray(p) ? p.filter((x): x is Perfil => x && typeof x.id === 'string' && /^[a-z0-9]{1,12}$/.test(x.id) && typeof x.nombre === 'string') : [];
  } catch {
    return [];
  }
}

export function cambiarPerfil(id: string) {
  if (id) localStorage.setItem('e8-perfil', id);
  else localStorage.removeItem('e8-perfil');
  location.reload();
}

export function crearPerfil(nombre: string) {
  const id = nuevoId().replace(/[^a-z0-9]/g, '').slice(0, 8) || 'p1';
  localStorage.setItem('e8-perfiles', JSON.stringify([...leerPerfiles(), { id, nombre: nombre.trim().slice(0, 30) || 'Alumno' }].slice(-8)));
  cambiarPerfil(id);
}

export function borrarPerfil(id: string) {
  localStorage.setItem('e8-perfiles', JSON.stringify(leerPerfiles().filter((p) => p.id !== id)));
  localStorage.removeItem(`e8-datos-${id}`);
  localStorage.removeItem(`e8-pruebas-${id}`);
  if (id === PERFIL_ACTIVO) cambiarPerfil('');
}

function cargar(): Datos {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (!crudo) return VACIO;
    return normalizarDatos(JSON.parse(crudo)) ?? VACIO;
  } catch {
    return VACIO;
  }
}

let datos: Datos = cargar();
const oyentes = new Set<() => void>();

/** Aplica paleta, tamaño de letra y contraste al documento. */
export function aplicarAjustes(d: Datos) {
  const r = document.documentElement.dataset;
  r.paleta = d.ajustes.paleta === 'cuaderno' ? '' : d.ajustes.paleta;
  r.texto = String(d.ajustes.texto);
  r.contraste = d.ajustes.contraste ? 'si' : '';
  r.lectura = d.ajustes.lectura ? 'si' : '';
}

export function actualizar(fn: (d: Datos) => Datos) {
  datos = fn(datos);
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos));
    localStorage.setItem('e8-tema', datos.tema);
  } catch {
    /* sin espacio o modo privado: sigue en memoria */
  }
  document.documentElement.dataset.tema = datos.tema === 'oscuro' ? 'oscuro' : '';
  aplicarAjustes(datos);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', datos.tema === 'oscuro' ? '#0a1311' : '#dcf0ec');
  armarTemporizador();
  oyentes.forEach((o) => o());
}

export const useDatos = () =>
  useSyncExternalStore(
    (cb) => {
      oyentes.add(cb);
      return () => oyentes.delete(cb);
    },
    () => datos,
  );

const marcarDia = (d: Datos): Datos => {
  const hoy = hoyISO();
  return d.actividad.includes(hoy) ? d : { ...d, actividad: [...d.actividad, hoy].slice(-400) };
};

/**
 * Registra una respuesta. Las de verdadero/falso NO cuentan en «mis errores» ni en el repaso espaciado:
 * acertar al 50 % por azar o fallar por una afirmación inventada distorsionaba la estadística de la pregunta.
 */
export function registrarRespuesta(id: string, ok: boolean, vf = false) {
  actualizar((d) => {
    if (vf) return marcarDia(d);
    const p = d.respuestas[id] ?? { ok: 0, mal: 0, ultima: '' };
    const hoy = hoyISO();
    return marcarDia({
      ...d,
      respuestas: { ...d.respuestas, [id]: { ok: p.ok + (ok ? 1 : 0), mal: p.mal + (ok ? 0 : 1), ultima: hoy } },
      srsPreg: { ...d.srsPreg, [id]: calificar(d.srsPreg[id], ok, hoy) },
    });
  });
}

export function calificarTarjeta(id: string, acierto: boolean) {
  actualizar((d) =>
    marcarDia({ ...d, tarjetas: { ...d.tarjetas, [id]: calificar(d.tarjetas[id], acierto, hoyISO()) } }),
  );
}

export function guardarSimulacro(asig: string, total: number, correctas: number, seg: number) {
  actualizar((d) =>
    marcarDia({ ...d, simulacros: [...d.simulacros, { fecha: hoyISO(), asig, total, correctas, seg }].slice(-100) }),
  );
}

export const nuevoId = () => Math.random().toString(36).slice(2, 10);

export function agregarEvaluaciones(nuevas: Omit<Evaluacion, 'id' | 'origen'>[]) {
  actualizar((d) => {
    const clave = (e: { fecha: string; asig: string; titulo: string }) => `${e.fecha}|${e.asig}|${e.titulo.toLowerCase()}`;
    const existentes = new Set(d.evaluaciones.map(clave));
    const agregar = nuevas
      .filter((e) => !existentes.has(clave(e)))
      .map((e) => ({ ...e, id: nuevoId(), origen: 'manual' as const }));
    return { ...d, evaluaciones: [...d.evaluaciones, ...agregar] };
  });
}

export const quitarEvaluacion = (id: string) =>
  actualizar((d) => ({ ...d, evaluaciones: d.evaluaciones.filter((e) => e.id !== id) }));

export const claveTarea = (clase: string, titulo: string, fecha?: string) => `${clase}|${titulo}|${fecha ?? ''}`;

export function alternarHecha(clave: string) {
  actualizar((d) => ({
    ...d,
    hechas: d.hechas.includes(clave) ? d.hechas.filter((h) => h !== clave) : [...d.hechas, clave],
  }));
}

export function exportar(): string {
  return JSON.stringify(datos, null, 2);
}

/** Valida lo mínimo antes de reemplazar los datos. Devuelve un mensaje de error o null. */
export function importar(texto: string): string | null {
  try {
    const d = JSON.parse(texto);
    if (!d || d.version !== 1 || typeof d.respuestas !== 'object' || !Array.isArray(d.evaluaciones)) {
      return 'El archivo no es un respaldo de esta app.';
    }
    actualizar(() => normalizarDatos(d) ?? VACIO);
    return null;
  } catch {
    return 'No se pudo leer el archivo.';
  }
}

export const reiniciar = () => actualizar(() => ({ ...VACIO, tema: datos.tema }));

/* ---------- Notas ---------- */

export const agregarNota = (n: Omit<NotaReg, 'id'>) =>
  actualizar((d) => ({ ...d, notas: [...d.notas, { ...n, id: nuevoId() }].slice(-500) }));

export const quitarNota = (id: string) => actualizar((d) => ({ ...d, notas: d.notas.filter((n) => n.id !== id) }));

/* ---------- Temporizador y metas ---------- */

export const guardarMeta = (min: number) => actualizar((d) => ({ ...d, metaSemanal: min }));

export const guardarConfTemp = (c: ConfTemp) => actualizar((d) => ({ ...d, confTemp: validarConf(c) }));

/** No inicia un foco que pasaría el tope diario de 2 h 30. */
export const iniciarTemporizador = (asig: string) =>
  actualizar((d) =>
    restanteDia(d, hoyISO()) < d.confTemp.foco ? d : { ...d, temporizador: iniciar(d.confTemp, asig, Date.now()) },
  );

/* ---------- Plan y tiempo de estudio ---------- */

export const guardarPlan = (p: PlanConf) => actualizar((d) => ({ ...d, plan: validarPlan(p) }));

export function alternarBloque(clave: string) {
  actualizar((d) =>
    d.bloquesHechos.includes(clave)
      ? { ...d, bloquesHechos: d.bloquesHechos.filter((h) => h !== clave) }
      : marcarDia({ ...d, bloquesHechos: [...d.bloquesHechos, clave].slice(-400) }),
  );
}

/** Suma segundos de estudio con la app abierta; marca el día como activo pasado el primer minuto. */
export function registrarTiempo(s: number) {
  actualizar((d) => {
    const hoy = hoyISO();
    const seg = sumarSegundos(d.segundos, hoy, s);
    return seg[hoy] >= 60 ? marcarDia({ ...d, segundos: seg }) : { ...d, segundos: seg };
  });
}

export const pausarTemporizador = () =>
  actualizar((d) => (d.temporizador ? { ...d, temporizador: pausar(d.temporizador, Date.now()) } : d));

export const reanudarTemporizador = () =>
  actualizar((d) => (d.temporizador ? { ...d, temporizador: reanudar(d.temporizador, Date.now()) } : d));

/** Cancela la sesión: el foco a medias no suma minutos. */
export const cancelarTemporizador = () => actualizar((d) => ({ ...d, temporizador: null }));

/** Tras una pausa queda un foco listo; esto lo cambia de asignatura sin iniciarlo. */
export const asignarTemporizador = (asig: string) =>
  actualizar((d) => ({ ...d, temporizador: d.temporizador ? { ...d.temporizador, asig } : temporizadorListo(d.confTemp, asig) }));

export interface Aviso {
  fase: FaseTemp;
  /** Marca de tiempo en que terminó. */
  en: number;
}
let aviso: Aviso | null = null;
/** Último aviso de fin de fase (se lee al renderizar; cambia junto con los datos). */
export const ultimoAviso = () => aviso;
export function descartarAviso() {
  aviso = null;
  oyentes.forEach((o) => o());
}

function notificar(a: Aviso) {
  // Solo si acaba de terminar: al abrir la app horas después, el aviso visible basta.
  if (Date.now() - a.en > 30_000) return;
  try {
    navigator.vibrate?.([200, 100, 200]);
  } catch {
    /* sin vibración */
  }
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(a.fase === 'foco' ? 'Foco terminado: a descansar' : 'Pausa terminada: a estudiar');
    }
  } catch {
    /* algunos móviles exigen service worker */
  }
}

/** Pone el temporizador al día: acredita focos terminados, marca la racha y avisa. Idempotente. */
export function sincronizarTemporizador(ahora = Date.now()) {
  const t = datos.temporizador;
  if (!t) return;
  const r = avanzar(t, ahora);
  if (r.terminadas.length === 0) return armarTemporizador();
  actualizar((d) => {
    let minutos = d.minutos;
    const dias = new Set(d.actividad);
    for (const f of r.focos) {
      minutos = sumarMinutos(minutos, f.fecha, f.asig || 'otra', f.minutos);
      dias.add(f.fecha);
    }
    return { ...d, minutos, temporizador: r.t, actividad: r.focos.length ? [...dias].sort().slice(-400) : d.actividad };
  });
  aviso = { fase: r.terminadas[r.terminadas.length - 1].fase, en: r.terminadas[r.terminadas.length - 1].fin };
  notificar(aviso);
  oyentes.forEach((o) => o());
}

let reloj: ReturnType<typeof setTimeout> | undefined;
function armarTemporizador() {
  clearTimeout(reloj);
  const t = datos.temporizador;
  if (t && t.restante === null) reloj = setTimeout(() => sincronizarTemporizador(), Math.max(0, t.fin - Date.now()) + 100);
}

if (typeof document !== 'undefined') {
  aplicarAjustes(datos);
  sincronizarTemporizador();
  armarTemporizador();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) sincronizarTemporizador();
  });
}

/* ---------- Classroom ---------- */

let classroom: DatosClassroom | null = null;
let cargando = false;
const oyentesCl = new Set<() => void>();

export async function cargarClassroom() {
  if (cargando) return;
  cargando = true;
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}data/classroom.json`, { cache: 'no-cache' });
    if (r.ok) classroom = (await r.json()) as DatosClassroom;
  } catch {
    /* sin red ni copia: queda sin datos */
  }
  cargando = false;
  oyentesCl.forEach((o) => o());
}

export const useClassroom = (): DatosClassroom | null =>
  useSyncExternalStore(
    (cb) => {
      oyentesCl.add(cb);
      return () => oyentesCl.delete(cb);
    },
    () => classroom,
  );

/* ---------- Plan: «hoy no puedo», pendientes, bloque en curso ---------- */

/** Dice «hoy no puedo»: guarda lo planeado (para reprogramarlo) y deja el día sin estudio. */
export function omitirHoy(bloques: Bloque[]) {
  const hoy = hoyISO();
  actualizar((d) => ({
    ...d,
    omitidos: d.omitidos.includes(hoy) ? d.omitidos : [...d.omitidos, hoy].slice(-120),
    instantaneas: d.instantaneas[hoy] ? d.instantaneas : { ...d.instantaneas, [hoy]: bloques },
  }));
}

export const deshacerOmitir = () => actualizar((d) => ({ ...d, omitidos: d.omitidos.filter((f) => f !== hoyISO()) }));

/** Guarda lo que se mostró hoy: mañana, lo que falte se reprograma. */
export function guardarInstantanea(fecha: string, bloques: Bloque[]) {
  const previo = datos.instantaneas[fecha];
  if (previo && JSON.stringify(previo) === JSON.stringify(bloques)) return;
  actualizar((d) => {
    const todas = { ...d.instantaneas, [fecha]: bloques };
    const fechas = Object.keys(todas).sort();
    for (const f of fechas.slice(0, Math.max(0, fechas.length - 20))) delete todas[f];
    return { ...d, instantaneas: todas };
  });
}

export const alternarVista = (id: string) =>
  actualizar((d) => ({ ...d, vistas: d.vistas.includes(id) ? d.vistas.filter((x) => x !== id) : [...d.vistas, id].slice(-120) }));

/** Empieza un bloque: corre por tiempo y, al cumplirse, se marca solo. */
export function empezarBloque(clave: string, min: number, titulo: string, href: string) {
  actualizar((d) => ({ ...d, bloqueActivo: { clave, fin: Date.now() + min * 60_000, min, titulo, href } }));
}

export const cancelarBloque = () => actualizar((d) => ({ ...d, bloqueActivo: null }));

/** Marca como hecho el bloque en curso si ya pasó su tiempo. Devuelve el título si terminó. */
export function revisarBloqueActivo(ahora = Date.now()): string | null {
  const b = datos.bloqueActivo;
  if (!b || ahora < b.fin) return null;
  actualizar((d) =>
    marcarDia({
      ...d,
      bloqueActivo: null,
      bloquesHechos: d.bloquesHechos.includes(b.clave) ? d.bloquesHechos : [...d.bloquesHechos, b.clave].slice(-400),
    }),
  );
  return b.titulo;
}

/* ---------- Ajustes, metas y contenido propio ---------- */

export const guardarAjustes = (a: Partial<Ajustes>) => actualizar((d) => ({ ...d, ajustes: ajustesValidos({ ...d.ajustes, ...a }) }));

export const guardarMetaPromedio = (n: number) => actualizar((d) => ({ ...d, metaPromedio: Math.min(7, Math.max(4, Math.round(n * 10) / 10)) }));

export const terminarInicio = () => actualizar((d) => ({ ...d, inicio: true }));

export const alternarFavorita = (id: string) =>
  actualizar((d) => ({ ...d, favoritas: d.favoritas.includes(id) ? d.favoritas.filter((x) => x !== id) : [...d.favoritas, id].slice(-300) }));

export const reportarPregunta = (id: string, motivo: string) =>
  actualizar((d) => ({ ...d, reportes: [...d.reportes.filter((r) => r.id !== id), { id, fecha: hoyISO(), motivo: motivo.slice(0, 200) }].slice(-100) }));

export const quitarReporte = (id: string) => actualizar((d) => ({ ...d, reportes: d.reportes.filter((r) => r.id !== id) }));

export const agregarTarjetaPropia = (asig: string, frente: string, reverso: string) =>
  actualizar((d) => ({ ...d, tarjetasPropias: [...d.tarjetasPropias, { id: 'p' + nuevoId(), asig, frente: frente.slice(0, 300), reverso: reverso.slice(0, 600) }].slice(-300) }));

export const quitarTarjetaPropia = (id: string) =>
  actualizar((d) => {
    const { [id]: _, ...resto } = d.tarjetas;
    return { ...d, tarjetasPropias: d.tarjetasPropias.filter((t) => t.id !== id), tarjetas: resto };
  });

export function agregarPreguntasPropias(ps: Omit<Datos['preguntasPropias'][number], 'id'>[]) {
  actualizar((d) => ({ ...d, preguntasPropias: [...d.preguntasPropias, ...ps.map((p) => ({ ...p, id: 'q' + nuevoId() }))].slice(-300) }));
}

export const quitarPreguntaPropia = (id: string) =>
  actualizar((d) => ({ ...d, preguntasPropias: d.preguntasPropias.filter((p) => p.id !== id) }));

export const guardarApunte = (unidad: string, texto: string) =>
  actualizar((d) => {
    const { [unidad]: _, ...resto } = d.apuntes;
    return { ...d, apuntes: texto.trim() ? { ...resto, [unidad]: texto.slice(0, 8000) } : resto };
  });

export const agregarPremio = (p: Omit<Premio, 'id'>) =>
  actualizar((d) => ({ ...d, premios: [...d.premios, { ...p, id: nuevoId() }].slice(-30) }));

export const quitarPremio = (id: string) => actualizar((d) => ({ ...d, premios: d.premios.filter((p) => p.id !== id) }));

export const marcarPremioLogrado = (id: string) =>
  actualizar((d) => ({ ...d, premios: d.premios.map((p) => (p.id === id && !p.logrado ? { ...p, logrado: hoyISO() } : p)) }));

export const guardarHorario = (h: ClaseHorario[]) => actualizar((d) => ({ ...d, horario: h.slice(0, 80) }));

export const registrarDesafio = (fecha: string, ok: boolean) =>
  actualizar((d) => (d.desafios[fecha] !== undefined ? d : marcarDia({ ...d, desafios: { ...d.desafios, [fecha]: ok } })));

/** Estado completo actual (lectura, para respaldos y reportes). */
export const leerDatos = () => datos;
