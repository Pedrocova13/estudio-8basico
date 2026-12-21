import { useState } from 'react';
import { Pantalla, useHoy } from '../ui.tsx';
import { alternarVista, guardarPlan } from '../estado.ts';
import { usePlan } from '../usarPlan.ts';
import { fechaCorta, relativo } from '../lib/fechas.ts';
import { ASIGNATURAS } from '../contenido/index.ts';
import { PLAN_INICIAL, TOPE_DIA } from '../lib/semana.ts';
import { feriadosFijos, sumarPausas } from '../lib/feriados.ts';
import { hhmm } from '../lib/tope.ts';
import { nombreDe } from '../lib/asignaturas.ts';
import { BloquesDia } from '../plan-ui.tsx';

const LETRAS = [
  { n: 1, t: 'Lun' },
  { n: 2, t: 'Mar' },
  { n: 3, t: 'Mié' },
  { n: 4, t: 'Jue' },
  { n: 5, t: 'Vie' },
  { n: 6, t: 'Sáb' },
  { n: 0, t: 'Dom' },
];

const BASES = [30, 45, 60, 75, 90];
const PRUEBAS = [60, 75, 90, 105, 120];

export function Plan() {
  const hoy = useHoy();
  const { plan, d } = usePlan(hoy, 14);
  const [aviso, setAviso] = useState('');
  const [pausa, setPausa] = useState({ desde: '', hasta: '', nombre: '' });
  const libres = LETRAS.filter((x) => !d.plan.dias.includes(x.n)).map((x) => x.n);

  /** Siempre 5 días de estudio: al elegir un tercer día libre, el más antiguo vuelve a ser de estudio. */
  const alternarLibre = (n: number) => {
    const nuevos = libres.includes(n) ? libres.filter((x) => x !== n) : [...libres, n].slice(-2);
    if (nuevos.length !== 2) return;
    guardarPlan({ ...d.plan, dias: LETRAS.map((x) => x.n).filter((x) => !nuevos.includes(x)) });
  };

  const activarRecordatorio = async (on: boolean) => {
    if (on && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        /* sin permiso */
      }
    }
    const sinPermiso = on && typeof Notification !== 'undefined' && Notification.permission === 'denied';
    setAviso(
      sinPermiso
        ? 'El navegador bloqueó las notificaciones: el recordatorio solo aparecerá dentro de la app, en Hoy.'
        : on && typeof Notification === 'undefined'
          ? 'Este navegador no permite notificaciones: el recordatorio aparecerá dentro de la app, en Hoy.'
          : '',
    );
    guardarPlan({ ...d.plan, recordar: { ...d.plan.recordar, on } });
  };

  const agregarPausa = () => {
    if (!pausa.desde || !pausa.hasta || pausa.desde > pausa.hasta) {
      setAviso('Elige una fecha de inicio y una de término (el término no puede ser antes).');
      return;
    }
    setAviso('');
    guardarPlan({ ...d.plan, pausas: sumarPausas(d.plan.pausas, [{ ...pausa, nombre: pausa.nombre.trim() || 'Pausa' }]) });
    setPausa({ desde: '', hasta: '', nombre: '' });
  };

  const anio = Number(hoy.slice(0, 4));
  const cambiado = d.plan.base !== PLAN_INICIAL.base || d.plan.prueba !== PLAN_INICIAL.prueba || [...libres].sort().join() !== '0,6';

  return (
    <Pantalla titulo="Plan de estudio" atras="#/hoy">
      <section className="tarjeta" aria-labelledby="t-dias">
        <h2 id="t-dias">Elige tus 2 días libres</h2>
        <p className="nota-texto">Estudias 5 días a la semana y descansas 2. Para cambiar un día libre, toca el día de estudio que quieres hacer libre: el libre más antiguo pasa a estudio.</p>
        <div className="chips-dias" role="group" aria-label="Días libres">
          {LETRAS.map((x) => (
            <button key={x.n} type="button" className="chip-dia" aria-pressed={libres.includes(x.n)} onClick={() => alternarLibre(x.n)}>
              {x.t}
              <small>{libres.includes(x.n) ? 'libre' : 'estudio'}</small>
            </button>
          ))}
        </div>

        <div className="fila dos formulario">
          <label>
            Día normal
            <select value={d.plan.base} onChange={(e) => guardarPlan({ ...d.plan, base: Number(e.target.value) })}>
              {BASES.map((m) => <option key={m} value={m}>{hhmm(m)}</option>)}
            </select>
          </label>
          <label>
            Con prueba a la vista
            <select value={d.plan.prueba} onChange={(e) => guardarPlan({ ...d.plan, prueba: Number(e.target.value) })}>
              {PRUEBAS.map((m) => <option key={m} value={m}>{hhmm(m)}</option>)}
            </select>
          </label>
        </div>
        <p className="nota-texto">
          Cada bloque dura 30 min como máximo, con 5 min de descanso entre uno y otro. Nunca se puede estudiar más de {hhmm(TOPE_DIA)} al día: al llegar al tope, las pantallas de estudio se cierran hasta mañana.
        </p>
        {cambiado && (
          <button type="button" className="btn secundario chico" onClick={() => guardarPlan({ ...PLAN_INICIAL, pausas: d.plan.pausas, recordar: d.plan.recordar })}>Volver al plan original</button>
        )}
      </section>

      <section className="tarjeta" aria-labelledby="t-rec">
        <h2 id="t-rec">Recordatorio diario</h2>
        <div className="fila formulario">
          <label className="interruptor">
            <input type="checkbox" checked={d.plan.recordar.on} onChange={(e) => activarRecordatorio(e.target.checked)} />
            Avisarme a esta hora
          </label>
          <label>
            Hora
            <input type="time" value={d.plan.recordar.hora} onChange={(e) => e.target.value && guardarPlan({ ...d.plan, recordar: { ...d.plan.recordar, hora: e.target.value } })} />
          </label>
        </div>
        <p className="nota-texto">El aviso solo suena con la app abierta o instalada en el dispositivo: sin un servidor no puede despertar un teléfono apagado o con la app cerrada. Si no hay permiso, aparece un aviso dentro de Hoy.</p>
        {aviso && <p className="error" role="alert">{aviso}</p>}
      </section>

      <section className="tarjeta" aria-labelledby="t-pausas">
        <h2 id="t-pausas">Vacaciones y feriados</h2>
        <p className="nota-texto">En estas fechas no se planifica estudio. Los feriados que cambian cada año (Semana Santa, 29 de junio, 12 y 31 de octubre…) agrégalos tú.</p>
        {d.plan.pausas.length > 0 && (
          <ul className="lista">
            {d.plan.pausas.map((p) => (
              <li key={`${p.desde}${p.hasta}${p.nombre}`}>
                <div>
                  <strong>{p.nombre}</strong>
                  <span className="mini">{p.desde === p.hasta ? fechaCorta(p.desde) : `${fechaCorta(p.desde)} a ${fechaCorta(p.hasta)}`}</span>
                </div>
                <button type="button" className="btn-icono" aria-label={`Quitar pausa ${p.nombre}`} onClick={() => guardarPlan({ ...d.plan, pausas: d.plan.pausas.filter((x) => x !== p) })}>×</button>
              </li>
            ))}
          </ul>
        )}
        <div className="fila formulario">
          <label>Desde<input type="date" value={pausa.desde} onChange={(e) => setPausa({ ...pausa, desde: e.target.value, hasta: pausa.hasta || e.target.value })} /></label>
          <label>Hasta<input type="date" value={pausa.hasta} onChange={(e) => setPausa({ ...pausa, hasta: e.target.value })} /></label>
          <label>Nombre<input type="text" maxLength={40} placeholder="Vacaciones de invierno" value={pausa.nombre} onChange={(e) => setPausa({ ...pausa, nombre: e.target.value })} /></label>
        </div>
        <div className="fila">
          <button type="button" className="btn secundario chico" onClick={agregarPausa}>Agregar pausa</button>
          <button type="button" className="btn secundario chico" onClick={() => guardarPlan({ ...d.plan, pausas: sumarPausas(d.plan.pausas, feriadosFijos(anio)) })}>Agregar feriados fijos de {anio}</button>
        </div>
      </section>

      <section className="tarjeta" aria-labelledby="t-vistas">
        <h2 id="t-vistas">Lo que ya vieron en clase</h2>
        <p className="nota-texto">Marca las unidades que tu curso ya pasó. Con 3 o más marcadas, el repaso de los días normales se limita a ellas, para no estudiar lo que aún no te enseñan. Contrástalo con tu cuaderno y con Classroom: el orden del colegio puede ser distinto al de esta base.</p>
        {ASIGNATURAS.map((a) => (
          <details key={a.id}>
            <summary>{a.nombre} ({a.unidades.filter((u) => d.vistas.includes(u.id)).length}/{a.unidades.length})</summary>
            <ul className="lista">
              {a.unidades.map((u) => (
                <li key={u.id}>
                  <label className="interruptor">
                    <input type="checkbox" checked={d.vistas.includes(u.id)} onChange={() => alternarVista(u.id)} />
                    {u.titulo}
                  </label>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </section>

      {plan.avisos.map((a) => <p key={a} className="error" role="alert">{a}</p>)}

      <section className="tarjeta" aria-labelledby="t-prox">
        <h2 id="t-prox">Próximos 14 días</h2>
        <ol className="plan-dias">
          {plan.dias.map((dia) => (
            <li key={dia.fecha} className={`plan-dia${dia.estudia ? '' : ' libre'}`}>
              <div className="plan-dia-cab">
                <strong>{fechaCorta(dia.fecha)}</strong>
                <span className="mini">{dia.fecha === hoy ? 'hoy' : relativo(dia.fecha, hoy)}</span>
                {dia.estudia ? <span className="mini">{hhmm(dia.total)}</span> : <span className="mini">{dia.motivo === 'pausa' ? `pausa: ${dia.etiqueta}` : dia.motivo === 'omitido' ? 'lo dejaste libre' : 'día libre'}</span>}
                {dia.semanaPruebas && <span className="mini etiqueta-semana">semana de pruebas</span>}
              </div>
              {dia.rinde.map((e) => (
                <p key={e.id} className="dia-prueba">Rindes {e.titulo} ({nombreDe(e.asig)})</p>
              ))}
              {dia.estudia && dia.prepara.length > 0 && <p className="mini">Para {dia.prepara.map((e) => e.titulo).join(' y ')}</p>}
              {dia.recuperados > 0 && <p className="mini">Incluye un bloque pendiente de antes.</p>}
              {dia.estudia && <BloquesDia dia={dia} d={d} hoy={hoy} />}
              {dia.emergencia && (
                <>
                  <p className="mini">Plan de emergencia opcional (día libre, prueba mañana)</p>
                  <BloquesDia dia={{ ...dia, estudia: true }} d={d} hoy={hoy} />
                </>
              )}
            </li>
          ))}
        </ol>
      </section>
    </Pantalla>
  );
}
