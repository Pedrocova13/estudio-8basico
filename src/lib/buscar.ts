import type { Asignatura, Evaluacion } from '../tipos.ts';
import { nombreDe } from './asignaturas.ts';

/** Elemento publicado en Classroom (tarea o material), ya con su asignatura. */
export interface ElementoClassroom {
  tipo: 'tarea' | 'material';
  titulo: string;
  tema: string;
  fecha?: string;
  asig: string;
}

export type TipoResultado = 'titulo' | 'resumen' | 'tarjeta' | 'pregunta' | 'evaluacion' | 'tarea' | 'material';

export interface Resultado {
  tipo: TipoResultado;
  /** Texto a mostrar (ya recortado alrededor de la coincidencia). */
  texto: string;
  /** Reverso de una tarjeta, o fecha/tema de lo de Classroom. */
  detalle?: string;
  puntaje: number;
}

export interface Grupo {
  clave: string;
  asig: string;
  /** Título de la unidad, o 'Calendario y Classroom'. */
  titulo: string;
  /** Destino: unidad (#/estudiar/<asig>/<unidad>) o calendario. */
  enlace: string;
  items: Resultado[];
  /** Coincidencias totales (items puede estar recortado). */
  total: number;
  mejor: number;
}

/** Puntaje base por tipo: título de unidad > resumen > tarjeta > pregunta. */
const BASE: Record<TipoResultado, number> = {
  titulo: 100, evaluacion: 90, tarea: 80, resumen: 70, material: 60, tarjeta: 50, pregunta: 30,
};

/**
 * Minúsculas y sin tildes, conservando el largo (para poder resaltar sobre el texto original).
 * shortcut: la ñ cuenta como n, igual que en asignaturas.ts; separarlas pide una tabla propia.
 */
export function normalizar(s: string): string {
  let out = '';
  for (const ch of s.normalize('NFC')) {
    const n = ch.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    out += n.length === ch.length ? n : ch;
  }
  return out;
}

/** Palabras de la consulta (únicas, sin tildes); las de 1 letra se ignoran. */
export const palabrasDe = (q: string) => [...new Set(normalizar(q).split(/\s+/).filter((p) => p.length >= 2))];

const contiene = (texto: string, palabras: string[]) => {
  const n = normalizar(texto);
  return palabras.filter((p) => n.includes(p)).length;
};

/** Divide un texto en trozos con/sin coincidencia, para pintar <mark>. */
export function partirResaltado(texto: string, palabras: string[]): { t: string; m: boolean }[] {
  const n = normalizar(texto);
  const marca = new Array<boolean>(texto.length).fill(false);
  for (const p of palabras) {
    for (let i = n.indexOf(p); i !== -1; i = n.indexOf(p, i + 1)) marca.fill(true, i, i + p.length);
  }
  const trozos: { t: string; m: boolean }[] = [];
  for (let i = 0; i < texto.length; i++) {
    const ult = trozos.at(-1);
    if (ult && ult.m === marca[i]) ult.t += texto[i];
    else trozos.push({ t: texto[i], m: marca[i] });
  }
  return trozos;
}

/** Recorta a ~`max` caracteres alrededor de la primera coincidencia. */
export function recortar(texto: string, palabras: string[], max = 140): string {
  if (texto.length <= max) return texto;
  const n = normalizar(texto);
  const pos = palabras.map((p) => n.indexOf(p)).filter((i) => i >= 0);
  const ini = Math.max(0, (pos.length ? Math.min(...pos) : 0) - 30);
  const fin = Math.min(texto.length, ini + max);
  return `${ini > 0 ? '…' : ''}${texto.slice(ini, fin).trim()}${fin < texto.length ? '…' : ''}`;
}

/** Campo con más palabras de la consulta (el primero si empatan). */
const mejorCampo = (campos: string[], palabras: string[]) =>
  campos.reduce((m, c) => (contiene(c, palabras) > contiene(m, palabras) ? c : m), campos[0]);

const sinVineta = (l: string) => (l.startsWith('• ') ? l.slice(2) : l);

/**
 * Busca en unidades (título, resumen, tarjetas, preguntas), evaluaciones y Classroom.
 * Todas las palabras deben aparecer (en cualquier campo del mismo elemento). Devuelve grupos por unidad
 * ordenados por su mejor coincidencia; lo del calendario va en un grupo aparte.
 */
export function buscar(
  q: string,
  asigs: Asignatura[],
  evs: Evaluacion[] = [],
  classroom: ElementoClassroom[] = [],
  maxPorGrupo = 8,
): Grupo[] {
  const palabras = palabrasDe(q);
  if (palabras.length === 0) return [];
  const frase = normalizar(q).trim().replace(/\s+/g, ' ');
  const todas = (campos: string[]) => contiene(campos.join(' \n '), palabras) === palabras.length;
  // Frase exacta suma un poco para desempatar dentro del mismo tipo.
  const bono = (campos: string[]) => (palabras.length > 1 && normalizar(campos.join(' ')).includes(frase) ? 5 : 0);

  const grupos: Grupo[] = [];
  const cerrar = (g: Grupo) => {
    g.items.sort((a, b) => b.puntaje - a.puntaje);
    g.total = g.items.length;
    g.mejor = g.items[0]?.puntaje ?? 0;
    g.items = g.items.slice(0, maxPorGrupo);
    if (g.total > 0) grupos.push(g);
  };

  for (const a of asigs) {
    for (const u of a.unidades) {
      const g: Grupo = { clave: u.id, asig: a.id, titulo: u.titulo, enlace: `#/estudiar/${a.id}/${u.id}`, items: [], total: 0, mejor: 0 };
      // El nombre de la asignatura cuenta para el título: "matemática" encuentra sus unidades.
      if (todas([a.nombre, u.titulo])) {
        g.items.push({ tipo: 'titulo', texto: u.titulo, puntaje: BASE.titulo + bono([u.titulo]) });
      }
      for (const l of u.resumen) {
        if (todas([l])) g.items.push({ tipo: 'resumen', texto: recortar(sinVineta(l), palabras), puntaje: BASE.resumen + bono([l]) });
      }
      for (const t of u.tarjetas) {
        if (todas([t.frente, t.reverso])) {
          g.items.push({ tipo: 'tarjeta', texto: recortar(t.frente, palabras), detalle: recortar(t.reverso, palabras), puntaje: BASE.tarjeta + bono([t.frente, t.reverso]) });
        }
      }
      for (const p of u.preguntas) {
        const campos = [p.enunciado, ...p.opciones, p.explicacion];
        if (todas(campos)) {
          g.items.push({ tipo: 'pregunta', texto: recortar(mejorCampo(campos, palabras), palabras), puntaje: BASE.pregunta + bono(campos) });
        }
      }
      cerrar(g);
    }
  }

  const cal: Grupo = { clave: 'calendario', asig: 'otra', titulo: 'Calendario y Classroom', enlace: '#/calendario', items: [], total: 0, mejor: 0 };
  for (const e of evs) {
    const campos = [e.titulo, e.contenidos ?? '', nombreDe(e.asig)];
    if (todas(campos)) {
      cal.items.push({ tipo: 'evaluacion', texto: `${e.titulo} (${nombreDe(e.asig)})`, detalle: `${e.fecha}${e.contenidos ? ` · ${recortar(e.contenidos, palabras, 90)}` : ''}`, puntaje: BASE.evaluacion + bono(campos) });
    }
  }
  for (const c of classroom) {
    const campos = [c.titulo, c.tema, nombreDe(c.asig)];
    if (todas(campos)) {
      cal.items.push({ tipo: c.tipo, texto: `${c.titulo} (${nombreDe(c.asig)})`, detalle: [c.fecha, c.tema].filter(Boolean).join(' · '), puntaje: BASE[c.tipo] + bono(campos) });
    }
  }
  cerrar(cal);

  return grupos.sort((a, b) => b.mejor - a.mejor || a.titulo.localeCompare(b.titulo));
}
