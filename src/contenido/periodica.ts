const NOMBRES =
  'H Hidrógeno,He Helio,Li Litio,Be Berilio,B Boro,C Carbono,N Nitrógeno,O Oxígeno,F Flúor,Ne Neón,Na Sodio,Mg Magnesio,Al Aluminio,Si Silicio,P Fósforo,S Azufre,Cl Cloro,Ar Argón,K Potasio,Ca Calcio,Sc Escandio,Ti Titanio,V Vanadio,Cr Cromo,Mn Manganeso,Fe Hierro,Co Cobalto,Ni Níquel,Cu Cobre,Zn Zinc,Ga Galio,Ge Germanio,As Arsénico,Se Selenio,Br Bromo,Kr Kriptón,Rb Rubidio,Sr Estroncio,Y Itrio,Zr Circonio,Nb Niobio,Mo Molibdeno,Tc Tecnecio,Ru Rutenio,Rh Rodio,Pd Paladio,Ag Plata,Cd Cadmio,In Indio,Sn Estaño,Sb Antimonio,Te Telurio,I Yodo,Xe Xenón,Cs Cesio,Ba Bario,La Lantano,Ce Cerio,Pr Praseodimio,Nd Neodimio,Pm Prometio,Sm Samario,Eu Europio,Gd Gadolinio,Tb Terbio,Dy Disprosio,Ho Holmio,Er Erbio,Tm Tulio,Yb Iterbio,Lu Lutecio,Hf Hafnio,Ta Tántalo,W Wolframio,Re Renio,Os Osmio,Ir Iridio,Pt Platino,Au Oro,Hg Mercurio,Tl Talio,Pb Plomo,Bi Bismuto,Po Polonio,At Astato,Rn Radón,Fr Francio,Ra Radio,Ac Actinio,Th Torio,Pa Protactinio,U Uranio,Np Neptunio,Pu Plutonio,Am Americio,Cm Curio,Bk Berkelio,Cf Californio,Es Einstenio,Fm Fermio,Md Mendelevio,No Nobelio,Lr Lawrencio,Rf Rutherfordio,Db Dubnio,Sg Seaborgio,Bh Bohrio,Hs Hasio,Mt Meitnerio,Ds Darmstatio,Rg Roentgenio,Cn Copernicio,Nh Nihonio,Fl Flerovio,Mc Moscovio,Lv Livermorio,Ts Teneso,Og Oganesón';

export type Categoria = 'alcalino' | 'alcalinoterreo' | 'transicion' | 'postransicion' | 'metaloide' | 'nometal' | 'halogeno' | 'noble' | 'lantanido' | 'actinido';
export const NOMBRE_CATEGORIA: Record<Categoria, string> = {
  alcalino: 'Metal alcalino',
  alcalinoterreo: 'Metal alcalinotérreo',
  transicion: 'Metal de transición',
  postransicion: 'Metal postransición',
  metaloide: 'Metaloide',
  nometal: 'No metal',
  halogeno: 'Halógeno',
  noble: 'Gas noble',
  lantanido: 'Lantánido',
  actinido: 'Actínido',
};

export interface Elemento {
  z: number;
  simbolo: string;
  nombre: string;
  categoria: Categoria;
  periodo: number;
  /** Columna 1–18 en la tabla (las filas de lantánidos y actínidos usan 3–17). */
  columna: number;
  /** Fila donde se dibuja (1–7; 9 y 10 para lantánidos y actínidos). */
  fila: number;
  /** Grupo IUPAC 1–18, o null para lantánidos y actínidos. */
  grupo: number | null;
}

const POSTRANSICION = new Set([13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116]);
const METALOIDE = new Set([5, 14, 32, 33, 51, 52]);
const NOMETAL = new Set([1, 6, 7, 8, 15, 16, 34]);
const HALOGENO = new Set([9, 17, 35, 53, 85, 117]);
const NOBLE = new Set([2, 10, 18, 36, 54, 86, 118]);

function categoria(z: number, grupo: number | null): Categoria {
  if (z >= 57 && z <= 71) return 'lantanido';
  if (z >= 89 && z <= 103) return 'actinido';
  if (NOBLE.has(z)) return 'noble';
  if (HALOGENO.has(z)) return 'halogeno';
  if (NOMETAL.has(z)) return 'nometal';
  if (METALOIDE.has(z)) return 'metaloide';
  if (POSTRANSICION.has(z)) return 'postransicion';
  if (grupo === 1) return 'alcalino';
  if (grupo === 2) return 'alcalinoterreo';
  return 'transicion';
}

/** Posición (periodo y grupo) a partir del número atómico. */
function posicion(z: number): { periodo: number; grupo: number | null; columna: number; fila: number } {
  if (z === 1) return { periodo: 1, grupo: 1, columna: 1, fila: 1 };
  if (z === 2) return { periodo: 1, grupo: 18, columna: 18, fila: 1 };
  if (z <= 10) return { periodo: 2, grupo: z <= 4 ? z - 2 : z + 8, columna: z <= 4 ? z - 2 : z + 8, fila: 2 };
  if (z <= 18) return { periodo: 3, grupo: z <= 12 ? z - 10 : z, columna: z <= 12 ? z - 10 : z, fila: 3 };
  if (z <= 36) return { periodo: 4, grupo: z - 18, columna: z - 18, fila: 4 };
  if (z <= 54) return { periodo: 5, grupo: z - 36, columna: z - 36, fila: 5 };
  if (z <= 86) {
    if (z >= 57 && z <= 71) return { periodo: 6, grupo: null, columna: z - 57 + 3, fila: 9 };
    const g = z <= 56 ? z - 54 : z - 68;
    return { periodo: 6, grupo: g, columna: g, fila: 6 };
  }
  if (z >= 89 && z <= 103) return { periodo: 7, grupo: null, columna: z - 89 + 3, fila: 10 };
  const g = z <= 88 ? z - 86 : z - 100;
  return { periodo: 7, grupo: g, columna: g, fila: 7 };
}

export const ELEMENTOS: Elemento[] = NOMBRES.split(',').map((s, i) => {
  const z = i + 1;
  const [simbolo, ...resto] = s.split(' ');
  const p = posicion(z);
  return { z, simbolo, nombre: resto.join(' '), categoria: categoria(z, p.grupo), ...p };
});
