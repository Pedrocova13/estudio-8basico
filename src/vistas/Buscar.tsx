import { useMemo, useState } from 'react';
import { Etiqueta, Pantalla } from '../ui.tsx';
import { useClassroom, useDatos } from '../estado.ts';
import { ASIGNATURAS } from '../contenido/index.ts';
import { asigDeClase, evaluaciones } from '../lib/agenda.ts';
import { buscar, palabrasDe, partirResaltado, type ElementoClassroom, type TipoResultado } from '../lib/buscar.ts';
import '../estilos-extras.css';

const ROTULO: Record<TipoResultado, string> = {
  titulo: 'Unidad', resumen: 'Resumen', tarjeta: 'Tarjeta', pregunta: 'Pregunta', evaluacion: 'Evaluación', tarea: 'Tarea', material: 'Material',
};

function Resaltado({ texto, palabras }: { texto: string; palabras: string[] }) {
  return (
    <>
      {partirResaltado(texto, palabras).map((p, i) => (p.m ? <mark key={i}>{p.t}</mark> : p.t))}
    </>
  );
}

export function Buscar() {
  const d = useDatos();
  const cl = useClassroom();
  const [q, setQ] = useState('');

  const evs = useMemo(() => evaluaciones(d, cl), [d, cl]);
  const delClassroom = useMemo<ElementoClassroom[]>(
    () => (cl?.clases ?? []).flatMap((c) => c.items.map((i) => ({ tipo: i.tipo, titulo: i.titulo, tema: i.tema, fecha: i.fecha, asig: asigDeClase(c) }))),
    [cl],
  );
  const palabras = palabrasDe(q);
  const grupos = useMemo(() => buscar(q, ASIGNATURAS, evs, delClassroom), [q, evs, delClassroom]);
  const total = grupos.reduce((n, g) => n + g.total, 0);

  return (
    <Pantalla titulo="Buscar" atras="#/estudiar">
      <div className="buscador" role="search">
        <label htmlFor="caja-buscar" className="solo-lectores">Buscar en resúmenes, tarjetas, preguntas y Classroom</label>
        <input
          id="caja-buscar"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ej: potencias, Renacimiento, prueba"
          autoComplete="off"
          autoFocus={window.matchMedia('(pointer: fine)').matches}
        />
      </div>

      {palabras.length === 0 ? (
        <p className="nota-texto">Busca en resúmenes, tarjetas, preguntas, evaluaciones y tareas de Classroom. Da igual si escribes con o sin tildes.</p>
      ) : (
        <p className="nota-texto" role="status">
          {total === 0 ? `Sin resultados para «${q.trim()}».` : `${total} ${total === 1 ? 'resultado' : 'resultados'} en ${grupos.length} ${grupos.length === 1 ? 'lugar' : 'lugares'}.`}
        </p>
      )}

      {grupos.map((g) => (
        <section key={g.clave} className="tarjeta resultado-grupo">
          <div className="fila entre">
            <div>
              <h2>{g.titulo}</h2>
              {g.clave !== 'calendario' && <Etiqueta asig={g.asig} />}
            </div>
            <a className="btn secundario" href={g.enlace}>{g.clave === 'calendario' ? 'Ver calendario' : 'Abrir unidad'}</a>
          </div>
          <ul className="lista resultados">
            {g.items.map((r, i) => (
              <li key={i}>
                <div>
                  <span className="tipo-resultado">{ROTULO[r.tipo]}</span>
                  <p><Resaltado texto={r.texto} palabras={palabras} /></p>
                  {r.detalle && <p className="nota-texto"><Resaltado texto={r.detalle} palabras={palabras} /></p>}
                </div>
              </li>
            ))}
          </ul>
          {g.total > g.items.length && <p className="mini">y {g.total - g.items.length} más: ábrela para verlas.</p>}
        </section>
      ))}
    </Pantalla>
  );
}
