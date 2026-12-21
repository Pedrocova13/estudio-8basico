import { useState } from 'react';
import { Pantalla } from '../ui.tsx';
import { calificarTarjeta, useDatos } from '../estado.ts';
import { asignatura, TODAS_TARJETAS, unidad as buscarUnidad } from '../contenido/index.ts';
import { hoyISO } from '../lib/fechas.ts';
import { venceHoy } from '../lib/leitner.ts';
import { mezclar } from '../lib/nota.ts';
import { respuestaCorrecta } from '../lib/huecos.ts';
import type { Tarjeta } from '../tipos.ts';

const NUEVAS_POR_SESION = 10;

/** Tarjetas de repaso espaciado. Con `escribir` tecleas la respuesta en vez de solo mirarla. */
export function Tarjetas({ ambito, escribir = false }: { ambito: string; escribir?: boolean }) {
  const d = useDatos();
  const hoy = hoyISO();

  // La cola se arma una vez: si se recalculara, desaparecerían tarjetas al calificarlas.
  const [cola] = useState<Tarjeta[]>(() => {
    const u = buscarUnidad(ambito);
    const a = asignatura(ambito);
    const propias: Tarjeta[] = d.tarjetasPropias.map((t) => ({ id: `tp-${t.id}`, asig: t.asig, unidad: 'propias', frente: t.frente, reverso: t.reverso }));
    const base = u ? u.tarjetas : a ? a.unidades.flatMap((x) => x.tarjetas) : TODAS_TARJETAS;
    const pool = [...base, ...propias.filter((t) => ambito === 'propias' || (!u && (!a || a.id === t.asig)))];
    const lista = ambito === 'propias' ? propias : pool;
    const vencidas = lista.filter((t) => venceHoy(d.tarjetas[t.id], hoy));
    const nuevas = lista.filter((t) => !d.tarjetas[t.id]).slice(0, NUEVAS_POR_SESION);
    return mezclar([...vencidas, ...nuevas]);
  });
  const [i, setI] = useState(0);
  const [verReverso, setVerReverso] = useState(false);
  const [sabidas, setSabidas] = useState(0);
  const [tecleado, setTecleado] = useState('');
  const [veredicto, setVeredicto] = useState<null | boolean>(null);

  const volver = buscarUnidad(ambito) ? `#/estudiar/${buscarUnidad(ambito)!.asig}/${ambito}` : asignatura(ambito) ? `#/estudiar/${ambito}` : ambito === 'propias' ? '#/mas' : '#/hoy';

  if (cola.length === 0) {
    return (
      <Pantalla titulo="Tarjetas" atras={volver}>
        <p className="nota-texto">No hay tarjetas para repasar ahora. Vuelve mañana.</p>
      </Pantalla>
    );
  }

  if (i >= cola.length) {
    return (
      <Pantalla titulo="Sesión terminada" atras={volver}>
        <section className="tarjeta destacada centro">
          <p className="gigante">{sabidas}/{cola.length}</p>
          <p className="nota-texto">Las que fallaste vuelven mañana. Las que sabías, más adelante.</p>
          <a className="btn" href={volver}>Listo</a>
        </section>
      </Pantalla>
    );
  }

  const t = cola[i];
  const a = asignatura(t.asig);
  const avanzar = (acierto: boolean) => {
    calificarTarjeta(t.id, acierto);
    if (acierto) setSabidas((n) => n + 1);
    setVerReverso(false);
    setTecleado('');
    setVeredicto(null);
    setI(i + 1);
  };
  const comprobar = () => {
    // Las respuestas largas no se comparan letra por letra: se muestra y tú decides.
    if (t.reverso.length > 40) return setVerReverso(true);
    const ok = respuestaCorrecta(tecleado, t.reverso);
    setVeredicto(ok);
    setVerReverso(true);
  };

  return (
    <Pantalla titulo={escribir ? 'Tarjetas escribiendo' : 'Tarjetas'} atras={volver}>
      <div className="progreso-sesion" aria-hidden="true">
        <span style={{ width: `${(i / cola.length) * 100}%` }} />
      </div>
      <p className="mini">{a?.nombre} · {i + 1} de {cola.length}</p>
      {escribir ? (
        <>
          <div className="flash" style={{ ['--c' as string]: a?.color }}>
            <span className="mini">{verReverso ? 'Respuesta' : 'Pregunta'}</span>
            <strong>{verReverso ? t.reverso : t.frente}</strong>
          </div>
          {!verReverso ? (
            <form onSubmit={(e) => { e.preventDefault(); comprobar(); }}>
              <label className="formulario"><span className="mini">Escribe tu respuesta</span>
                <textarea className="campo" value={tecleado} onChange={(e) => setTecleado(e.target.value)} autoFocus />
              </label>
              <button className="btn ancho" type="submit">Comprobar</button>
            </form>
          ) : (
            <>
              {veredicto !== null && <p className={`explicacion ${veredicto ? 'ok' : 'mal'}`} role="status">{veredicto ? 'Coincide con la respuesta.' : 'No coincide exactamente; compárala tú.'}</p>}
              {tecleado && <p className="nota-texto">Tú escribiste: {tecleado}</p>}
              <div className="fila dos">
                <button className="btn secundario" onClick={() => avanzar(false)}>No la sabía</button>
                <button className="btn" onClick={() => avanzar(true)}>La sabía</button>
              </div>
            </>
          )}
        </>
      ) : (
        <>
          <button className="flash" onClick={() => setVerReverso(true)} aria-live="polite" style={{ ['--c' as string]: a?.color }}>
            <span className="mini">{verReverso ? 'Respuesta' : 'Toca para ver la respuesta'}</span>
            <strong>{verReverso ? t.reverso : t.frente}</strong>
          </button>
          {verReverso ? (
            <div className="fila dos">
              <button className="btn secundario" onClick={() => avanzar(false)}>No la sabía</button>
              <button className="btn" onClick={() => avanzar(true)}>La sabía</button>
            </div>
          ) : (
            <button className="btn ancho secundario" onClick={() => setVerReverso(true)}>Mostrar respuesta</button>
          )}
        </>
      )}
    </Pantalla>
  );
}
