import type { Asignatura, AsignaturaRaw, Desarrollo, Pregunta, Tarjeta, Unidad } from '../tipos.ts';
import { habilidadDe, nivelDe } from '../lib/clasificar.ts';
import { matematica } from './matematica.ts';
import { lenguaje } from './lenguaje.ts';
import { historia } from './historia.ts';
import { biologia } from './biologia.ts';
import { quimicafisica } from './quimicafisica.ts';
import { ingles } from './ingles.ts';
import { formacion } from './formacion.ts';
import { EXTRAS } from './extras.ts';
import { PREGUNTAS_EXTRA } from './preguntas-extra.ts';

function armar(raw: AsignaturaRaw): Asignatura {
  const unidades: Unidad[] = raw.unidades.map((u, i) => {
    const id = `${raw.id}-${i + 1}`;
    const preguntas: Pregunta[] = [...u.q, ...(PREGUNTAS_EXTRA[id] ?? [])].map(([enunciado, opciones, correcta, explicacion, nv, hab], j) => {
      const habilidad = hab ?? habilidadDe(enunciado);
      return {
        id: `${id}-q${j + 1}`,
        asig: raw.id,
        unidad: id,
        enunciado,
        opciones,
        correcta,
        explicacion,
        habilidad,
        nivel: nv ?? nivelDe(enunciado, habilidad),
      };
    });
    const extra = EXTRAS[id];
    const desarrollo: Desarrollo[] = (u.d ?? extra?.d ?? []).map(([enunciado, puntos], j) => ({ id: `${id}-d${j + 1}`, asig: raw.id, unidad: id, enunciado, puntos }));
    const tarjetas: Tarjeta[] = u.f.map(([frente, reverso], j) => ({
      id: `${id}-f${j + 1}`,
      asig: raw.id,
      unidad: id,
      frente,
      reverso,
    }));
    return { id, asig: raw.id, titulo: u.titulo, resumen: u.resumen, preguntas, tarjetas, desarrollo, mapa: u.mapa ?? extra?.mapa };
  });
  return { id: raw.id, nombre: raw.nombre, color: raw.color, unidades };
}

/** Banco de estudio. Para sumar una asignatura: crear su archivo y agregarlo aquí. */
export const ASIGNATURAS: Asignatura[] = [matematica, lenguaje, historia, biologia, quimicafisica, ingles, formacion].map(armar);

export const asignatura = (id: string) => ASIGNATURAS.find((a) => a.id === id);
export const unidad = (id: string) => ASIGNATURAS.flatMap((a) => a.unidades).find((u) => u.id === id);
export const TODAS_PREGUNTAS: Pregunta[] = ASIGNATURAS.flatMap((a) => a.unidades.flatMap((u) => u.preguntas));
export const TODAS_TARJETAS: Tarjeta[] = ASIGNATURAS.flatMap((a) => a.unidades.flatMap((u) => u.tarjetas));
export const TODOS_DESARROLLO: Desarrollo[] = ASIGNATURAS.flatMap((a) => a.unidades.flatMap((u) => u.desarrollo));
