import { Icono } from './ui.tsx';
import { alternarBloque, empezarBloque } from './estado.ts';
import { claveBloque, TOPE_DIA, type Bloque, type DiaPlan } from './lib/semana.ts';
import { hhmm } from './lib/tope.ts';
import { colorDe } from './lib/asignaturas.ts';
import { fechaCorta, lunesDe, sumarDias } from './lib/fechas.ts';
import { totalDia } from './lib/estudio.ts';
import type { Datos } from './tipos.ts';
import './estilos-plan.css';

const ICONO_BLOQUE: Record<Bloque['tipo'], string> = {
  tarjetas: 'tarjetas',
  unidad: 'estudiar',
  preguntas: 'lapiz',
  simulacro: 'trofeo',
  errores: 'lapiz',
  apuntes: 'estudiar',
  relampago: 'rayo',
  tarea: 'lapiz',
  repaso: 'tarjetas',
};

/** Lista de bloques de un día, con descansos entre ellos y casilla para marcarlos. */
export function BloquesDia({ dia, d, hoy }: { dia: DiaPlan; d: Datos; hoy: string }) {
  // Solo se marcan los bloques de hoy: ni los de días pasados ni los que aún no llegan.
  const fueraDeHoy = dia.fecha !== hoy;
  return (
    <ol className="bloques">
      {dia.bloques.map((b, i) => {
        const clave = claveBloque(dia.fecha, b);
        const hecho = d.bloquesHechos.includes(clave);
        return (
          <li key={b.id} className={`bloque${hecho ? ' hecho' : ''}`} style={{ ['--i' as string]: i, ...(b.asig ? { ['--c' as string]: colorDe(b.asig) } : {}) }}>
            <button
              type="button"
              className="casilla"
              aria-pressed={hecho}
              aria-label={`${hecho ? 'Desmarcar' : 'Marcar como hecho'}: ${b.titulo}`}
              onClick={() => alternarBloque(clave)}
              disabled={fueraDeHoy}
            >
              <Icono n="ok" tam={18} />
            </button>
            <a className="bloque-cuerpo" href={b.href}>
              <span className="bloque-titulo">
                <Icono n={ICONO_BLOQUE[b.tipo]} tam={16} />
                {b.titulo}
              </span>
              <span className="bloque-detalle">{b.detalle}</span>
            </a>
            <span className="bloque-min">{b.min}<small> min</small></span>
            {!fueraDeHoy && !hecho && (
              <button
                type="button"
                className="btn chico empezar"
                aria-label={`Empezar bloque de ${b.min} minutos: ${b.titulo}`}
                onClick={() => {
                  empezarBloque(clave, b.min, b.titulo, b.href);
                  location.hash = b.href;
                }}
              >
                Empezar
              </button>
            )}
            {i < dia.bloques.length - 1 && <span className="descanso" aria-hidden="true">descansa 5 min</span>}
          </li>
        );
      })}
    </ol>
  );
}

/** Cinta de medir: lo estudiado hoy contra el tope de 2 h 30. */
export function CintaTiempo({ usado, plan }: { usado: number; plan: number }) {
  const pct = (m: number) => `${Math.min(100, (m / TOPE_DIA) * 100)}%`;
  const lleno = usado >= TOPE_DIA;
  return (
    <div className={`cinta${lleno ? ' llena' : ''}`}>
      <div
        className="cinta-pista"
        role="img"
        aria-label={`Hoy llevas ${hhmm(usado)} de estudio. El máximo diario es ${hhmm(TOPE_DIA)}.`}
      >
        <span className="cinta-lleno" style={{ width: pct(usado) }} />
        {[30, 60, 90, 120].map((m) => (
          <i key={m} className="marca" style={{ left: pct(m) }} />
        ))}
        {plan > 0 && plan < TOPE_DIA && <i className="meta-plan" style={{ left: pct(plan) }} title={`Plan de hoy: ${hhmm(plan)}`} />}
      </div>
      <div className="cinta-pie">
        <span><strong>{hhmm(usado)}</strong> hoy</span>
        {plan > 0 && plan < TOPE_DIA && <span>plan {hhmm(plan)}</span>}
        <span>tope {hhmm(TOPE_DIA)}</span>
      </div>
    </div>
  );
}

const INICIALES = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** Semana de lunes a domingo: lo cumplido, lo que viene y los días libres. */
export function TiraSemana({ hoy, d, plan }: { hoy: string; d: Datos; plan: DiaPlan[] }) {
  const lunes = lunesDe(hoy);
  const porFecha = new Map(plan.map((x) => [x.fecha, x]));
  const activos = new Set(d.actividad);
  const dias = Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));
  const cumplidos = dias.filter((f) => activos.has(f) && d.plan.dias.includes(new Date(f + 'T12:00').getDay())).length;
  return (
    <div className="tira">
      <ul className="tira-dias" aria-label="Tu semana">
        {dias.map((f, i) => {
          const dow = new Date(f + 'T12:00').getDay();
          const estudia = d.plan.dias.includes(dow);
          const hecho = activos.has(f);
          const p = porFecha.get(f);
          const estado = f === hoy ? 'hoy' : f < hoy ? (hecho ? 'cumplido' : estudia ? 'perdido' : 'libre') : estudia ? 'viene' : 'libre';
          const texto = !estudia ? 'libre' : hecho ? 'hecho' : p?.total ? `${p.total}′` : '';
          return (
            <li key={f} className={`tira-dia ${estado}${estudia ? '' : ' descanso-dia'}`} aria-label={`${fechaCorta(f)}: ${estudia ? (hecho ? 'estudiaste' : 'día de estudio') : 'día libre'}`}>
              <span className="tira-letra">{INICIALES[i]}</span>
              <span className="tira-sello">{hecho ? <Icono n="ok" tam={16} /> : null}</span>
              <span className="tira-texto">{texto}</span>
            </li>
          );
        })}
      </ul>
      <p className="tira-resumen"><strong>{cumplidos} de 5</strong> días de estudio esta semana</p>
    </div>
  );
}

/** Cómo te fue la semana (lunes a domingo): días, bloques y minutos. */
export function ResumenSemanal({ d, lunes }: { d: Datos; lunes: string }) {
  const dias = Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));
  const activos = dias.filter((f) => d.actividad.includes(f) && d.plan.dias.includes(new Date(f + 'T12:00').getDay())).length;
  const bloques = d.bloquesHechos.filter((k) => dias.includes(k.slice(0, 10))).length;
  const minutos = Math.round(dias.reduce((s, f) => s + totalDia(d.minutos, f) + (d.segundos[f] ?? 0) / 60, 0));
  const fin = sumarDias(lunes, 6);
  return (
    <section className="tarjeta resumen-semana" aria-labelledby="t-res-sem">
      <h2 id="t-res-sem">Tu semana, en resumen</h2>
      <p className="mini">{fechaCorta(lunes)} a {fechaCorta(fin)}</p>
      <div className="fila reparto">
        <div className="dato"><strong>{activos}/5</strong><span className="mini">días de estudio</span></div>
        <div className="dato"><strong>{bloques}</strong><span className="mini">bloques cumplidos</span></div>
        <div className="dato"><strong>{hhmm(minutos)}</strong><span className="mini">de estudio</span></div>
      </div>
      <p className="nota-texto">
        {activos >= 5 ? 'Cumpliste tus 5 días. Así se construyen las notas.' : activos >= 3 ? 'Buena semana. Un día más y era perfecta.' : 'Semana floja: no pasa nada. Empieza la próxima con un día corto y suma.'}
      </p>
    </section>
  );
}

/** Los días de estudio de la semana que viene, para planificarla desde el domingo. */
export function SemanaSiguiente({ plan, lunes }: { plan: DiaPlan[]; lunes: string }) {
  const dias = plan.filter((x) => x.fecha >= lunes && x.fecha <= sumarDias(lunes, 6));
  if (dias.length === 0) return null;
  const pruebas = dias.flatMap((x) => x.rinde);
  return (
    <section className="tarjeta" aria-labelledby="t-sig">
      <h2 id="t-sig">Planifica tu semana que viene</h2>
      {pruebas.length > 0 ? (
        <p className="nota-texto">Pruebas: {pruebas.map((e) => `${e.titulo} (${fechaCorta(e.fecha)})`).join(' · ')}</p>
      ) : (
        <p className="nota-texto">Sin pruebas a la vista: semana tranquila para adelantar.</p>
      )}
      <ul className="lista">
        {dias.map((x) => (
          <li key={x.fecha}>
            <div>
              <strong>{fechaCorta(x.fecha)}</strong>
              <span className="mini">
                {x.motivo === 'pausa' ? `Pausa: ${x.etiqueta}` : x.estudia ? `${x.bloques.length} bloques${x.prepara.length ? ` · para ${x.prepara.map((e) => e.titulo).join(' y ')}` : ''}` : 'día libre'}
              </span>
            </div>
            <strong>{x.estudia ? hhmm(x.total) : ''}</strong>
          </li>
        ))}
      </ul>
      <a className="btn secundario" href="#/plan">Ajustar mi plan</a>
    </section>
  );
}
