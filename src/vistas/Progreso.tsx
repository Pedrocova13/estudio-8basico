import { Barra, Icono, Pantalla } from '../ui.tsx';
import { guardarMeta, useDatos } from '../estado.ts';
import { ASIGNATURAS, TODAS_PREGUNTAS } from '../contenido/index.ts';
import { fechaCorta, hoyISO, racha } from '../lib/fechas.ts';
import { semana, ultimos7 } from '../lib/estudio.ts';
import { nota } from '../lib/nota.ts';
import { colorDe, nombreDe } from '../lib/asignaturas.ts';
import { logros, nivelDe, xpTotal } from '../lib/logros.ts';
import { dominada } from './Estudiar.tsx';
import { CampoNum } from './Temporizador.tsx';
import { ProgresoExtras } from './ProgresoExtras.tsx';
import '../estilos-notas.css';

export function Progreso() {
  const d = useDatos();
  const dominadas = TODAS_PREGUNTAS.filter((p) => dominada(d, p)).length;
  const errores = TODAS_PREGUNTAS.filter((p) => (d.respuestas[p.id]?.mal ?? 0) > (d.respuestas[p.id]?.ok ?? 0)).length;
  const ultimos = d.simulacros.slice(-5).reverse();
  const hoy = hoyISO();
  const sem = semana(d.minutos, hoy);
  const dias = ultimos7(d.minutos, hoy);
  const maxDia = Math.max(1, ...dias.map((x) => x.minutos));
  const maxAsig = Math.max(1, ...sem.porAsig.map((x) => x.minutos));
  const nv = nivelDe(xpTotal(d));
  const misLogros = logros(d, hoy);

  return (
    <Pantalla ancha titulo="Progreso">
      <section className="tarjeta fila reparto">
        <div className="dato"><Icono n="fuego" /><strong>{racha(d.actividad)}</strong><span className="mini">días seguidos</span></div>
        <div className="dato"><strong>{dominadas}</strong><span className="mini">preguntas dominadas</span></div>
        <div className="dato"><strong>{Object.keys(d.tarjetas).length}</strong><span className="mini">tarjetas vistas</span></div>
      </section>

      <section className="tarjeta" aria-labelledby="t-nivel">
        <h2 id="t-nivel">Nivel {nv.nivel} · {nv.titulo}</h2>
        <Barra valor={nv.pct} />
        <p className="nota-texto">{nv.xpEnNivel} de {nv.xpNivel} puntos. Ganas puntos al responder, repasar tarjetas, hacer simulacros y cumplir bloques del plan.</p>
        <ul className="logros">
          {misLogros.map((l) => (
            <li key={l.id} className={l.avance >= 1 ? 'ganado' : ''}>
              <span className="logro-medalla" aria-hidden="true"><Icono n={l.avance >= 1 ? 'trofeo' : 'candado'} tam={18} /></span>
              <span className="logro-texto">
                <strong>{l.titulo}</strong>
                <span className="mini">{l.avance >= 1 ? 'Conseguido' : `${l.detalle} (${l.actual}/${l.meta})`}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="tarjeta">
        <h2>Esta semana</h2>
        <div className="fila entre">
          <span><strong className="gigante">{sem.total}</strong> <span className="mini">de {d.metaSemanal} min</span></span>
          <span className={sem.total >= d.metaSemanal ? 'ok' : 'mini'}>{sem.total >= d.metaSemanal ? 'Meta cumplida' : `Faltan ${d.metaSemanal - sem.total} min`}</span>
        </div>
        <Barra valor={Math.min(1, sem.total / d.metaSemanal)} />
        {sem.porAsig.length > 0 && (
          <div>
            <span className="mini">Minutos por asignatura</span>
            {sem.porAsig.map((x) => (
              <div key={x.asig} className="fila-barra">
                <div className="fila entre"><strong>{nombreDe(x.asig)}</strong><span className="mini">{x.minutos} min</span></div>
                <Barra valor={x.minutos / maxAsig} color={colorDe(x.asig)} />
              </div>
            ))}
          </div>
        )}
        <div>
          <span className="mini">Últimos 7 días</span>
          <ul className="lista">
            {dias.map((x) => (
              <li key={x.fecha} className="fila-dia">
                <span className="mini">{fechaCorta(x.fecha)}</span>
                <Barra valor={x.minutos / maxDia} />
                <span className="min">{x.minutos} min</span>
              </li>
            ))}
          </ul>
        </div>
        <CampoNum etiqueta="Meta semanal" unidad="min" min={10} max={5000} paso={10} valor={d.metaSemanal} onValor={guardarMeta} />
        <div className="enlaces">
          <a className="btn secundario" href="#/temporizador">Temporizador</a>
          <a className="btn secundario" href="#/notas">Notas y promedio</a>
        </div>
      </section>

      <section className="tarjeta">
        <h2>Por asignatura</h2>
        {ASIGNATURAS.map((a) => {
          const total = a.unidades.reduce((n, u) => n + u.preguntas.length, 0);
          const buenas = a.unidades.reduce((n, u) => n + u.preguntas.filter((p) => dominada(d, p)).length, 0);
          return (
            <div key={a.id} className="fila-barra">
              <div className="fila entre"><strong>{a.nombre}</strong><span className="mini">{buenas}/{total}</span></div>
              <Barra valor={total ? buenas / total : 0} color={a.color} />
            </div>
          );
        })}
      </section>

      <section className="tarjeta">
        <h2>Mis errores</h2>
        <p className="nota-texto">{errores === 0 ? 'Ninguna pregunta pendiente.' : `${errores} preguntas en las que fallas más de lo que aciertas.`}</p>
        {errores > 0 && <a className="btn" href="#/quiz/errores/todos">Practicar mis errores</a>}
      </section>

      <section className="tarjeta">
        <h2>Últimos simulacros</h2>
        {ultimos.length === 0 ? (
          <p className="nota-texto">Todavía no has hecho simulacros.</p>
        ) : (
          <ul className="lista">
            {ultimos.map((s, i) => (
              <li key={i}>
                <div>
                  <strong>{nombreDe(s.asig)}</strong>
                  <span className="mini">{fechaCorta(s.fecha)} · {s.correctas}/{s.total}</span>
                </div>
                <strong>{nota(s.correctas / s.total).toFixed(1).replace('.', ',')}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>
      <ProgresoExtras />
    </Pantalla>
  );
}
