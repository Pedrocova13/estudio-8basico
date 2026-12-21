import { useState } from 'react';
import { Barra, Pantalla } from '../ui.tsx';
import { useClassroom, useDatos } from '../estado.ts';
import { evaluaciones } from '../lib/agenda.ts';
import { fechaCorta, hoyISO, racha, relativo } from '../lib/fechas.ts';
import { semana } from '../lib/estudio.ts';
import { agruparPorAsig, fmt, promedio } from '../lib/notas.ts';
import { nombreDe } from '../lib/asignaturas.ts';
import { hashPin } from '../lib/colegio.ts';
import { nivelDe, xpTotal } from '../lib/logros.ts';

const CLAVE_OK = 'e8-pin-ok';

/** Vista de solo lectura para el apoderado, con candado de PIN opcional y botón para imprimir. */
export function Apoderado() {
  const d = useDatos();
  const cl = useClassroom();
  const hoy = hoyISO();
  const [libre, setLibre] = useState(() => !d.ajustes.pin || sessionStorage.getItem(CLAVE_OK) === d.ajustes.pin);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!libre) {
    return (
      <Pantalla titulo="Vista de apoderado" atras="#/mas">
        <form className="tarjeta" onSubmit={async (e) => {
          e.preventDefault();
          if ((await hashPin(pin)) === d.ajustes.pin) { sessionStorage.setItem(CLAVE_OK, d.ajustes.pin); setLibre(true); }
          else { setError('PIN incorrecto.'); setPin(''); }
        }}>
          <label className="formulario"><span className="mini">PIN de adulto</span><input className="campo" type="password" inputMode="numeric" autoFocus value={pin} maxLength={8} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} /></label>
          <button className="btn" disabled={pin.length < 4}>Entrar</button>
          {error && <p className="mal" role="alert">{error}</p>}
        </form>
      </Pantalla>
    );
  }

  const sem = semana(d.minutos, hoy);
  const nv = nivelDe(xpTotal(d));
  const proximas = evaluaciones(d, cl).filter((e) => e.fecha >= hoy).sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, 8);
  const porAsig = Object.entries(agruparPorAsig(d.notas));
  return (
    <Pantalla titulo="Reporte semanal" atras="#/mas" acciones={<button className="btn chico secundario no-imprimir" onClick={() => window.print()}>Imprimir</button>}>
      <p className="sub">Semana del {fechaCorta(hoy)} · solo lectura</p>
      <section className="tarjeta">
        <h2>Estudio de la semana</h2>
        <p><strong>{sem.total}</strong> de {d.metaSemanal} minutos de meta · racha de {racha(d.actividad, hoy)} días · nivel {nv.nivel} ({nv.titulo})</p>
        <Barra valor={Math.min(1, sem.total / d.metaSemanal)} />
        {sem.porAsig.length > 0 && <ul className="lista">{sem.porAsig.map((x) => <li key={x.asig}><span>{nombreDe(x.asig)}</span><span className="mini">{x.minutos} min</span></li>)}</ul>}
        <p className="mini">El tiempo diario está limitado a 2 h 30 por la propia app.</p>
      </section>
      <section className="tarjeta">
        <h2>Notas registradas</h2>
        {porAsig.length === 0 ? <p className="nota-texto">Aún no hay notas.</p> : (
          <ul className="lista">{porAsig.map(([a, ns]) => <li key={a}><span>{nombreDe(a)}</span><strong>{fmt(promedio(ns) ?? 0)}</strong></li>)}</ul>
        )}
        <p className="mini">Meta de promedio: {fmt(d.metaPromedio)}</p>
      </section>
      <section className="tarjeta">
        <h2>Próximas evaluaciones</h2>
        {proximas.length === 0 ? <p className="nota-texto">No hay evaluaciones cargadas.</p> : (
          <ul className="lista">{proximas.map((e) => <li key={e.id}><div><strong>{nombreDe(e.asig)}: {e.titulo}</strong><span className="mini">{fechaCorta(e.fecha)} · {relativo(e.fecha, hoy)}</span></div></li>)}</ul>
        )}
      </section>
      {d.simulacros.length > 0 && (
        <section className="tarjeta">
          <h2>Últimos simulacros</h2>
          <ul className="lista">{d.simulacros.slice(-5).reverse().map((s, i) => <li key={i}><span>{nombreDe(s.asig)} · {fechaCorta(s.fecha)}</span><span className="mini">{s.correctas}/{s.total}</span></li>)}</ul>
        </section>
      )}
    </Pantalla>
  );
}
