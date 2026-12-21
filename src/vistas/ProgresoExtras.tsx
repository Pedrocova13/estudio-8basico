import { Barra } from '../ui.tsx';
import { guardarMetaPromedio, quitarReporte, useDatos } from '../estado.ts';
import { ASIGNATURAS, TODAS_PREGUNTAS } from '../contenido/index.ts';
import { colorDe, nombreDe } from '../lib/asignaturas.ts';
import { tasaDeAciertos, bancoVigente } from '../lib/banco.ts';
import { agruparPorAsig, fmt, promedio } from '../lib/notas.ts';
import { nota } from '../lib/nota.ts';

/** Metas de promedio, nota probable según la práctica, estadísticas locales y preguntas reportadas. */
export function ProgresoExtras() {
  const d = useDatos();
  const banco = bancoVigente(TODAS_PREGUNTAS, d);
  const porAsig = agruparPorAsig(d.notas);
  const asigs = [...new Set([...Object.keys(porAsig), ...ASIGNATURAS.map((a) => a.id)])];
  const minutos = Object.values(d.minutos).reduce((s, dia) => s + Object.values(dia).reduce((a, m) => a + m, 0), 0);
  const ok = Object.values(d.respuestas).reduce((s, x) => s + x.ok, 0);
  const mal = Object.values(d.respuestas).reduce((s, x) => s + x.mal, 0);
  const cajas = [1, 2, 3, 4, 5].map((c) => Object.values(d.tarjetas).filter((t) => t.caja === c).length);
  return (
    <>
      <section className="tarjeta">
        <h2>Meta de promedio del semestre</h2>
        <label className="deslizador"><span>Mi meta: {fmt(d.metaPromedio)}</span>
          <input type="range" min={4} max={7} step={0.1} value={d.metaPromedio} onChange={(e) => guardarMetaPromedio(Number(e.target.value))} />
        </label>
        {asigs.map((a) => {
          const p = porAsig[a] ? promedio(porAsig[a]) : null;
          if (p === null) return null;
          return (
            <div key={a} className="analisis">
              <span>{nombreDe(a)}</span><span className={p >= d.metaPromedio ? 'ok' : 'mini'}>{fmt(p)} {p >= d.metaPromedio ? '· en meta' : `· faltan ${fmt(d.metaPromedio - p)}`}</span>
              <Barra valor={Math.min(1, p / 7)} color={colorDe(a)} />
            </div>
          );
        })}
        {Object.keys(porAsig).length === 0 && <p className="nota-texto">Agrega tus notas en «Notas y promedio» (o impórtalas desde Más) para ver cuánto falta para tu meta.</p>}
      </section>

      <section className="tarjeta">
        <h2>Nota probable según tu práctica</h2>
        <p className="nota-texto">Estimación con tus respuestas registradas y exigencia del 60 %. Sirve para orientarte; no es tu nota real, y necesita al menos 10 respuestas por asignatura.</p>
        <ul className="lista">
          {ASIGNATURAS.map((a) => {
            const t = tasaDeAciertos(banco, d.respuestas, a.id);
            return <li key={a.id}><span>{a.nombre}</span>{t ? <strong>{fmt(nota(t.tasa))} <span className="mini">({Math.round(t.tasa * 100)} % de {t.n})</span></strong> : <span className="mini">faltan respuestas</span>}</li>;
          })}
        </ul>
      </section>

      <section className="tarjeta">
        <h2>Tus números</h2>
        <ul className="lista">
          <li><span>Minutos de estudio registrados</span><strong>{minutos}</strong></li>
          <li><span>Días con estudio</span><strong>{d.actividad.length}</strong></li>
          <li><span>Preguntas respondidas</span><strong>{ok + mal}{ok + mal > 0 && <span className="mini"> · {Math.round((ok / (ok + mal)) * 100)} % de acierto</span>}</strong></li>
          <li><span>Bloques del plan cumplidos</span><strong>{d.bloquesHechos.length}</strong></li>
          <li><span>Tarjetas por caja (1 a 5)</span><strong>{cajas.join(' · ')}</strong></li>
        </ul>
        <p className="mini">Estas cifras se calculan en este dispositivo; no se envían a ningún lado.</p>
        <a className="btn secundario" href="#/quiz/favoritas">Practicar mis favoritas ({d.favoritas.length})</a>
      </section>

      {d.reportes.length > 0 && (
        <section className="tarjeta">
          <h2>Preguntas que reportaste</h2>
          <p className="nota-texto">Ya no aparecen en tus prácticas. Si te equivocaste, vuelve a activarlas.</p>
          <ul className="lista">
            {d.reportes.map((r) => {
              const p = TODAS_PREGUNTAS.find((x) => x.id === r.id);
              return <li key={r.id}><div><strong>{p?.enunciado ?? r.id}</strong><span className="mini">{r.motivo} · {r.fecha}</span></div><button className="btn-texto" onClick={() => quitarReporte(r.id)}>Reactivar</button></li>;
            })}
          </ul>
        </section>
      )}
    </>
  );
}
