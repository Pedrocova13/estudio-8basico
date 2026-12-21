/** Asignaturas del colegio (las del Classroom de 7°B) con su color. Solo algunas tienen banco de estudio. */
export const META: Record<string, { nombre: string; color: string }> = {
  mat: { nombre: 'Matemática', color: '#2F5D9E' },
  len: { nombre: 'Lenguaje', color: '#B4533C' },
  his: { nombre: 'Historia', color: '#9A7421' },
  bio: { nombre: 'Biología', color: '#3E7C4F' },
  qf: { nombre: 'Química y Física', color: '#6B4FA0' },
  ing: { nombre: 'Inglés', color: '#1F7A80' },
  art: { nombre: 'Artes Visuales', color: '#B0487A' },
  hum: { nombre: 'Humanismo Cristiano', color: '#7A6A52' },
  rel: { nombre: 'Formación Cristiana', color: '#7A6A52' },
  jef: { nombre: 'Jefatura', color: '#5E6B73' },
  otra: { nombre: 'Otra', color: '#5E6B73' },
};

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const REGLAS: [string, RegExp][] = [
  ['mat', /matem/],
  ['len', /lengua|literat/],
  ['his', /histor|geograf|sociales/],
  ['bio', /biolog|tecnolog|ciencias nat/],
  ['qf', /quimic|fisic/],
  ['ing', /english|ingles/],
  ['art', /\barte/],
  ['rel', /religi|antropolog|formaci|humanis/],
  ['jef', /jefatur|orientaci/],
];

/** Deduce la asignatura a partir de un texto libre ("8°B - Matemática", "mate", "history"). */
export function idPorNombre(texto: string): string {
  const t = sinTildes(texto);
  return REGLAS.find(([, re]) => re.test(t))?.[0] ?? 'otra';
}

export const colorDe = (id: string) => (META[id] ?? META.otra).color;
export const nombreDe = (id: string) => (META[id] ?? META.otra).nombre;
