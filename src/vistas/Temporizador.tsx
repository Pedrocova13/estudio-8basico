import { useEffect, useId, useState } from 'react';
import { Barra, Etiqueta, Pantalla } from '../ui.tsx';
import {
  asignarTemporizador, cancelarTemporizador, descartarAviso, guardarConfTemp, iniciarTemporizador,
  pausarTemporizador, reanudarTemporizador, sincronizarTemporizador, ultimoAviso, useDatos,
} from '../estado.ts';
import { META, nombreDe } from '../lib/asignaturas.ts';
import { corre, duracionMs, FOCOS_POR_RONDA, RANGO, restanteMs, totalDia } from '../lib/estudio.ts';
import { hoyISO } from '../lib/fechas.ts';
import { hhmm, restanteDia, TOPE_DIA } from '../lib/tope.ts';
import type { FaseTemp } from '../tipos.ts';
import '../estilos-notas.css';

export const ASIGS_ESTUDIO = Object.keys(META).filter((id) => id !== 'otra' && id !== 'jef');

const ETIQUETA: Record<FaseTemp, string> = { foco: 'Foco', pausa: 'Pausa', larga: 'Pausa larga' };

const mmss = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/** Campo numérico entero con rango: solo guarda valores válidos y avisa si no lo son. */
export function CampoNum({ etiqueta, valor, min, max, paso = 1, unidad, onValor }: {
  etiqueta: string; valor: number; min: number; max: number; paso?: number; unidad: string; onValor: (n: number) => void;
}) {
  const id = useId();
  const [txt, setTxt] = useState(String(valor));
  useEffect(() => setTxt(String(valor)), [valor]);
  const n = Number(txt);
  const ok = txt.trim() !== '' && Number.isInteger(n) && n >= min && n <= max;
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta} ({unidad})</label>
      <input
        id={id} type="number" inputMode="numeric" min={min} max={max} step={paso} value={txt}
        aria-invalid={!ok} aria-describedby={`${id}-r`}
        onChange={(e) => {
          setTxt(e.target.value);
          const v = Number(e.target.value);
          if (e.target.value.trim() !== '' && Number.isInteger(v) && v >= min && v <= max) onValor(v);
        }}
        onBlur={() => !ok && setTxt(String(valor))}
      />
      <span id={`${id}-r`} className={ok ? 'campo-texto' : 'campo-texto error'}>Entre {min} y {max}</span>
    </div>
  );
}

export function Temporizador() {
  const d = useDatos();
  const [ahora, setAhora] = useState(() => Date.now());
  const t = d.temporizador;
  const aviso = ultimoAviso();

  // El conteo real sale de las marcas de tiempo; el intervalo solo refresca la pantalla.
  useEffect(() => {
    sincronizarTemporizador();
    const i = setInterval(() => {
      setAhora(Date.now());
      sincronizarTemporizador();
    }, 1000);
    return () => clearInterval(i);
  }, []);

  const [asigElegida, setAsigElegida] = useState('');
  const asig = t ? t.asig : asigElegida;
  const total = t ? duracionMs(t.fase, t.conf) : duracionMs('foco', d.confTemp);
  const resta = t ? restanteMs(t, ahora) : total;
  const enMarcha = !!t && corre(t);
  const sinIniciar = !!t && !enMarcha && t.fase === 'foco' && resta === total;
  const ciclo = t ? t.ciclo % FOCOS_POR_RONDA : 0;
  const hoy = totalDia(d.minutos, hoyISO());
  const sinCupo = restanteDia(d, hoyISO()) < d.confTemp.foco;

  const elegirAsig = (v: string) => (t && !enMarcha ? asignarTemporizador(v) : setAsigElegida(v));
  const bloqueada = enMarcha || (!!t && !sinIniciar);

  return (
    <Pantalla titulo="Temporizador de estudio" atras="#/estudiar">
      {aviso && (
        <div className="aviso" role="status">
          <span>{aviso.fase === 'foco' ? 'Foco terminado. A descansar un rato.' : 'Pausa terminada. Listo para otro foco.'}</span>
          <button className="btn secundario" onClick={descartarAviso}>Entendido</button>
        </div>
      )}

      <section className="tarjeta centro" aria-label="Temporizador">
        <span className="fase">{t ? ETIQUETA[t.fase] : 'Foco'}{!enMarcha && t && !sinIniciar ? ' · en pausa' : ''}</span>
        <div className="reloj" role="timer" aria-live="off" aria-label={`Quedan ${mmss(resta)}`}>{mmss(resta)}</div>
        <div style={{ width: '100%' }}><Barra valor={total ? 1 - resta / total : 0} /></div>
        <div className="ronda" role="img" aria-label={`${ciclo} de ${FOCOS_POR_RONDA} focos de la ronda`}>
          {Array.from({ length: FOCOS_POR_RONDA }, (_, i) => <i key={i} className={i < ciclo ? 'llena' : ''} />)}
        </div>
        {asig && <Etiqueta asig={asig} />}

        <div className="fila centrar">
          {!t && <button className="btn" disabled={sinCupo} onClick={() => iniciarTemporizador(asigElegida)}>Iniciar foco</button>}
          {t && enMarcha && <button className="btn" onClick={pausarTemporizador}>Pausar</button>}
          {t && !enMarcha && <button className="btn" disabled={sinCupo && sinIniciar} onClick={reanudarTemporizador}>{sinIniciar ? 'Iniciar' : 'Reanudar'}</button>}
          {t && <button className="btn peligro" onClick={cancelarTemporizador}>Cancelar</button>}
        </div>
        {t && <p className="mini">Si cancelas, el foco a medias no suma minutos.</p>}
        <p className="mini">Hoy llevas {hoy} min de foco.</p>
        {sinCupo && !enMarcha && (
          <p className="error" role="status">
            Te quedan {Math.floor(restanteDia(d, hoyISO()))} min de los {hhmm(TOPE_DIA)} diarios: no alcanza para un foco de {d.confTemp.foco} min. Mañana sigues.
          </p>
        )}
      </section>

      <section className="tarjeta formulario">
        <h2>Asignatura</h2>
        <label>
          ¿Qué vas a estudiar? (opcional)
          <select value={asig} disabled={bloqueada} onChange={(e) => elegirAsig(e.target.value)}>
            <option value="">Sin asignatura</option>
            {ASIGS_ESTUDIO.map((id) => <option key={id} value={id}>{nombreDe(id)}</option>)}
          </select>
        </label>
      </section>

      <section className="tarjeta">
        <h2>Configuración</h2>
        <div className="campos">
          <CampoNum etiqueta="Foco" unidad="min" min={RANGO.foco[0]} max={RANGO.foco[1]} valor={d.confTemp.foco}
            onValor={(foco) => guardarConfTemp({ ...d.confTemp, foco })} />
          <CampoNum etiqueta="Pausa" unidad="min" min={RANGO.pausa[0]} max={RANGO.pausa[1]} valor={d.confTemp.pausa}
            onValor={(pausa) => guardarConfTemp({ ...d.confTemp, pausa })} />
          <label className="campo check ancho">
            <input type="checkbox" checked={d.confTemp.pausaLarga}
              onChange={(e) => guardarConfTemp({ ...d.confTemp, pausaLarga: e.target.checked })} />
            Pausa larga (15 min) cada {FOCOS_POR_RONDA} focos
          </label>
        </div>
        <p className="nota-texto">Los cambios se aplican a la próxima sesión. El tiempo sigue corriendo aunque cambies de pantalla o cierres la pestaña.</p>
      </section>
    </Pantalla>
  );
}
