/**
 * Problemas con números aleatorios, resueltos con el método de barras (estilo Singapur):
 * se dibuja el problema como barras de «unidades» y se razona de la barra a la ecuación.
 */
export interface Segmento {
  /** Ancho relativo (unidades de la barra). */
  u: number;
  texto: string;
}
export interface FilaBarra {
  etiqueta: string;
  segs: Segmento[];
  /** Llave bajo la fila, p. ej. el total. */
  llave?: string;
}
export type TipoProblema = 'razon' | 'diferencia' | 'porcentaje' | 'fracciones' | 'ecuacion' | 'pitagoras' | 'cilindro';
export interface Problema {
  tipo: TipoProblema;
  titulo: string;
  enunciado: string;
  filas: FilaBarra[];
  /** Pasos de la solución; pueden llevar fórmulas entre $…$ (KaTeX). */
  pasos: string[];
  respuesta: number;
  /** Texto que va después de la respuesta ("pesos", "cm"…). */
  sufijo: string;
  /** Cuántas cifras decimales se aceptan en la respuesta. */
  decimales: number;
}

export const TIPOS: { id: TipoProblema; nombre: string }[] = [
  { id: 'razon', nombre: 'Razones y reparto' },
  { id: 'diferencia', nombre: 'Comparar con barras' },
  { id: 'porcentaje', nombre: 'Porcentajes' },
  { id: 'fracciones', nombre: 'Fracciones de lo que queda' },
  { id: 'ecuacion', nombre: 'Ecuaciones' },
  { id: 'pitagoras', nombre: 'Teorema de Pitágoras' },
  { id: 'cilindro', nombre: 'Cilindro: área y volumen' },
];

export function rng(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOMBRES = ['Camila', 'Matías', 'Javiera', 'Benjamín', 'Antonia', 'Vicente', 'Fernanda', 'Tomás', 'Isidora', 'Joaquín', 'Florencia', 'Agustín'];
const peso = (n: number) => `$${n.toLocaleString('es-CL')}`;

type R = () => number;
const entre = (r: R, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const elegir = <T,>(r: R, xs: T[]): T => xs[Math.floor(r() * xs.length)];
function dos(r: R): [string, string] {
  const a = elegir(r, NOMBRES);
  let b = elegir(r, NOMBRES);
  while (b === a) b = elegir(r, NOMBRES);
  return [a, b];
}

const GENERADORES: Record<TipoProblema, (r: R) => Problema> = {
  razon(r) {
    const [A, B] = dos(r);
    const a = entre(r, 2, 5);
    let b = entre(r, 2, 7);
    if (b === a) b += 1;
    const u = entre(r, 4, 30) * 500;
    const total = (a + b) * u;
    return {
      tipo: 'razon',
      titulo: 'Razones y reparto',
      enunciado: `${A} y ${B} se reparten ${peso(total)} en la razón ${a} : ${b}. ¿Cuánto recibe ${B}?`,
      filas: [
        { etiqueta: A, segs: Array.from({ length: a }, () => ({ u: 1, texto: '1 u' })) },
        { etiqueta: B, segs: Array.from({ length: b }, () => ({ u: 1, texto: '1 u' })), llave: `Total ${peso(total)}` },
      ],
      pasos: [
        `Dibuja una barra de ${a} unidades para ${A} y otra de ${b} unidades para ${B}.`,
        `En total hay ${a} + ${b} = ${a + b} unidades.`,
        `Una unidad vale ${peso(total)} ÷ ${a + b} = ${peso(u)}.`,
        `${B} recibe ${b} unidades: ${b} × ${peso(u)} = ${peso(b * u)}.`,
      ],
      respuesta: b * u,
      sufijo: 'pesos',
      decimales: 0,
    };
  },
  diferencia(r) {
    const [A, B] = dos(r);
    const menor = entre(r, 8, 60) * 100;
    const dif = entre(r, 2, 15) * 100;
    const total = 2 * menor + dif;
    return {
      tipo: 'diferencia',
      titulo: 'Comparar con barras',
      enunciado: `${A} tiene ${peso(dif)} más que ${B}. Juntos tienen ${peso(total)}. ¿Cuánto tiene ${A}?`,
      filas: [
        { etiqueta: B, segs: [{ u: 3, texto: '?' }] },
        { etiqueta: A, segs: [{ u: 3, texto: '?' }, { u: 1, texto: peso(dif) }], llave: `Total ${peso(total)}` },
      ],
      pasos: [
        `La barra de ${A} es igual a la de ${B} más un trozo de ${peso(dif)}.`,
        `Si quitas ese trozo, quedan dos barras iguales: ${peso(total)} − ${peso(dif)} = ${peso(total - dif)}.`,
        `Cada barra igual vale ${peso(total - dif)} ÷ 2 = ${peso(menor)} (eso tiene ${B}).`,
        `${A} tiene ${peso(menor)} + ${peso(dif)} = ${peso(menor + dif)}.`,
      ],
      respuesta: menor + dif,
      sufijo: 'pesos',
      decimales: 0,
    };
  },
  porcentaje(r) {
    const [A] = dos(r);
    const desc = elegir(r, [10, 20, 25, 30, 40, 50]);
    const precio = entre(r, 5, 60) * 500; // múltiplo de 500: la rebaja siempre queda entera
    const rebaja = (precio * desc) / 100;
    return {
      tipo: 'porcentaje',
      titulo: 'Porcentajes',
      enunciado: `${A} compra una mochila que cuesta ${peso(precio)} con un ${desc} % de descuento. ¿Cuánto paga?`,
      filas: [
        { etiqueta: 'Precio', segs: [{ u: 100 - desc, texto: `paga ${100 - desc} %` }, { u: desc, texto: `rebaja ${desc} %` }], llave: `100 % = ${peso(precio)}` },
      ],
      pasos: [
        `El precio completo es el 100 % y la rebaja es el ${desc} %.`,
        `Calcula la rebaja: ${peso(precio)} × ${desc} ÷ 100 = ${peso(rebaja)}.`,
        `Paga lo que queda: ${peso(precio)} − ${peso(rebaja)} = ${peso(precio - rebaja)}.`,
        `Revisa: paga el ${100 - desc} %, o sea ${peso(precio)} × ${100 - desc} ÷ 100 = ${peso(precio - rebaja)}.`,
      ],
      respuesta: precio - rebaja,
      sufijo: 'pesos',
      decimales: 0,
    };
  },
  fracciones(r) {
    const [A] = dos(r);
    const parte = entre(r, 2, 30) * 100; // valor de 1 de las 5 partes iguales
    const total = 5 * parte;
    const quedan = 2 * parte;
    return {
      tipo: 'fracciones',
      titulo: 'Fracciones de lo que queda',
      enunciado: `${A} gastó 2/5 de su dinero en libros y después 1/3 de lo que le quedaba en un helado. Le quedaron ${peso(quedan)}. ¿Cuánto dinero tenía al comienzo?`,
      filas: [
        { etiqueta: 'Al inicio', segs: [{ u: 1, texto: 'libro' }, { u: 1, texto: 'libro' }, { u: 1, texto: '' }, { u: 1, texto: '' }, { u: 1, texto: '' }], llave: '5 partes iguales' },
        { etiqueta: 'Tras los libros', segs: [{ u: 1, texto: 'helado' }, { u: 1, texto: 'queda' }, { u: 1, texto: 'queda' }], llave: `quedan 2 partes = ${peso(quedan)}` },
      ],
      pasos: [
        'Divide el dinero en 5 partes iguales: en libros gastó 2 partes y le quedaron 3.',
        'De esas 3 partes gastó 1/3, o sea 1 parte, en el helado. Le quedaron 2 partes.',
        `Esas 2 partes valen ${peso(quedan)}, así que 1 parte vale ${peso(quedan)} ÷ 2 = ${peso(parte)}.`,
        `Al comienzo tenía las 5 partes: 5 × ${peso(parte)} = ${peso(total)}.`,
        `Revisa: 2/5 de ${peso(total)} = ${peso(2 * parte)}; quedan ${peso(3 * parte)}; 1/3 de eso = ${peso(parte)}; quedan ${peso(2 * parte)} ✓`,
      ],
      respuesta: total,
      sufijo: 'pesos',
      decimales: 0,
    };
  },
  ecuacion(r) {
    const a = entre(r, 2, 9);
    const x = entre(r, -9, 12) || 3;
    const b = entre(r, -15, 15) || 4;
    const c = a * x + b;
    const signo = b > 0 ? `+ ${b}` : `− ${-b}`;
    return {
      tipo: 'ecuacion',
      titulo: 'Ecuaciones',
      enunciado: `Resuelve la ecuación $${a}x ${signo} = ${c}$ y da el valor de $x$.`,
      filas: [
        { etiqueta: 'Barra', segs: [{ u: 3, texto: `${a}x` }, { u: 1, texto: `${b}` }], llave: `Total ${c}` },
      ],
      pasos: [
        `Quita ${b > 0 ? b : `(${b})`} a ambos lados para dejar sola la parte con $x$: $${a}x = ${c} ${b > 0 ? `- ${b}` : `+ ${-b}`} = ${c - b}$.`,
        `Divide ambos lados por ${a}: $x = ${c - b} \\div ${a} = ${x}$.`,
        `Comprueba: $${a} \\times ${x < 0 ? `(${x})` : x} ${signo} = ${a * x} ${signo} = ${c}$ ✓`,
      ],
      respuesta: x,
      sufijo: '',
      decimales: 0,
    };
  },
  pitagoras(r) {
    const [a, b, c] = elegir(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]);
    const k = entre(r, 1, 6);
    const buscaHipotenusa = r() < 0.5;
    const [A, B, C] = [a * k, b * k, c * k];
    return {
      tipo: 'pitagoras',
      titulo: 'Teorema de Pitágoras',
      enunciado: buscaHipotenusa
        ? `Un triángulo rectángulo tiene catetos de ${A} cm y ${B} cm. ¿Cuánto mide su hipotenusa?`
        : `En un triángulo rectángulo la hipotenusa mide ${C} cm y un cateto mide ${A} cm. ¿Cuánto mide el otro cateto?`,
      filas: [],
      pasos: buscaHipotenusa
        ? [`Usa $c^2 = a^2 + b^2$.`, `$c^2 = ${A}^2 + ${B}^2 = ${A * A} + ${B * B} = ${A * A + B * B}$.`, `$c = \\sqrt{${A * A + B * B}} = ${C}$ cm.`]
        : [`Usa $b^2 = c^2 - a^2$ (la hipotenusa $c$ es el lado más largo).`, `$b^2 = ${C}^2 - ${A}^2 = ${C * C} - ${A * A} = ${C * C - A * A}$.`, `$b = \\sqrt{${C * C - A * A}} = ${B}$ cm.`],
      respuesta: buscaHipotenusa ? C : B,
      sufijo: 'cm',
      decimales: 0,
    };
  },
  cilindro(r) {
    const radio = entre(r, 2, 10);
    const h = entre(r, 3, 15);
    const pideVolumen = r() < 0.5;
    const pi = 3.14;
    const volumen = Math.round(pi * radio * radio * h * 100) / 100;
    const area = Math.round(2 * pi * radio * (radio + h) * 100) / 100;
    return {
      tipo: 'cilindro',
      titulo: 'Cilindro: área y volumen',
      enunciado: `Un tarro cilíndrico tiene radio ${radio} cm y altura ${h} cm. Usa $\\pi \\approx 3{,}14$. ¿Cuál es su ${pideVolumen ? 'volumen en cm³' : 'área total en cm²'}?`,
      filas: [],
      pasos: pideVolumen
        ? [`El volumen es el área de la base por la altura: $V = \\pi r^2 h$.`, `$V = 3{,}14 \\times ${radio}^2 \\times ${h} = 3{,}14 \\times ${radio * radio} \\times ${h}$.`, `$V = ${volumen.toLocaleString('es-CL')}$ cm³.`]
        : [`El área total es dos bases más el manto: $A = 2\\pi r (r + h)$.`, `$A = 2 \\times 3{,}14 \\times ${radio} \\times (${radio} + ${h}) = 2 \\times 3{,}14 \\times ${radio} \\times ${radio + h}$.`, `$A = ${area.toLocaleString('es-CL')}$ cm².`],
      respuesta: pideVolumen ? volumen : area,
      sufijo: pideVolumen ? 'cm³' : 'cm²',
      decimales: 2,
    };
  },
};

/** Genera el problema de un tipo para una semilla (misma semilla, mismo problema). */
export const generarProblema = (tipo: TipoProblema, semilla: number): Problema => GENERADORES[tipo](rng(semilla));

/** Acepta coma o punto decimal y redondea a los decimales del problema. */
export function respuestaDeProblema(texto: string, p: Pick<Problema, 'respuesta' | 'decimales'>): boolean {
  const t = texto.replace(/\s/g, '');
  const normal = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t;
  const n = normal === '' ? NaN : Number(normal);
  if (!Number.isFinite(n)) return false;
  const f = 10 ** p.decimales;
  return Math.round(n * f) / f === Math.round(p.respuesta * f) / f;
}
