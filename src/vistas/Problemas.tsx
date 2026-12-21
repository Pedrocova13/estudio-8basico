import { useState } from 'react';
import { Pantalla } from '../ui.tsx';
import { registrarRespuesta } from '../estado.ts';
import { generarProblema, respuestaDeProblema, TIPOS, type FilaBarra, type Problema, type TipoProblema } from '../lib/problemas.ts';
import { TextoTex } from './Tex.tsx';

const COL = ['#2F5D9E', '#B4533C', '#3E7C4F', '#6B4FA0'];

/** Modelo de barras: cada fila es una barra dividida en segmentos de ancho proporcional. */
function Barras({ filas }: { filas: FilaBarra[] }) {
  if (!filas.length) return null;
  const unidades = Math.max(...filas.map((f) => f.segs.reduce((s, x) => s + x.u, 0)));
  const ancho = 560, etq = 120, alto = 38, sep = 26;
  const escala = (ancho - etq - 10) / unidades;
  const total = filas.length * (alto + sep) + 8;
  return (
    <svg viewBox={`0 0 ${ancho} ${total}`} className="barras" role="img" aria-label="Modelo de barras del problema">
      {filas.map((f, k) => {
        let x = etq;
        const y = 6 + k * (alto + sep);
        return (
          <g key={k}>
            <text x={etq - 8} y={y + alto / 2} textAnchor="end" dominantBaseline="middle" fontSize="13" fontWeight="700" fill="var(--tinta)">{f.etiqueta}</text>
            {f.segs.map((s, j) => {
              const w = s.u * escala;
              const nodo = (
                <g key={j}>
                  <rect x={x} y={y} width={w} height={alto} fill={`color-mix(in srgb, ${COL[k % COL.length]} 18%, var(--tarjeta))`} stroke={COL[k % COL.length]} strokeWidth="1.8" />
                  <text x={x + w / 2} y={y + alto / 2} textAnchor="middle" dominantBaseline="middle" fontSize="12" fill="var(--tinta)">{s.texto}</text>
                </g>
              );
              x += w;
              return nodo;
            })}
            {f.llave && <text x={etq} y={y + alto + 14} fontSize="11.5" fill="var(--tinta-2)">{f.llave}</text>}
          </g>
        );
      })}
    </svg>
  );
}

export function Problemas() {
  const [tipo, setTipo] = useState<TipoProblema>('razon');
  const [semilla, setSemilla] = useState(() => Math.floor(Math.random() * 1e6));
  const [resp, setResp] = useState('');
  const [estado, setEstado] = useState<null | boolean>(null);
  const [pasos, setPasos] = useState(false);
  const [buenas, setBuenas] = useState(0);
  const [hechos, setHechos] = useState(0);
  const p: Problema = generarProblema(tipo, semilla);

  const siguiente = (nuevoTipo = tipo) => {
    setTipo(nuevoTipo);
    setSemilla(Math.floor(Math.random() * 1e6));
    setResp('');
    setEstado(null);
    setPasos(false);
  };
  const comprobar = () => {
    const ok = respuestaDeProblema(resp, p);
    setEstado(ok);
    setHechos((n) => n + 1);
    if (ok) setBuenas((n) => n + 1);
    registrarRespuesta(`prob|${tipo}`, ok, true); // cuenta como día de estudio; no entra a «mis errores»
  };

  return (
    <Pantalla titulo="Problemas con barras" atras="#/herramientas">
      <p className="nota-texto">Método de barras (estilo Singapur): primero dibuja el problema, después calcula. Los números cambian cada vez.</p>
      <div className="fila" role="group" aria-label="Tipo de problema">
        {TIPOS.map((t) => (
          <button key={t.id} className={`btn chico ${t.id === tipo ? '' : 'secundario'}`} aria-pressed={t.id === tipo} onClick={() => siguiente(t.id)}>{t.nombre}</button>
        ))}
      </div>
      <section className="tarjeta">
        <p className="mini">{p.titulo} · aciertos {buenas}/{hechos}</p>
        <p className="enunciado"><TextoTex t={p.enunciado} /></p>
        <Barras filas={p.filas} />
        <form onSubmit={(e) => { e.preventDefault(); if (estado === null) comprobar(); }}>
          <label className="formulario"><span className="mini">Tu respuesta {p.sufijo && `(${p.sufijo})`}</span>
            <input className="campo" inputMode="decimal" value={resp} onChange={(e) => setResp(e.target.value)} disabled={estado !== null} autoComplete="off" />
          </label>
          {estado === null && <button className="btn ancho" type="submit" disabled={!resp.trim()}>Comprobar</button>}
        </form>
        {estado !== null && (
          <p className={`explicacion ${estado ? 'ok' : 'mal'}`} role="status">
            {estado ? 'Correcto.' : <>No es esa. La respuesta es <strong>{p.respuesta.toLocaleString('es-CL')}</strong> {p.sufijo}.</>}
          </p>
        )}
        <button className="btn secundario" onClick={() => setPasos((v) => !v)} aria-expanded={pasos}>{pasos ? 'Ocultar la solución' : 'Ver la solución paso a paso'}</button>
        {pasos && (
          <ol className="plan">
            {p.pasos.map((t, i) => <li key={i}><TextoTex t={t} /></li>)}
          </ol>
        )}
        {estado !== null && <button className="btn ancho" onClick={() => siguiente()} autoFocus>Otro problema</button>}
      </section>
    </Pantalla>
  );
}
