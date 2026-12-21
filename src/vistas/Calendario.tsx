import { useState } from 'react';
import { Etiqueta, Icono, Pantalla, Vacio } from '../ui.tsx';
import { agregarEvaluaciones, claveTarea, quitarEvaluacion, useClassroom, useDatos } from '../estado.ts';
import { evaluaciones, pendientes } from '../lib/agenda.ts';
import { aISO, deISO, diasEntre, esFechaISO, fechaCorta, hoyISO, lunesDe, MESES, relativo, sumarDias } from '../lib/fechas.ts';
import { faltan, tareasNoEval } from '../lib/avisos.ts';
import { generarIcs } from '../lib/ics.ts';
import '../estilos-extras.css';
import { colorDe, META, nombreDe } from '../lib/asignaturas.ts';
import { importarTexto, type EvalImportada } from '../lib/importar.ts';
import { asignatura } from '../contenido/index.ts';
import { planEstudio } from '../lib/plan.ts';
import type { Evaluacion } from '../tipos.ts';

export function Calendario() {
  const d = useDatos();
  const cl = useClassroom();
  const hoy = hoyISO();
  const [ref, setRef] = useState(() => hoy.slice(0, 7)); // YYYY-MM
  const [sel, setSel] = useState<string | null>(null);
  const [panel, setPanel] = useState<'' | 'agregar' | 'importar'>('');
  const [vista, setVista] = useState<'mes' | 'semana' | 'lista'>('mes');
  const [semana, setSemana] = useState(() => lunesDe(hoy));

  const evs = evaluaciones(d, cl);
  // Entregas de Classroom sin las que ya cuentan como evaluación (evita mostrarlas dos veces).
  const tareas = tareasNoEval(
    pendientes(cl, '0000-00-00').flatMap((t) => (t.fecha ? [{ ...t, fecha: t.fecha }] : [])),
    evs,
  );
  const [anio, mes] = ref.split('-').map(Number);
  const primero = `${ref}-01`;
  const inicio = lunesDe(primero);
  const celdas = Array.from({ length: 42 }, (_, i) => sumarDias(inicio, i));
  const cambiarMes = (n: number) => setRef(aISO(new Date(anio, mes - 1 + n, 1, 12)).slice(0, 7));

  const futuras = evs.filter((e) => e.fecha >= hoy);
  const delDia = sel ? evs.filter((e) => e.fecha === sel) : [];
  const tareasDia = sel ? tareas.filter((t) => t.fecha === sel) : [];

  return (
    <Pantalla
      titulo="Calendario"
      acciones={
        <div className="fila">
          <button className="btn chico secundario" onClick={() => setPanel(panel === 'importar' ? '' : 'importar')}>Importar</button>
          <button className="btn chico" onClick={() => setPanel(panel === 'agregar' ? '' : 'agregar')}>
            <Icono n="mas2" tam={16} /> Agregar
          </button>
        </div>
      }
    >
      {panel === 'agregar' && <FormAgregar onListo={() => setPanel('')} />}
      {panel === 'importar' && <FormImportar anio={anio} onListo={() => setPanel('')} />}

      <div className="vistas" role="group" aria-label="Vista del calendario">
        {(['mes', 'semana', 'lista'] as const).map((v) => (
          <button key={v} className={`btn ${vista === v ? '' : 'secundario'}`} aria-pressed={vista === v} onClick={() => setVista(v)}>
            {v === 'mes' ? 'Mes' : v === 'semana' ? 'Semana' : 'Lista'}
          </button>
        ))}
      </div>

      {vista === 'semana' && (
        <section className="tarjeta">
          <div className="mes-cab">
            <button className="btn-icono" onClick={() => setSemana(sumarDias(semana, -7))} aria-label="Semana anterior"><Icono n="atras" /></button>
            <h2>{fechaCorta(semana)} – {fechaCorta(sumarDias(semana, 6))}</h2>
            <button className="btn-icono girar" onClick={() => setSemana(sumarDias(semana, 7))} aria-label="Semana siguiente"><Icono n="atras" /></button>
          </div>
          {Array.from({ length: 7 }, (_, i) => sumarDias(semana, i)).map((f) => {
            const e = evs.filter((x) => x.fecha === f);
            const t = tareas.filter((x) => x.fecha === f);
            return (
              <div key={f} className={`semana-dia ${f === hoy ? 'es-hoy' : ''}`}>
                <h3>{fechaCorta(f)}{f === hoy && ' · hoy'}</h3>
                {e.length === 0 && t.length === 0 && <p className="mini">Nada.</p>}
                {e.map((x) => <FilaEval key={x.id} e={x} hoy={hoy} />)}
                {t.map((x) => (
                  <p key={x.titulo + x.clase.id} className="nota-texto">Entrega: <strong>{x.titulo}</strong> ({nombreDe(x.asig)})</p>
                ))}
              </div>
            );
          })}
        </section>
      )}

      {vista === 'mes' && (
      <section className="tarjeta">
        <div className="mes-cab">
          <button className="btn-icono" onClick={() => cambiarMes(-1)} aria-label="Mes anterior"><Icono n="atras" /></button>
          <h2>{MESES[mes - 1]} {anio}</h2>
          <button className="btn-icono girar" onClick={() => cambiarMes(1)} aria-label="Mes siguiente"><Icono n="atras" /></button>
        </div>
        <div className="mes">
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x, i) => (
            <span key={i} className="dia-nombre">{x}</span>
          ))}
          {celdas.map((f) => {
            const e = evs.filter((x) => x.fecha === f);
            const hayTarea = tareas.some((t) => t.fecha === f);
            return (
              <button
                key={f}
                className={`dia ${f.slice(0, 7) !== ref ? 'fuera' : ''} ${f === hoy ? 'hoy' : ''} ${f === sel ? 'sel' : ''}`}
                onClick={() => setSel(f === sel ? null : f)}
                aria-label={`${fechaCorta(f)}${e.length ? `, ${e.length} evaluación` : ''}`}
              >
                <span>{deISO(f).getDate()}</span>
                <span className="puntos">
                  {e.slice(0, 3).map((x) => (
                    <i key={x.id} style={{ background: colorDe(x.asig) }} />
                  ))}
                  {hayTarea && e.length === 0 && <i className="tarea" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>
      )}

      {vista === 'mes' && sel && (
        <section className="tarjeta">
          <h2>{fechaCorta(sel)}</h2>
          {delDia.length === 0 && tareasDia.length === 0 && <p className="nota-texto">Nada ese día.</p>}
          {delDia.map((e) => <FilaEval key={e.id} e={e} hoy={hoy} />)}
          {tareasDia.map((t) => (
            <p key={t.titulo + t.clase.id} className="nota-texto">
              Entrega: <strong>{t.titulo}</strong> ({nombreDe(t.asig)})
            </p>
          ))}
        </section>
      )}

      {vista === 'lista' && (
        <section className="tarjeta">
          <h2>Entregas de Classroom</h2>
          {tareas.filter((t) => t.fecha >= hoy).length === 0 ? (
            <p className="nota-texto">No hay entregas pendientes.</p>
          ) : (
            <ul className="lista">
              {tareas.filter((t) => t.fecha >= hoy).map((t) => (
                <li key={t.titulo + t.clase.id + t.fecha} className={d.hechas.includes(claveTarea(t.clase.id, t.titulo, t.fecha)) ? 'hecha' : ''}>
                  <div>
                    <strong>{t.titulo}</strong>
                    <span className="mini">{nombreDe(t.asig)} · {fechaCorta(t.fecha)} · {relativo(t.fecha, hoy)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="tarjeta">
        <h2>Próximas evaluaciones</h2>
        {futuras.length === 0 ? (
          <Vacio>
            Aún no hay evaluaciones. Cuando suban el calendario, toca <strong>Importar</strong> y pega el texto, o <strong>Agregar</strong> una por una.
          </Vacio>
        ) : (
          futuras.map((e) => <FilaEval key={e.id} e={e} hoy={hoy} plan />)
        )}
      </section>

      <Exportar
        evs={futuras}
        tareas={tareas.filter((t) => t.fecha >= hoy && !d.hechas.includes(claveTarea(t.clase.id, t.titulo, t.fecha)))}
      />
    </Pantalla>
  );
}

function Exportar({ evs, tareas }: { evs: Evaluacion[]; tareas: { titulo: string; fecha: string; asig: string }[] }) {
  const [conTareas, setConTareas] = useState(false);
  const [alarma, setAlarma] = useState(true);
  const descargar = () => {
    const ics = generarIcs(evs, { alarma, tareas: conTareas ? tareas : [] });
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'evaluaciones-8basico.ics';
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section className="tarjeta">
      <h2>Llevar a tu calendario</h2>
      <p className="nota-texto">Descarga un archivo .ics con las evaluaciones desde hoy y ábrelo con Google Calendar, Apple Calendar u Outlook.</p>
      <label className="opcion-exportar">
        <input type="checkbox" checked={alarma} onChange={(e) => setAlarma(e.target.checked)} /> Recordatorio 1 día antes
      </label>
      <label className="opcion-exportar">
        <input type="checkbox" checked={conTareas} onChange={(e) => setConTareas(e.target.checked)} /> Incluir entregas de tareas de Classroom ({tareas.length})
      </label>
      <button className="btn secundario" onClick={descargar} disabled={evs.length === 0 && !(conTareas && tareas.length > 0)}>
        Descargar .ics
      </button>
    </section>
  );
}

function FilaEval({ e, hoy, plan }: { e: Evaluacion; hoy: string; plan?: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const falta = faltan(e.fecha, hoy);
  const a = asignatura(e.asig);
  const dias = plan && a ? planEstudio(e.fecha, hoy, a.unidades.length) : [];
  return (
    <div className="eval">
      <div className="fila entre">
        <div>
          <strong>{e.titulo}</strong>
          <div className="fila">
            <Etiqueta asig={e.asig} />
            <span className="mini">{fechaCorta(e.fecha)}</span>
            {falta ? (
              <span className={`faltan ${diasEntre(hoy, e.fecha) <= 2 ? 'pronto' : ''}`}>{falta}</span>
            ) : (
              <span className="mini">{relativo(e.fecha, hoy)}</span>
            )}
          </div>
          {e.contenidos && <p className="nota-texto">{e.contenidos}</p>}
        </div>
        <div className="fila">
          {dias.length > 0 && (
            <button className="btn chico secundario" onClick={() => setAbierto(!abierto)} aria-expanded={abierto}>Plan</button>
          )}
          {e.origen === 'manual' && (
            <button className="btn-icono" onClick={() => quitarEvaluacion(e.id)} aria-label={`Quitar ${e.titulo}`}>
              <Icono n="x" tam={18} />
            </button>
          )}
        </div>
      </div>
      {abierto && a && (
        <ol className="plan">
          {dias.map((p) => (
            <li key={p.fecha}>
              <span className="mini">{fechaCorta(p.fecha)}</span>
              {p.tipo === 'simulacro' ? (
                <a href={`#/quiz/simulacro/${a.id}`}>Simulacro de {a.nombre}</a>
              ) : (
                <a href={`#/estudiar/${a.id}/${a.unidades[p.unidades[0]].id}`}>
                  Repasar {p.unidades.map((i) => a.unidades[i].titulo).join(' y ')}
                </a>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function FormAgregar({ onListo }: { onListo: () => void }) {
  const [fecha, setFecha] = useState(hoyISO());
  const [asig, setAsig] = useState('mat');
  const [titulo, setTitulo] = useState('');
  const [contenidos, setContenidos] = useState('');
  const valido = esFechaISO(fecha) && titulo.trim().length > 0;
  return (
    <form
      className="tarjeta formulario"
      onSubmit={(ev) => {
        ev.preventDefault();
        if (!valido) return;
        agregarEvaluaciones([{ fecha, asig, titulo: titulo.trim(), contenidos: contenidos.trim() || undefined }]);
        onListo();
      }}
    >
      <h2>Nueva evaluación</h2>
      <label>Fecha<input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} required /></label>
      <label>Asignatura
        <select value={asig} onChange={(e) => setAsig(e.target.value)}>
          {Object.entries(META).filter(([k]) => k !== 'otra').map(([k, v]) => <option key={k} value={k}>{v.nombre}</option>)}
          <option value="otra">Otra</option>
        </select>
      </label>
      <label>Título<input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Prueba unidad 1" required /></label>
      <label>Contenidos (opcional)<textarea value={contenidos} onChange={(e) => setContenidos(e.target.value)} rows={2} /></label>
      <button className="btn" disabled={!valido}>Guardar</button>
    </form>
  );
}

function FormImportar({ anio, onListo }: { anio: number; onListo: () => void }) {
  const [texto, setTexto] = useState('');
  const [anioDef, setAnioDef] = useState(anio);
  const { evals, errores }: { evals: EvalImportada[]; errores: string[] } = importarTexto(texto, anioDef);
  return (
    <section className="tarjeta formulario">
      <h2>Importar calendario de evaluaciones</h2>
      <p className="nota-texto">Pega una evaluación por línea. Ejemplos: <code>12/03 Matemática: Prueba unidad 1</code> · <code>20 de marzo Historia - Prueba Renacimiento</code> · <code>2027-03-15;Lenguaje;Control</code></p>
      <label>Año si la fecha no lo trae<input type="number" value={anioDef} onChange={(e) => setAnioDef(+e.target.value)} /></label>
      <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={6} placeholder="Pega aquí el calendario" aria-label="Texto del calendario" />
      {texto.trim() && (
        <p className="nota-texto" role="status">
          {evals.length} {evals.length === 1 ? "evaluación detectada" : "evaluaciones detectadas"}{errores.length > 0 && ` · ${errores.length} sin fecha válida`}
        </p>
      )}
      {evals.slice(0, 6).map((e, i) => (
        <p key={i} className="mini">{fechaCorta(e.fecha)} · {nombreDe(e.asig)} · {e.titulo}</p>
      ))}
      {errores.length > 0 && <p className="error">Sin fecha: {errores.slice(0, 3).join(' | ')}</p>}
      <button
        className="btn"
        disabled={evals.length === 0}
        onClick={() => {
          agregarEvaluaciones(evals);
          onListo();
        }}
      >
        Agregar {evals.length || ''}
      </button>
    </section>
  );
}
