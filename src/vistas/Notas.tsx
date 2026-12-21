import { useMemo, useState, type FormEvent } from 'react';
import { Etiqueta, Icono, Pantalla, Vacio } from '../ui.tsx';
import { agregarNota, quitarNota, useDatos } from '../estado.ts';
import { colorDe, nombreDe } from '../lib/asignaturas.ts';
import { esFechaISO, fechaCorta, hoyISO } from '../lib/fechas.ts';
import {
  agruparPorAsig, APROBACION, fmt, leerNota, leerPond, notaNecesaria, promedio, promedioGeneral,
} from '../lib/notas.ts';
import { ASIGS_ESTUDIO } from './Temporizador.tsx';
import '../estilos-notas.css';

const OBJETIVOS = [4, 5, 5.5, 6, 7];
const claseProm = (p: number | null) => (p === null ? '' : p >= APROBACION ? 'aprobado' : 'reprobado');

function Calculadora() {
  const { notas } = useDatos();
  const [asig, setAsig] = useState(ASIGS_ESTUDIO[0]);
  const [obj, setObj] = useState<number | 'otro'>(5);
  const [otro, setOtro] = useState('');
  const [pond, setPond] = useState('');

  const objetivo = obj === 'otro' ? leerNota(otro) : obj;
  const p = leerPond(pond);
  const errores: string[] = [];
  if (objetivo === null) errores.push('El promedio objetivo debe estar entre 1,0 y 7,0.');
  if (p === null) errores.push('La ponderación debe estar entre 1 y 100 (déjala vacía para igual peso).');
  const propias = notas.filter((n) => n.asig === asig);
  const r = objetivo !== null && p !== null ? notaNecesaria(propias, objetivo, p) : null;

  return (
    <section className="tarjeta formulario">
      <h2>¿Qué nota necesito?</h2>
      <label>
        Asignatura
        <select value={asig} onChange={(e) => setAsig(e.target.value)}>
          {ASIGS_ESTUDIO.map((id) => <option key={id} value={id}>{nombreDe(id)}</option>)}
        </select>
      </label>
      <div role="group" aria-label="Promedio objetivo">
        <span className="mini">Promedio al que quiero llegar</span>
        <div className="chips">
          {OBJETIVOS.map((o) => (
            <button key={o} type="button" className="chip" aria-pressed={obj === o} onClick={() => setObj(o)}>{fmt(o)}</button>
          ))}
          <button type="button" className="chip" aria-pressed={obj === 'otro'} onClick={() => setObj('otro')}>Otro</button>
        </div>
      </div>
      {obj === 'otro' && (
        <label>
          Promedio objetivo
          <input inputMode="decimal" placeholder="Ej: 5,8" value={otro} onChange={(e) => setOtro(e.target.value)} aria-invalid={objetivo === null} />
        </label>
      )}
      <label>
        Ponderación de la próxima evaluación (%)
        <input inputMode="decimal" placeholder="Vacío = una nota más con igual peso" value={pond} onChange={(e) => setPond(e.target.value)} aria-invalid={p === null} />
      </label>
      {errores.map((e) => <p key={e} className="error" role="alert">{e}</p>)}
      <div role="status">
        {r?.estado === 'posible' && (
          <p className="resultado ok">
            Necesitas al menos un <strong>{fmt(r.nota)}</strong> para llegar a {fmt(objetivo as number)}
            {propias.length === 0 ? ' (aún no tienes notas en esta asignatura).' : '.'}
          </p>
        )}
        {r?.estado === 'imposible' && (
          <p className="resultado mal">
            Ya no se puede llegar a {fmt(objetivo as number)}: con un 7,0 quedarías en {fmt(r.maximo)}.
          </p>
        )}
        {r?.estado === 'asegurado' && (
          <p className="resultado ok">Ya lo tienes asegurado: aunque saques 1,0 llegas a {fmt(objetivo as number)}.</p>
        )}
      </div>
      <p className="nota-texto">El promedio redondea a un decimal (3,95 pasa a 4,0). Con ponderaciones que no suman 100 %, se calcula sobre lo evaluado hasta ahora.</p>
    </section>
  );
}

export function Notas() {
  const d = useDatos();
  const porAsig = useMemo(() => agruparPorAsig(d.notas), [d.notas]);
  const general = promedioGeneral(d.notas);

  const [asig, setAsig] = useState(ASIGS_ESTUDIO[0]);
  const [titulo, setTitulo] = useState('');
  const [nota, setNota] = useState('');
  const [pond, setPond] = useState('');
  const [fecha, setFecha] = useState(hoyISO());
  const [error, setError] = useState('');

  const guardar = (e: FormEvent) => {
    e.preventDefault();
    const n = leerNota(nota);
    const p = leerPond(pond);
    if (n === null) return setError('La nota debe estar entre 1,0 y 7,0 (puedes usar coma o punto).');
    if (p === null) return setError('La ponderación debe estar entre 1 y 100, o vacía.');
    if (!esFechaISO(fecha)) return setError('Elige una fecha válida.');
    agregarNota({ asig, fecha, nota: n, pond: p, titulo: titulo.trim() || 'Evaluación' });
    setError('');
    setTitulo('');
    setNota('');
    setPond('');
  };

  const quitar = (id: string, t: string) => {
    if (confirm(`¿Eliminar la nota "${t}"?`)) quitarNota(id);
  };

  return (
    <Pantalla titulo="Notas y promedio" atras="#/estudiar">
      <section className="tarjeta centro">
        <span className="mini">Promedio general</span>
        <div className={`prom ${claseProm(general)}`}>{general === null ? '–' : fmt(general)}</div>
        <p className="nota-texto">
          {general === null ? 'Agrega tu primera nota.' : general >= APROBACION ? 'Vas aprobando (mínimo 4,0).' : 'Bajo 4,0: a recuperar.'}
        </p>
      </section>

      <form className="tarjeta formulario" onSubmit={guardar} noValidate>
        <h2>Agregar nota</h2>
        <div className="campos">
          <label className="ancho">
            Asignatura
            <select value={asig} onChange={(e) => setAsig(e.target.value)}>
              {ASIGS_ESTUDIO.map((id) => <option key={id} value={id}>{nombreDe(id)}</option>)}
            </select>
          </label>
          <label className="ancho">
            Título
            <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej: Prueba unidad 2" maxLength={60} />
          </label>
          <label>
            Nota (1,0–7,0)
            <input inputMode="decimal" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="5,5" aria-invalid={!!error && leerNota(nota) === null} />
          </label>
          <label>
            Ponderación % (opcional)
            <input inputMode="decimal" value={pond} onChange={(e) => setPond(e.target.value)} placeholder="30" />
          </label>
          <label className="ancho">
            Fecha
            <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </label>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" type="submit">Guardar nota</button>
      </form>

      {Object.keys(porAsig).length === 0 ? (
        <Vacio>Todavía no hay notas registradas.</Vacio>
      ) : (
        Object.entries(porAsig).map(([id, lista]) => {
          const prom = promedio(lista);
          return (
            <section key={id} className="tarjeta asig" style={{ ['--c' as string]: colorDe(id) }}>
              <div className="fila entre">
                <div><Etiqueta asig={id} /><span className="mini">{lista.length} {lista.length === 1 ? 'nota' : 'notas'}{lista.some((n) => n.pond) ? ' · ponderado' : ''}</span></div>
                <div className={`prom ${claseProm(prom)}`} aria-label={`Promedio ${prom === null ? '' : fmt(prom)}`}>{prom === null ? '–' : fmt(prom)}</div>
              </div>
              <ul className="lista">
                {[...lista].sort((a, b) => a.fecha.localeCompare(b.fecha)).map((n) => (
                  <li key={n.id}>
                    <div>
                      <strong>{n.titulo}</strong>
                      <span className="mini">{fechaCorta(n.fecha)}{n.pond ? ` · ${n.pond}%` : ''}</span>
                    </div>
                    <div className="fila nota-fila">
                      <span className="valor">{fmt(n.nota)}</span>
                      <button className="btn-icono" aria-label={`Eliminar nota ${n.titulo}`} onClick={() => quitar(n.id, n.titulo)}>
                        <Icono n="x" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}

      <Calculadora />
    </Pantalla>
  );
}
