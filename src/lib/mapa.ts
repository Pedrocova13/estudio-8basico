import type { MapaRaw } from '../tipos.ts';

/** Parte un texto en líneas de hasta `ancho` caracteres (máx. `maxLineas`; lo que sobra se corta con «…»). */
export function envolver(texto: string, ancho: number, maxLineas = 3): string[] {
  const lineas: string[] = [];
  let actual = '';
  for (const palabra of texto.split(/\s+/).filter(Boolean)) {
    if (actual && (actual + ' ' + palabra).length > ancho) {
      lineas.push(actual);
      actual = palabra;
    } else actual = actual ? `${actual} ${palabra}` : palabra;
  }
  if (actual) lineas.push(actual);
  if (lineas.length > maxLineas) {
    const resto = lineas.slice(0, maxLineas);
    resto[maxLineas - 1] = resto[maxLineas - 1].replace(/\s*\S{0,3}$/, '') + '…';
    return resto;
  }
  return lineas;
}

export interface NodoMapa {
  x: number;
  y: number;
  w: number;
  h: number;
  lineas: string[];
}
export interface RamaMapa {
  rama: NodoMapa;
  ideas: NodoMapa[];
  lado: 1 | -1;
  color: number;
}
export interface DisposicionMapa {
  ancho: number;
  alto: number;
  centro: NodoMapa;
  ramas: RamaMapa[];
}

const W_CENTRO = 170, W_RAMA = 130, W_IDEA = 150, H_LINEA = 15, SEP = 12, SEP_RAMA = 26, GAP = 30;

/** Mapa radial: el tema al centro, las ramas a izquierda y derecha, y las ideas de cada rama hacia afuera. */
export function disponer(m: MapaRaw): DisposicionMapa {
  const medio = W_CENTRO / 2 + GAP + W_RAMA + GAP + W_IDEA + 10; // del centro al borde
  const ancho = medio * 2;
  const alturaNodo = (lineas: string[]) => lineas.length * H_LINEA + 14;

  const preparadas = m.ramas.map(([titulo, ...ideas], k) => {
    const rama = envolver(titulo, 18, 3);
    const lin = ideas.map((t) => envolver(t, 24, 3));
    const hIdeas = lin.reduce((s, l) => s + alturaNodo(l), 0) + Math.max(0, lin.length - 1) * SEP;
    return { rama, lin, alto: Math.max(hIdeas, alturaNodo(rama)), k, lado: (k % 2 === 0 ? 1 : -1) as 1 | -1 };
  });
  const altoLado = (lado: 1 | -1) => {
    const ps = preparadas.filter((p) => p.lado === lado);
    return ps.reduce((s, p) => s + p.alto, 0) + Math.max(0, ps.length - 1) * SEP_RAMA;
  };
  const alto = Math.max(altoLado(1), altoLado(-1), 120) + 40;
  const cy = alto / 2;
  const cx = ancho / 2;
  const lineasCentro = envolver(m.centro, 20, 3);
  const centro: NodoMapa = { x: cx - W_CENTRO / 2, y: cy - alturaNodo(lineasCentro) / 2 - 4, w: W_CENTRO, h: alturaNodo(lineasCentro) + 8, lineas: lineasCentro };

  const ramas: RamaMapa[] = [];
  for (const lado of [1, -1] as const) {
    const ps = preparadas.filter((p) => p.lado === lado);
    let y = cy - altoLado(lado) / 2;
    for (const p of ps) {
      const yc = y + p.alto / 2;
      const xr = lado === 1 ? cx + W_CENTRO / 2 + GAP : cx - W_CENTRO / 2 - GAP - W_RAMA;
      const hr = alturaNodo(p.rama);
      const rama: NodoMapa = { x: xr, y: yc - hr / 2, w: W_RAMA, h: hr, lineas: p.rama };
      let yi = yc - (p.lin.reduce((s, l) => s + alturaNodo(l), 0) + Math.max(0, p.lin.length - 1) * SEP) / 2;
      const ideas = p.lin.map((l) => {
        const h = alturaNodo(l);
        const xi = lado === 1 ? xr + W_RAMA + GAP : xr - GAP - W_IDEA;
        const n: NodoMapa = { x: xi, y: yi, w: W_IDEA, h, lineas: l };
        yi += h + SEP;
        return n;
      });
      ramas.push({ rama, ideas, lado, color: p.k });
      y += p.alto + SEP_RAMA;
    }
  }
  return { ancho, alto, centro, ramas };
}
