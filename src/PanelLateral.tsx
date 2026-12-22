import { useEffect, useState } from 'react';
import { Icono, useHoy } from './ui.tsx';
import { usePlan } from './usarPlan.ts';
import { racha, relativo, fechaCorta } from './lib/fechas.ts';
import { nivelDe, xpTotal } from './lib/logros.ts';
import { TOPE_DIA } from './lib/semana.ts';
import { hhmm, minutosDia } from './lib/tope.ts';
import { colorDe, nombreDe } from './lib/asignaturas.ts';

const ANCHA = '(min-width: 1200px)';

/** true solo en pantallas anchas: en el celular el panel ni se monta. */
export function useAncha(): boolean {
  const [si, setSi] = useState(() => typeof matchMedia === 'function' && matchMedia(ANCHA).matches);
  useEffect(() => {
    const m = matchMedia(ANCHA);
    const f = () => setSi(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return si;
}

/** Columna derecha de las pantallas anchas: el resumen que en el celular queda repartido entre pestañas. */
export function PanelLateral() {
  const hoy = useHoy();
  const { evs, d } = usePlan(hoy, 1);
  const usado = minutosDia(d, hoy);
  const nv = nivelDe(xpTotal(d));
  const proximas = evs.slice(0, 4);
  return (
    <aside className="lateral" aria-label="Resumen">
      <section className="lat-caja">
        <h2>Hoy</h2>
        <p className="lat-cifra">
          {hhmm(usado)}
          <small> de {hhmm(TOPE_DIA)}</small>
        </p>
        <div className="lat-barra" role="img" aria-label={`${hhmm(usado)} estudiados de un máximo de ${hhmm(TOPE_DIA)}`}>
          <span style={{ width: `${Math.min(100, (usado / TOPE_DIA) * 100)}%` }} />
        </div>
        <p className="lat-fila">
          <Icono n="fuego" tam={16} /> {racha(d.actividad, hoy)} días seguidos
        </p>
        <a className="lat-fila lat-enlace" href="#/progreso">
          Nivel {nv.nivel} · {nv.titulo}
        </a>
      </section>
      <section className="lat-caja">
        <h2>Próximas pruebas</h2>
        {proximas.length === 0 ? (
          <p className="mini">Aún no hay evaluaciones. Impórtalas en Calendario.</p>
        ) : (
          <ul className="lat-lista">
            {proximas.map((e) => (
              <li key={e.id} style={{ ['--c' as string]: colorDe(e.asig) }}>
                <a href="#/calendario">
                  <strong>{nombreDe(e.asig)}</strong>
                  <span className="mini">
                    {e.titulo} · {fechaCorta(e.fecha)} · {relativo(e.fecha, hoy)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}
