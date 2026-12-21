import { useEffect, useRef, useState } from 'react';
import { Pantalla } from '../ui.tsx';
import { registrarRespuesta } from '../estado.ts';
import { circuito, G, planoInclinado, proyectil } from '../lib/fisica.ts';
import { Tex } from './Tex.tsx';

const fmt = (n: number, d = 2) => n.toLocaleString('es-CL', { maximumFractionDigits: d });

function Deslizador({ etiqueta, valor, min, max, paso, set, unidad }: { etiqueta: string; valor: number; min: number; max: number; paso: number; set: (n: number) => void; unidad: string }) {
  return (
    <label className="deslizador">
      <span>{etiqueta}: {fmt(valor)} {unidad}</span>
      <input type="range" min={min} max={max} step={paso} value={valor} onChange={(e) => set(Number(e.target.value))} />
    </label>
  );
}

/** Reloj de animación: devuelve segundos desde el último reinicio (se reinicia cuando cambia `clave`). */
function useReloj(activo: boolean, clave: string) {
  const [t, setT] = useState(0);
  const inicio = useRef(0);
  useEffect(() => {
    if (!activo || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setT(0); return; }
    inicio.current = performance.now();
    let id = 0;
    const paso = (ahora: number) => { setT((ahora - inicio.current) / 1000); id = requestAnimationFrame(paso); };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [activo, clave]);
  return t;
}

function Plano() {
  const [ang, setAng] = useState(30);
  const [masa, setMasa] = useState(2);
  const [mu, setMu] = useState(0.2);
  const [anim, setAnim] = useState(true);
  const r = planoInclinado(ang, masa, mu);
  const largo = 5; // m
  const t = useReloj(anim && r.desliza, `${ang}-${masa}-${mu}`);
  const s = r.desliza ? Math.min(largo, 0.5 * r.a * t * t) : 0;
  const rad = (ang * Math.PI) / 180;
  const base = 300, x0 = 40, y0 = 190;
  const xt = x0 + base, yt = y0 - base * Math.tan(rad) * 0.55; // se achata para que quepa
  const L = Math.hypot(xt - x0, y0 - yt);
  const f = 0.08 + (0.8 * (largo - s)) / largo; // posición relativa sobre el plano (de arriba hacia abajo)
  const px = x0 + (xt - x0) * f, py = y0 - (y0 - yt) * f;
  const ux = (xt - x0) / L, uy = (yt - y0) / L; // dirección de subida
  return (
    <section className="tarjeta">
      <h2>Plano inclinado con roce</h2>
      <svg className="sim-lienzo" viewBox="0 0 400 220" role="img" aria-label={`Bloque de ${masa} kilos en un plano de ${ang} grados`}>
        <polygon points={`${x0},${y0} ${xt},${y0} ${xt},${yt}`} fill="var(--linea)" stroke="var(--tinta)" strokeWidth="2" />
        <g transform={`translate(${px} ${py}) rotate(${(Math.atan2(uy, ux) * 180) / Math.PI})`}>
          <rect x="-16" y="-24" width="32" height="24" fill="var(--marcador)" stroke="var(--tinta)" strokeWidth="2" rx="3" />
        </g>
        <path d={`M${x0 + 60} ${y0} A60 60 0 0 0 ${x0 + 60 * Math.cos(Math.atan2(y0 - yt, xt - x0))} ${y0 - 60 * Math.sin(Math.atan2(y0 - yt, xt - x0))}`} fill="none" stroke="var(--acento)" strokeWidth="2" />
        <text x={x0 + 70} y={y0 - 8} fontSize="13" fill="var(--tinta)">{ang}°</text>
      </svg>
      <Deslizador etiqueta="Ángulo" valor={ang} min={0} max={80} paso={1} set={setAng} unidad="°" />
      <Deslizador etiqueta="Masa" valor={masa} min={1} max={10} paso={0.5} set={setMasa} unidad="kg" />
      <Deslizador etiqueta="Coeficiente de roce μ" valor={mu} min={0} max={1} paso={0.05} set={setMu} unidad="" />
      <label className="interruptor"><input type="checkbox" checked={anim} onChange={(e) => setAnim(e.target.checked)} />Animar el movimiento</label>
      <ul className="plan" aria-live="polite">
        <li>Peso paralelo al plano: <Tex s={`mg\\sin\\theta = ${fmt(r.pesoParalelo)}\\ \\text{N}`} /></li>
        <li>Normal: <Tex s={`N = mg\\cos\\theta = ${fmt(r.normal)}\\ \\text{N}`} /></li>
        <li>Roce máximo: <Tex s={`\\mu N = ${fmt(r.roceMax)}\\ \\text{N}`} /></li>
        <li>{r.desliza ? <>Desliza con <Tex s={`a = g(\\sin\\theta - \\mu\\cos\\theta) = ${fmt(r.a)}\\ \\text{m/s}^2`} /></> : <>No desliza: el roce estático (<Tex s={`${fmt(r.roce)}\\ \\text{N}`} />) equilibra el peso paralelo. <Tex s="a = 0" /></>}</li>
      </ul>
    </section>
  );
}

function Retos() {
  const [semilla, setSemilla] = useState(() => Math.floor(Math.random() * 1e5));
  const [resp, setResp] = useState('');
  const [ok, setOk] = useState<null | boolean>(null);
  const azar = (k: number) => { const x = Math.sin(semilla * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  const ang = [20, 25, 30, 35, 40, 45, 50][Math.floor(azar(1) * 7)];
  const masa = 1 + Math.floor(azar(2) * 8);
  const mu = [0.1, 0.2, 0.3, 0.4][Math.floor(azar(3) * 4)];
  const r = planoInclinado(ang, masa, mu);
  const comprobar = () => {
    const n = Number(resp.replace(',', '.'));
    const bien = Number.isFinite(n) && Math.abs(n - r.a) <= 0.15;
    setOk(bien);
    registrarRespuesta('reto|plano', bien, true);
  };
  return (
    <section className="tarjeta">
      <h2>Reto: predice antes de mirar</h2>
      <p>Un bloque de {masa} kg está en un plano de {ang}° con coeficiente de roce μ = {fmt(mu)}. Usa g = {G} m/s². ¿Cuál es su aceleración (m/s²)? Si no desliza, escribe 0.</p>
      <form onSubmit={(e) => { e.preventDefault(); if (ok === null) comprobar(); }}>
        <label className="formulario"><span className="mini">Aceleración (acepto ± 0,15)</span><input className="campo" inputMode="decimal" value={resp} onChange={(e) => setResp(e.target.value)} disabled={ok !== null} /></label>
        {ok === null && <button className="btn ancho" disabled={!resp.trim()}>Comprobar</button>}
      </form>
      {ok !== null && (
        <>
          <p className={`explicacion ${ok ? 'ok' : 'mal'}`} role="status">{ok ? 'Correcto.' : 'No coincide.'} Valor: {fmt(r.a)} m/s²{r.desliza ? '' : ' (no desliza)'}.</p>
          <button className="btn" onClick={() => { setSemilla(Math.floor(Math.random() * 1e5)); setResp(''); setOk(null); }}>Otro reto</button>
        </>
      )}
    </section>
  );
}

function Circuitos() {
  const [modo, setModo] = useState<'serie' | 'paralelo'>('serie');
  const [v, setV] = useState(12);
  const [rs, setRs] = useState([4, 6, 12]);
  const c = circuito(modo, v, rs);
  return (
    <section className="tarjeta">
      <h2>Circuitos: serie y paralelo</h2>
      <div className="fila" role="group" aria-label="Tipo de circuito">
        {(['serie', 'paralelo'] as const).map((m) => <button key={m} className={`btn chico ${m === modo ? '' : 'secundario'}`} aria-pressed={m === modo} onClick={() => setModo(m)}>{m === 'serie' ? 'En serie' : 'En paralelo'}</button>)}
      </div>
      <Deslizador etiqueta="Voltaje de la fuente" valor={v} min={1} max={24} paso={1} set={setV} unidad="V" />
      {rs.map((r, k) => <Deslizador key={k} etiqueta={`Resistencia R${k + 1}`} valor={r} min={1} max={30} paso={1} set={(n) => setRs((a) => a.map((x, j) => (j === k ? n : x)))} unidad="Ω" />)}
      <ul className="plan" aria-live="polite">
        <li>Resistencia total: <Tex s={`R_T = ${fmt(c.rTotal)}\\ \\Omega`} /></li>
        <li>Corriente de la fuente: <Tex s={`I = V/R_T = ${fmt(c.iTotal)}\\ \\text{A}`} /></li>
        {c.partes.map((p, k) => <li key={k}>R{k + 1}: voltaje {fmt(p.v)} V · corriente {fmt(p.i)} A · potencia {fmt(p.v * p.i)} W</li>)}
      </ul>
      <p className="nota-texto">{modo === 'serie' ? 'En serie la corriente es la misma en todas y el voltaje se reparte.' : 'En paralelo el voltaje es el mismo en todas y la corriente se reparte.'}</p>
    </section>
  );
}

function Proyectil() {
  const [v0, setV0] = useState(20);
  const [ang, setAng] = useState(45);
  const r = proyectil(v0, ang);
  const pts = Array.from({ length: 41 }, (_, k) => {
    const t = (k / 40) * r.tiempo;
    return [t * v0 * Math.cos((ang * Math.PI) / 180), v0 * Math.sin((ang * Math.PI) / 180) * t - 0.5 * G * t * t] as const;
  });
  const escala = 340 / Math.max(r.alcance, 1, r.alturaMax * 2);
  const d = pts.map(([x, y], k) => `${k ? 'L' : 'M'}${30 + x * escala} ${190 - y * escala}`).join(' ');
  return (
    <section className="tarjeta">
      <h2>Lanzamiento de un proyectil</h2>
      <svg className="sim-lienzo" viewBox="0 0 400 210" role="img" aria-label={`Trayectoria con velocidad ${v0} m/s y ángulo ${ang} grados`}>
        <line x1="20" y1="190" x2="390" y2="190" stroke="var(--tinta)" strokeWidth="2" />
        <path d={d} fill="none" stroke="var(--acento)" strokeWidth="3" />
      </svg>
      <Deslizador etiqueta="Velocidad inicial" valor={v0} min={5} max={40} paso={1} set={setV0} unidad="m/s" />
      <Deslizador etiqueta="Ángulo" valor={ang} min={5} max={85} paso={1} set={setAng} unidad="°" />
      <ul className="plan" aria-live="polite">
        <li>Alcance: <Tex s={`R = \\dfrac{v_0^2\\sin 2\\theta}{g} = ${fmt(r.alcance)}\\ \\text{m}`} /></li>
        <li>Altura máxima: {fmt(r.alturaMax)} m · Tiempo de vuelo: {fmt(r.tiempo)} s</li>
      </ul>
      <p className="nota-texto">Prueba 30° y 60°: dan el mismo alcance. El máximo está en 45° (sin aire).</p>
    </section>
  );
}

export function Fisica() {
  return (
    <Pantalla titulo="Simulaciones de Física" atras="#/herramientas" ancha>
      <p className="nota-texto">Mueve los controles, mira qué cambia y después intenta predecir el resultado en el reto. Son modelos ideales (sin aire).</p>
      <Plano />
      <Retos />
      <Circuitos />
      <Proyectil />
    </Pantalla>
  );
}
