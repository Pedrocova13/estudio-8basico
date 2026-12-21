import { useMemo, useState } from 'react';
import { Pantalla } from '../ui.tsx';
import { registrarRespuesta } from '../estado.ts';
import { GLOSARIO } from '../contenido/glosario.ts';
import { FORMULAS } from '../contenido/formulas.ts';
import { LINEA } from '../contenido/historia-linea.ts';
import { ELEMENTOS, NOMBRE_CATEGORIA, type Categoria, type Elemento } from '../contenido/periodica.ts';
import { LECTURAS } from '../contenido/lectura.ts';
import { nombreDe, colorDe } from '../lib/asignaturas.ts';
import { mezclar } from '../lib/nota.ts';
import { Tex } from './Tex.tsx';
import { Problemas } from './Problemas.tsx';
import { Fisica } from './Fisica.tsx';
import { ListeningLista, Pronunciacion } from './Listening.tsx';

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const MENU: { id: string; titulo: string; texto: string }[] = [
  { id: 'problemas', titulo: 'Problemas con barras', texto: 'Matemática estilo Singapur, con números nuevos cada vez y solución paso a paso.' },
  { id: 'formulas', titulo: 'Hoja de fórmulas', texto: 'Matemática, Física y Química en una hoja que puedes imprimir.' },
  { id: 'glosario', titulo: 'Glosario', texto: 'Términos de todas las asignaturas, con búsqueda.' },
  { id: 'periodica', titulo: 'Tabla periódica', texto: 'Los 118 elementos: toca uno para ver su ficha.' },
  { id: 'fisica', titulo: 'Simulaciones de Física', texto: 'Plano inclinado con roce, circuitos y proyectiles, con retos.' },
  { id: 'listening', titulo: 'Listening (estilo Cambridge)', texto: 'Comprensión auditiva con voz del dispositivo y audios propios.' },
  { id: 'pronunciacion', titulo: 'Pronunciación en inglés', texto: 'Escucha y repite palabras difíciles.' },
  { id: 'lectura', titulo: 'Comprensión lectora', texto: 'Cuentos, textos informativos y un poema, con preguntas de tres niveles.' },
  { id: 'tiempo', titulo: 'Línea de tiempo de Historia', texto: 'De la peste negra a la independencia de Chile.' },
  { id: 'regiones', titulo: 'Regiones de Chile en orden', texto: 'Ordénalas de norte a sur.' },
];

function Glosario() {
  const [q, setQ] = useState('');
  const t = sinTildes(q.trim());
  const lista = GLOSARIO.filter(([a, termino, def]) => !t || sinTildes(`${termino} ${def} ${nombreDe(a)}`).includes(t));
  return (
    <Pantalla titulo="Glosario" atras="#/herramientas">
      <label className="formulario"><span className="mini">Buscar un término</span><input className="campo" type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <p className="mini" aria-live="polite">{lista.length} término{lista.length === 1 ? '' : 's'}</p>
      <ul className="tarjetas-lista">
        {lista.map(([a, termino, def]) => (
          <li key={termino} className="tarjeta asig" style={{ ['--c' as string]: colorDe(a) }}>
            <strong>{termino}</strong><span className="mini">{nombreDe(a)}</span>
            <p>{def}</p>
          </li>
        ))}
      </ul>
    </Pantalla>
  );
}

function Formulas() {
  const grupos = [...new Set(FORMULAS.map((f) => f[0]))];
  return (
    <Pantalla titulo="Hoja de fórmulas" atras="#/herramientas" acciones={<button className="btn chico secundario no-imprimir" onClick={() => window.print()}>Imprimir</button>}>
      {grupos.map((a) => (
        <section key={a} className="tarjeta">
          <h2>{nombreDe(a)}</h2>
          {FORMULAS.filter((f) => f[0] === a).map(([, tema, tex, nota], k) => (
            <div key={k} className="formula">
              <span className="mini">{tema}</span>
              <Tex s={tex} bloque />
              <span className="nota-texto">{nota}</span>
            </div>
          ))}
        </section>
      ))}
    </Pantalla>
  );
}

const COLOR_CAT: Record<Categoria, string> = {
  alcalino: '#C0392B', alcalinoterreo: '#D68910', transicion: '#2E86C1', postransicion: '#7D8A8F', metaloide: '#17A589',
  nometal: '#3E7C4F', halogeno: '#8E44AD', noble: '#B03A8F', lantanido: '#B7791F', actinido: '#8B5E34',
};

function Periodica() {
  const [sel, setSel] = useState<Elemento>(ELEMENTOS[0]);
  const [filtro, setFiltro] = useState<Categoria | null>(null);
  return (
    <Pantalla titulo="Tabla periódica" atras="#/herramientas" ancha>
      <section className="tarjeta" aria-live="polite">
        <p className="mini">N.º atómico {sel.z}</p>
        <h2>{sel.nombre} <span lang="en">({sel.simbolo})</span></h2>
        <p>{NOMBRE_CATEGORIA[sel.categoria]} · periodo {sel.periodo}{sel.grupo ? ` · grupo ${sel.grupo}` : ''}</p>
        <p className="nota-texto">El número atómico es la cantidad de protones. El periodo es la fila (niveles de energía) y el grupo, la columna (comportamiento parecido).</p>
      </section>
      <div className="leyenda" role="group" aria-label="Filtrar por familia">
        {(Object.keys(NOMBRE_CATEGORIA) as Categoria[]).map((c) => (
          <button key={c} style={{ ['--c' as string]: COLOR_CAT[c] }} aria-pressed={filtro === c} onClick={() => setFiltro(filtro === c ? null : c)}>{NOMBRE_CATEGORIA[c]}</button>
        ))}
      </div>
      <div className="desplazable">
        <div className="tabla-periodica" role="group" aria-label="Elementos">
          {ELEMENTOS.map((e) => (
            <button key={e.z} aria-label={`${e.nombre}, número ${e.z}`} aria-pressed={sel.z === e.z} className={filtro && filtro !== e.categoria ? 'atenuado' : ''} style={{ ['--c' as string]: COLOR_CAT[e.categoria], gridColumn: e.columna, gridRow: e.fila + (e.fila >= 9 ? 1 : 0) }} onClick={() => setSel(e)}>
              <small>{e.z}</small>{e.simbolo}
            </button>
          ))}
        </div>
      </div>
    </Pantalla>
  );
}

function Tiempo() {
  return (
    <Pantalla titulo="Línea de tiempo" atras="#/herramientas">
      <ol className="linea-tiempo">
        {LINEA.map((e) => (
          <li key={e.anio + e.hecho}>
            <span className="anio">{e.aprox ? 'c. ' : ''}{e.anio}</span> <span className="chip">{e.ambito}</span>
            <p>{e.hecho}</p>
          </li>
        ))}
      </ol>
    </Pantalla>
  );
}

const REGIONES = ['Arica y Parinacota', 'Tarapacá', 'Antofagasta', 'Atacama', 'Coquimbo', 'Valparaíso', 'Metropolitana de Santiago', 'Libertador General Bernardo O’Higgins', 'Maule', 'Ñuble', 'Biobío', 'La Araucanía', 'Los Ríos', 'Los Lagos', 'Aysén', 'Magallanes y de la Antártica Chilena'];

function Regiones() {
  const [ronda, setRonda] = useState(0);
  const reto = useMemo(() => {
    void ronda;
    const idx = mezclar(REGIONES.map((_, i) => i)).slice(0, 6).sort((a, b) => a - b);
    return { orden: idx, mezcla: mezclar(idx) };
  }, [ronda]);
  const [elegidas, setElegidas] = useState<number[]>([]);
  const listo = elegidas.length === reto.orden.length;
  const bien = listo && elegidas.every((v, i) => v === reto.orden[i]);
  const otra = () => { setRonda((r) => r + 1); setElegidas([]); };
  return (
    <Pantalla titulo="Regiones de Chile" atras="#/herramientas">
      <p className="nota-texto">Toca las regiones de <strong>norte a sur</strong>, una por una.</p>
      <div className="fila" role="group" aria-label="Regiones">
        {reto.mezcla.map((i) => {
          const pos = elegidas.indexOf(i);
          return <button key={i} className={`btn ${pos >= 0 ? '' : 'secundario'}`} disabled={pos >= 0 || listo} onClick={() => setElegidas((e) => [...e, i])}>{pos >= 0 ? `${pos + 1}. ` : ''}{REGIONES[i]}</button>;
        })}
      </div>
      {listo && (
        <section className="tarjeta centro" role="status">
          <p className={bien ? 'ok' : 'mal'}>{bien ? 'Correcto: el orden es perfecto.' : 'No es ese orden.'}</p>
          {!bien && <p className="nota-texto">Orden correcto: {reto.orden.map((i) => REGIONES[i]).join(' → ')}</p>}
          <button className="btn" onClick={() => { registrarRespuesta(`reg|${ronda}`, bien, true); otra(); }}>Otra ronda</button>
        </section>
      )}
      {!listo && elegidas.length > 0 && <button className="btn secundario" onClick={() => setElegidas([])}>Empezar de nuevo</button>}
    </Pantalla>
  );
}

function Lectura({ id }: { id?: string }) {
  const t = LECTURAS.find((x) => x.id === id);
  const [sel, setSel] = useState<Record<number, number>>({});
  if (!t) {
    return (
      <Pantalla titulo="Comprensión lectora" atras="#/herramientas">
        <ul className="tarjetas-lista">{LECTURAS.map((x) => <li key={x.id}><a className="tarjeta enlace" href={`#/herramientas/lectura/${x.id}`}><strong>{x.titulo}</strong><span className="mini">{x.tipo} · {x.q.length} preguntas</span></a></li>)}</ul>
      </Pantalla>
    );
  }
  const poema = t.tipo === 'Poema';
  return (
    <Pantalla titulo={t.titulo} atras="#/herramientas/lectura">
      <section className="tarjeta lectura-texto">
        <p className="mini">{t.tipo}</p>
        {t.texto.map((p, i) => (p === '' ? <br key={i} /> : <p key={i} className={poema ? 'verso' : ''}>{p}</p>))}
      </section>
      {t.q.map((q, k) => {
        const e = sel[k];
        return (
          <section key={k} className="tarjeta">
            <p className="mini">{q.nivel}</p>
            <strong>{q.enunciado}</strong>
            <div className="opciones">
              {q.opciones.map((o, j) => (
                <button key={j} className={`opcion${e === j ? ' elegida' : ''}${e !== undefined && j === q.correcta ? ' correcta' : ''}${e === j && j !== q.correcta ? ' incorrecta' : ''}`} disabled={e !== undefined} onClick={() => { setSel((s) => ({ ...s, [k]: j })); registrarRespuesta(`${t.id}|${k}`, j === q.correcta, true); }}>
                  <span className="letra">{'ABCD'[j]}</span>{o}
                </button>
              ))}
            </div>
            {e !== undefined && <p className={`explicacion ${e === q.correcta ? 'ok' : 'mal'}`} role="status">{e === q.correcta ? 'Correcto. ' : 'No era esa. '}{q.explicacion}</p>}
          </section>
        );
      })}
    </Pantalla>
  );
}

export function Herramientas({ id, sub }: { id?: string; sub?: string }) {
  switch (id) {
    case 'problemas': return <Problemas />;
    case 'formulas': return <Formulas />;
    case 'glosario': return <Glosario />;
    case 'periodica': return <Periodica />;
    case 'fisica': return <Fisica />;
    case 'listening': return <ListeningLista id={sub} />;
    case 'pronunciacion': return <Pronunciacion />;
    case 'lectura': return <Lectura id={sub} />;
    case 'tiempo': return <Tiempo />;
    case 'regiones': return <Regiones />;
  }
  return (
    <Pantalla titulo="Herramientas de estudio" atras="#/estudiar">
      <ul className="tarjetas-lista">
        {MENU.map((m) => <li key={m.id}><a className="tarjeta enlace" href={`#/herramientas/${m.id}`}><strong>{m.titulo}</strong><span className="nota-texto">{m.texto}</span></a></li>)}
      </ul>
    </Pantalla>
  );
}
