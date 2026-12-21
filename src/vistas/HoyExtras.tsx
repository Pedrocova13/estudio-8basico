import { useState } from 'react';
import { terminarInicio, useDatos } from '../estado.ts';
import { asignatura, TODAS_PREGUNTAS } from '../contenido/index.ts';
import { bancoVigente, preguntasPorRepasar } from '../lib/banco.ts';
import { nombreDe } from '../lib/asignaturas.ts';
import { deISO } from '../lib/fechas.ts';
import type { Datos } from '../tipos.ts';

const PASOS = [
  { t: 'Cada día tu plan está listo', d: 'En Hoy ves los bloques de 30 minutos que tocan. Empiezas uno y la app cuenta el tiempo. Si un día no puedes, toca «Hoy no puedo» y se reprograma.' },
  { t: 'Practica como en la prueba', d: 'Hay preguntas con respuesta inmediata, simulacros con tiempo y nota al 60 %, tarjetas de repaso y problemas con barras. Lo que fallas vuelve a aparecer.' },
  { t: 'Hay un tope sano', d: 'Se puede estudiar hasta 2 h 30 al día. Después la app descansa contigo: dormir también es estudiar.' },
];

/** Tarjetas extra de Hoy: primera vez, desafío, repaso, horario y premios cercanos. */
export function Extras({ hoy, d }: { hoy: string; d: Datos }) {
  const [paso, setPaso] = useState(0);
  const datos = useDatos();
  const banco = bancoVigente(TODAS_PREGUNTAS, datos);
  const porRepasar = preguntasPorRepasar(banco, datos.srsPreg, hoy).length;
  const dia = ((deISO(hoy).getDay() + 6) % 7) + 1; // 1 = lunes … 7 = domingo
  const clases = d.horario.filter((c) => c.dia === dia).sort((a, b) => a.hora.localeCompare(b.hora));
  const desafio = d.desafios[hoy];
  const proximoPremio = d.premios.find((p) => !p.logrado);

  if (!d.inicio) {
    const p = PASOS[paso];
    return (
      <section className="tarjeta destacada" aria-labelledby="t-inicio">
        <p className="mini">Primera vez · {paso + 1} de {PASOS.length}</p>
        <h2 id="t-inicio">{p.t}</h2>
        <p>{p.d}</p>
        <div className="fila">
          <button className="btn" onClick={() => (paso + 1 < PASOS.length ? setPaso(paso + 1) : terminarInicio())}>{paso + 1 < PASOS.length ? 'Siguiente' : 'Empezar'}</button>
          <button className="btn-texto" onClick={terminarInicio}>Saltar</button>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="tarjeta">
        <h2>Desafío del día</h2>
        {desafio === undefined ? (
          <>
            <p className="nota-texto">Tres preguntas, una fácil, una media y una difícil. Las mismas para todo el día.</p>
            <a className="btn secundario" href="#/quiz/desafio">Hacer el desafío</a>
          </>
        ) : (
          <p className={desafio ? 'ok' : 'nota-texto'}>{desafio ? 'Desafío superado hoy.' : 'Hoy no salió; mañana hay otro.'}</p>
        )}
      </section>
      {porRepasar > 0 && (
        <section className="tarjeta">
          <h2>Repaso espaciado</h2>
          <p className="nota-texto">{porRepasar} {porRepasar === 1 ? 'pregunta toca' : 'preguntas tocan'} repasarse hoy según lo que fallaste o acertaste antes.</p>
          <a className="btn secundario" href="#/quiz/repaso">Repasar ahora</a>
        </section>
      )}
      {clases.length > 0 && (
        <section className="tarjeta">
          <h2>Hoy tienes</h2>
          <p>{clases.map((c) => `${c.hora} ${nombreDe(asignatura(c.asig)?.id ?? c.asig)}`).join(' · ')}</p>
        </section>
      )}
      {proximoPremio && (
        <section className="tarjeta">
          <h2>Premio pactado</h2>
          <p className="nota-texto">{proximoPremio.titulo} — mira tu avance en <a href="#/mas">Más</a>.</p>
        </section>
      )}
    </>
  );
}
