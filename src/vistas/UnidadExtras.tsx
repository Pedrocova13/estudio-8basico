import { useState } from 'react';
import { guardarApunte, useDatos } from '../estado.ts';
import { disponer } from '../lib/mapa.ts';
import { crearHuecos } from '../lib/huecos.ts';
import type { Desarrollo, MapaRaw } from '../tipos.ts';

const COLORES = ['#2F5D9E', '#B4533C', '#3E7C4F', '#6B4FA0', '#9A7421', '#1F7A80'];

function Caja({ n, color, relleno, fuerte }: { n: { x: number; y: number; w: number; h: number; lineas: string[] }; color: string; relleno: string; fuerte?: boolean }) {
  return (
    <g>
      <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={10} fill={relleno} stroke={color} strokeWidth={fuerte ? 2.5 : 1.5} />
      <text x={n.x + n.w / 2} y={n.y + n.h / 2} textAnchor="middle" dominantBaseline="middle" fontSize={fuerte ? 13 : 12} fontWeight={fuerte ? 700 : 500} fill="var(--tinta)">
        {n.lineas.map((l, i) => (
          <tspan key={i} x={n.x + n.w / 2} dy={i === 0 ? `${-(n.lineas.length - 1) * 0.6}em` : '1.2em'}>{l}</tspan>
        ))}
      </text>
    </g>
  );
}

/** Mapa conceptual de la unidad. Se puede deslizar en pantallas angostas y hay una versión en lista para lectores de pantalla. */
export function MapaConceptual({ mapa }: { mapa: MapaRaw }) {
  const m = disponer(mapa);
  const cx = m.ancho / 2, cy = m.alto / 2;
  return (
    <section className="tarjeta mapa">
      <h2>Mapa conceptual</h2>
      <div className="mapa-lienzo" tabIndex={0} role="region" aria-label="Mapa conceptual, se desplaza hacia los lados">
        <svg viewBox={`0 0 ${m.ancho} ${m.alto}`} width={m.ancho} height={m.alto} role="img" aria-label={`Mapa conceptual de ${mapa.centro}. Hay una versión en lista debajo.`}>
          {m.ramas.map((r, k) => {
            const color = COLORES[r.color % COLORES.length];
            const bx = r.lado === 1 ? r.rama.x : r.rama.x + r.rama.w;
            const by = r.rama.y + r.rama.h / 2;
            return (
              <g key={k}>
                <path d={`M${cx} ${cy} C ${cx + r.lado * 60} ${cy}, ${bx - r.lado * 60} ${by}, ${bx} ${by}`} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
                {r.ideas.map((n, j) => {
                  const ix = r.lado === 1 ? n.x : n.x + n.w;
                  const ex = r.lado === 1 ? r.rama.x + r.rama.w : r.rama.x;
                  return <path key={j} d={`M${ex} ${by} C ${ex + r.lado * 18} ${by}, ${ix - r.lado * 18} ${n.y + n.h / 2}, ${ix} ${n.y + n.h / 2}`} fill="none" stroke={color} strokeWidth={1.5} />;
                })}
              </g>
            );
          })}
          <Caja n={m.centro} color="var(--tinta)" relleno="var(--marcador)" fuerte />
          {m.ramas.map((r, k) => {
            const color = COLORES[r.color % COLORES.length];
            return (
              <g key={k}>
                <Caja n={r.rama} color={color} relleno={`color-mix(in srgb, ${color} 16%, var(--tarjeta))`} fuerte />
                {r.ideas.map((n, j) => <Caja key={j} n={n} color={color} relleno="var(--tarjeta)" />)}
              </g>
            );
          })}
        </svg>
      </div>
      <details>
        <summary>Ver como lista</summary>
        <ul className="lista-mapa">
          {mapa.ramas.map(([t, ...ideas]) => (
            <li key={t}><strong>{t}</strong>{ideas.length > 0 && <ul>{ideas.map((x) => <li key={x}>{x}</li>)}</ul>}</li>
          ))}
        </ul>
      </details>
    </section>
  );
}

/** Pregunta de desarrollo: escribes tu respuesta, ves los puntos clave y te autoevalúas. */
function ItemDesarrollo({ it }: { it: Desarrollo }) {
  const [texto, setTexto] = useState('');
  const [ver, setVer] = useState(false);
  const [ok, setOk] = useState<boolean[]>(() => it.puntos.map(() => false));
  const logrados = ok.filter(Boolean).length;
  return (
    <div className="desarrollo">
      <strong>{it.enunciado}</strong>
      <textarea className="campo" aria-label="Tu respuesta" placeholder="Escribe tu respuesta con tus palabras…" value={texto} onChange={(e) => setTexto(e.target.value)} />
      {!ver ? (
        <button className="btn secundario" onClick={() => setVer(true)} disabled={texto.trim().length < 15}>Comparar con los puntos clave</button>
      ) : (
        <fieldset className="puntos-clave">
          <legend>Marca los puntos que tu respuesta sí incluyó</legend>
          {it.puntos.map((p, k) => (
            <label key={p} className="interruptor"><input type="checkbox" checked={ok[k]} onChange={() => setOk((o) => o.map((v, j) => (j === k ? !v : v)))} />{p}</label>
          ))}
          <p className="nota-texto" role="status">Lograste {logrados} de {it.puntos.length}. {logrados === it.puntos.length ? 'Respuesta completa.' : 'Repasa los puntos que faltaron y vuelve a intentarlo.'}</p>
        </fieldset>
      )}
    </div>
  );
}

export function DesarrolloLista({ items }: { items: Desarrollo[] }) {
  if (!items.length) return null;
  return (
    <section className="tarjeta">
      <h2>Preguntas de desarrollo</h2>
      <p className="nota-texto">Responde por escrito como en una prueba; después compara con los puntos clave. Tú decides cuántos lograste.</p>
      {items.map((it) => <ItemDesarrollo key={it.id} it={it} />)}
    </section>
  );
}

/** Apuntes propios de la unidad, con ejercicios de «completar el hueco» hechos a partir de lo que escribas. */
export function Apuntes({ unidad }: { unidad: string }) {
  const d = useDatos();
  const guardado = d.apuntes[unidad] ?? '';
  const [texto, setTexto] = useState(guardado);
  const huecos = crearHuecos(texto, 1).length;
  return (
    <section className="tarjeta">
      <h2>Mis apuntes</h2>
      <textarea className="campo" aria-label="Mis apuntes de esta unidad" placeholder="Escribe aquí lo que anotaste en clase. Con frases completas puedo armarte ejercicios de completar el hueco." value={texto} maxLength={6000} onChange={(e) => setTexto(e.target.value)} onBlur={() => texto !== guardado && guardarApunte(unidad, texto)} />
      <div className="fila">
        <button className="btn secundario" disabled={texto === guardado} onClick={() => guardarApunte(unidad, texto)}>{texto === guardado ? 'Guardado' : 'Guardar'}</button>
        {huecos > 0 && guardado === texto && <a className="btn" href={`#/huecos/${unidad}/apuntes`}>Ejercicios con mis apuntes</a>}
      </div>
    </section>
  );
}
