import { useMemo, useState } from 'react';
import { Pantalla } from '../ui.tsx';
import { registrarRespuesta, useDatos } from '../estado.ts';
import { unidad as buscarUnidad } from '../contenido/index.ts';
import { crearHuecos, respuestaCorrecta } from '../lib/huecos.ts';
import { mezclar } from '../lib/nota.ts';

/** Completar el hueco: se tapa un término de una frase del resumen (o de tus apuntes) y lo escribes. */
export function Huecos({ unidadId, fuente }: { unidadId: string; fuente?: string }) {
  const d = useDatos();
  const u = buscarUnidad(unidadId);
  const texto = fuente === 'apuntes' ? d.apuntes[unidadId] ?? '' : (u?.resumen ?? []).join('\n');
  const lista = useMemo(() => mezclar(crearHuecos(texto, 12)).slice(0, 8), [texto]);
  const [i, setI] = useState(0);
  const [resp, setResp] = useState('');
  const [veredicto, setVeredicto] = useState<null | boolean>(null);
  const [buenas, setBuenas] = useState(0);
  const volver = u ? `#/estudiar/${u.asig}/${u.id}` : '#/estudiar';

  if (!u || lista.length === 0) {
    return (
      <Pantalla titulo="Completar el hueco" atras={volver}>
        <p className="nota-texto">{fuente === 'apuntes' ? 'Tus apuntes necesitan frases completas (de unas 40 letras o más) para armar ejercicios.' : 'No hay frases para este ejercicio.'}</p>
      </Pantalla>
    );
  }
  if (i >= lista.length) {
    return (
      <Pantalla titulo="Listo" atras={volver}>
        <section className="tarjeta destacada centro">
          <p className="gigante">{buenas}/{lista.length}</p>
          <a className="btn" href={volver}>Volver a la unidad</a>
        </section>
      </Pantalla>
    );
  }
  const h = lista[i];
  const comprobar = () => {
    const ok = respuestaCorrecta(resp, h.respuesta);
    setVeredicto(ok);
    if (ok) setBuenas((n) => n + 1);
    registrarRespuesta(`hueco|${unidadId}|${h.respuesta}`, ok, true); // solo marca el día de estudio
  };
  return (
    <Pantalla titulo="Completar el hueco" atras={volver}>
      <p className="mini">{u.titulo} · {i + 1} de {lista.length}</p>
      <p className="enunciado hueco-frase">{h.frase}</p>
      <form onSubmit={(e) => { e.preventDefault(); if (veredicto === null) comprobar(); }}>
        <label className="formulario"><span className="mini">Palabra que falta</span>
          <input className="campo" value={resp} onChange={(e) => setResp(e.target.value)} disabled={veredicto !== null} autoComplete="off" autoCapitalize="none" spellCheck={false} autoFocus />
        </label>
        {veredicto === null && <button className="btn ancho" type="submit" disabled={!resp.trim()}>Comprobar</button>}
      </form>
      {veredicto !== null && (
        <>
          <p className={`explicacion ${veredicto ? 'ok' : 'mal'}`} role="status">{veredicto ? 'Correcto.' : <>La respuesta era <strong>{h.respuesta}</strong>.</>}</p>
          <button className="btn ancho" onClick={() => { setI(i + 1); setResp(''); setVeredicto(null); }} autoFocus>{i + 1 === lista.length ? 'Terminar' : 'Siguiente'}</button>
        </>
      )}
    </Pantalla>
  );
}
