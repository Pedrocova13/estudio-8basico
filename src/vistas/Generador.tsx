import { useState, useSyncExternalStore } from 'react';
import { Pantalla } from '../ui.tsx';
import { useDatos } from '../estado.ts';
import { ASIGNATURAS } from '../contenido/index.ts';
import { colorDe } from '../lib/asignaturas.ts';
import {
  borrarPrueba,
  clonarPrueba,
  generarPrueba,
  hidratar,
  leerHistorial,
  limitarCantidad,
  MAX_PREGUNTAS,
  MIN_PREGUNTAS,
  preguntasDe,
  setPruebaActual,
  suscribirHistorial,
  type ConfigPrueba,
  type ModoPrueba,
  type Prioridad,
  type Prueba,
  type TipoItem,
} from '../lib/generador.ts';
import '../estilos-generador.css';

const TODAS = ASIGNATURAS.flatMap((a) => a.unidades.map((u) => u.id));
const coma = (n: number) => n.toFixed(1).replace('.', ',');
const fechaCorta = (iso: string) => new Date(iso).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const PRIORIDADES: [Prioridad, string][] = [
  ['azar', 'Al azar'],
  ['errores', 'Mis errores primero'],
  ['menos-vistas', 'Las que menos he visto primero'],
];
const TIPOS: [TipoItem, string][] = [
  ['alternativas', 'Alternativas'],
  ['vf', 'Verdadero / falso'],
  ['mixta', 'Mixta'],
];
const MODOS: [ModoPrueba, string][] = [
  ['examen', 'Examen'],
  ['practica', 'Práctica'],
];

const ir = (p: Prueba) => {
  setPruebaActual(p);
  location.hash = `#/quiz/prueba/${p.id}`;
};

export function Generador() {
  const d = useDatos();
  const historial = useSyncExternalStore(suscribirHistorial, leerHistorial);

  const [sel, setSel] = useState<Set<string>>(() => new Set(TODAS));
  const [cantidad, setCantidad] = useState(15);
  const [prioridad, setPrioridad] = useState<Prioridad>('azar');
  const [modo, setModo] = useState<ModoPrueba>('examen');
  const [tipo, setTipo] = useState<TipoItem>('alternativas');
  const [crono, setCrono] = useState(false);
  const [minutos, setMinutos] = useState(20);
  const [imprimir, setImprimir] = useState<Prueba | null>(null);

  if (imprimir) return <Impresion prueba={imprimir} onVolver={() => setImprimir(null)} />;

  const unidades = [...sel];
  const disponibles = preguntasDe({ unidades, tipo }).length;
  const n = limitarCantidad(cantidad, disponibles);
  const tope = Math.min(MAX_PREGUNTAS, disponibles);
  const config: ConfigPrueba = { unidades, cantidad: n, prioridad, modo, tipo, minutos: crono ? Math.max(1, Math.round(minutos) || 1) : 0 };

  const alternar = (ids: string[], marcar: boolean) =>
    setSel((s) => {
      const r = new Set(s);
      ids.forEach((id) => (marcar ? r.add(id) : r.delete(id)));
      return r;
    });

  const crear = () => {
    const p = generarPrueba(config, { respuestas: d.respuestas });
    if (p) setPruebaActual(p);
    return p;
  };

  return (
    <Pantalla titulo="Generador de pruebas" atras="#/estudiar">
      <section className="tarjeta">
        <div className="fila entre">
          <h2>Contenido</h2>
          <div className="fila">
            <button className="btn chico secundario" onClick={() => alternar(TODAS, true)}>Todas</button>
            <button className="btn chico secundario" onClick={() => alternar(TODAS, false)}>Ninguna</button>
          </div>
        </div>
        {ASIGNATURAS.map((a) => {
          const ids = a.unidades.map((u) => u.id);
          const marcadas = ids.filter((id) => sel.has(id)).length;
          return (
            <div className="gen-grupo" role="group" aria-label={a.nombre} key={a.id}>
              <label className="gen-check asig" style={{ ['--c' as string]: colorDe(a.id) }}>
                <input
                  type="checkbox"
                  checked={marcadas === ids.length}
                  ref={(el) => {
                    if (el) el.indeterminate = marcadas > 0 && marcadas < ids.length;
                  }}
                  onChange={(e) => alternar(ids, e.target.checked)}
                />
                {a.nombre}
                <span className="mini">{marcadas}/{ids.length} unidades</span>
              </label>
              <div className="gen-unidades">
                {a.unidades.map((u) => (
                  <label className="gen-check" key={u.id}>
                    <input type="checkbox" checked={sel.has(u.id)} onChange={(e) => alternar([u.id], e.target.checked)} />
                    {u.titulo}
                  </label>
                ))}
              </div>
            </div>
          );
        })}
        <p className="nota-texto" role="status">{disponibles} preguntas disponibles con esta selección.</p>
      </section>

      <section className="tarjeta">
        <h2>Prueba</h2>
        <label className="gen-campo">
          <span>Cantidad de preguntas: <strong>{disponibles === 0 ? 0 : n}</strong></span>
          <input
            type="range"
            min={MIN_PREGUNTAS}
            max={Math.max(MIN_PREGUNTAS, tope)}
            value={Math.max(MIN_PREGUNTAS, n)}
            disabled={disponibles <= MIN_PREGUNTAS}
            onChange={(e) => setCantidad(Number(e.target.value))}
          />
        </label>
        <label className="gen-campo">
          Qué preguntas primero
          <select value={prioridad} onChange={(e) => setPrioridad(e.target.value as Prioridad)}>
            {PRIORIDADES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
        <label className="gen-campo">
          Tipo de ítem
          <select value={tipo} onChange={(e) => setTipo(e.target.value as TipoItem)}>
            {TIPOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
        <div className="gen-grupo" role="group" aria-label="Modo">
          <span className="mini">Modo</span>
          <div className="gen-segmento">
            {MODOS.map(([v, t]) => (
              <button key={v} aria-pressed={modo === v} onClick={() => setModo(v)}>{t}</button>
            ))}
          </div>
          <p className="nota-texto">
            {modo === 'examen' ? 'Sin corrección hasta el final y con nota de 1 a 7.' : 'Corrección y explicación después de cada pregunta.'}
          </p>
        </div>
        <label className="gen-check">
          <input type="checkbox" checked={crono} onChange={(e) => setCrono(e.target.checked)} />
          Cronómetro
        </label>
        {crono && (
          <label className="gen-campo">
            Minutos (al llegar a 0 se cierra y se corrige lo respondido)
            <input type="number" min={1} max={180} value={minutos} onChange={(e) => setMinutos(Number(e.target.value))} />
          </label>
        )}
        <div className="fila dos">
          <button
            className="btn"
            disabled={disponibles === 0}
            onClick={() => {
              const p = crear();
              if (p) ir(p);
            }}
          >
            Empezar prueba
          </button>
          <button className="btn secundario" disabled={disponibles === 0} onClick={() => setImprimir(crear())}>
            Generar para imprimir
          </button>
        </div>
        {disponibles === 0 && <p className="error" role="alert">Elige al menos una unidad.</p>}
      </section>

      <section className="tarjeta">
        <h2>Pruebas anteriores</h2>
        {historial.length === 0 && <p className="nota-texto">Aún no has generado ninguna prueba.</p>}
        <ul className="gen-historial">
          {historial.map((p) => {
            const r = p.resultado;
            const hayFallos = !!r && r.aciertos < r.total;
            return (
              <li key={p.id}>
                <div className="fila entre">
                  <div>
                    <strong>{p.titulo}</strong>
                    <span className="mini">
                      {fechaCorta(p.fecha)} · {p.items.length} preguntas · {p.config.modo === 'examen' ? 'examen' : 'práctica'} ·{' '}
                      {{ alternativas: 'alternativas', vf: 'verdadero/falso', mixta: 'mixta' }[p.config.tipo]}
                    </span>
                  </div>
                  {r ? (
                    p.config.modo === 'examen' ? (
                      <span className={`gen-nota ${r.nota >= 4 ? 'bien' : 'mal'}`} aria-label={`Nota ${coma(r.nota)}`}>{coma(r.nota)}</span>
                    ) : (
                      <span className="gen-nota">{r.aciertos}/{r.total}</span>
                    )
                  ) : (
                    <span className="mini">Sin rendir</span>
                  )}
                </div>
                <div className="fila">
                  {!r && <button className="btn chico" onClick={() => ir(p)}>Rendir</button>}
                  <button className="btn chico secundario" onClick={() => { const c = clonarPrueba(p); if (c) ir(c); }}>Repetir esta prueba</button>
                  {hayFallos && (
                    <button className="btn chico secundario" onClick={() => { const c = clonarPrueba(p, { soloFallos: true }); if (c) ir(c); }}>
                      Reintentar solo lo que fallé
                    </button>
                  )}
                  <button className="btn chico secundario" onClick={() => setImprimir(p)}>Imprimir / guardar PDF</button>
                  <button className="btn chico peligro" onClick={() => borrarPrueba(p.id)} aria-label={`Quitar ${p.titulo} del historial`}>Quitar</button>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="nota-texto">Se guardan las últimas 30 pruebas en este dispositivo.</p>
      </section>
    </Pantalla>
  );
}

/** Hoja imprimible: preguntas y, en página aparte, la pauta. */
function Impresion({ prueba, onVolver }: { prueba: Prueba; onVolver: () => void }) {
  const items = hidratar(prueba);
  const letra = (it: (typeof items)[number], k: number) => (it.tipo === 'vf' ? 'VF' : 'ABCD')[k];
  const fecha = new Date(prueba.fecha).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <Pantalla titulo="Imprimir prueba">
      <div className="fila no-imprimir">
        <button className="btn" onClick={() => window.print()}>Imprimir / guardar PDF</button>
        <button className="btn secundario" onClick={onVolver}>Volver</button>
      </div>
      <p className="nota-texto no-imprimir">En el cuadro de impresión elige "Guardar como PDF" para llevarla en archivo. La pauta sale en la última hoja.</p>
      <article className="impresion">
        <header className="imp-cabecera">
          <h2>{prueba.titulo}</h2>
          <div className="imp-datos">
            <span>Nombre: <span className="imp-linea" /></span>
            <span>Fecha: {fecha}</span>
            <span>Puntaje: <span className="imp-linea corta" /> / {items.length}</span>
          </div>
          <p>
            {prueba.config.tipo === 'alternativas'
              ? 'Marca la alternativa correcta.'
              : prueba.config.tipo === 'vf'
                ? 'Marca V si la afirmación es verdadera o F si es falsa.'
                : 'Marca la alternativa correcta o, en las afirmaciones, V (verdadero) o F (falso).'}
          </p>
        </header>
        <ol className="imp-preguntas">
          {items.map((it) => (
            <li key={it.id}>
              <p className="imp-enunciado">{it.tipo === 'vf' ? `Verdadero o falso: ${it.texto}` : it.texto}</p>
              <ul className={`imp-opciones${it.tipo === 'vf' ? ' vf' : ''}`}>
                {it.opciones.map((o, k) => (
                  <li key={k}>{it.tipo === 'vf' ? `( ) ${letra(it, k)}` : `${letra(it, k)}) ${o}`}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <section className="pauta">
          <h2>Pauta de respuestas</h2>
          <p className="mini">{prueba.titulo} · {fecha}</p>
          <ol className="imp-pauta">
            {items.map((it) => (
              <li key={it.id}>
                <strong>{letra(it, it.correcta)}</strong>
                {it.tipo === 'alt' && <> — {it.opciones[it.correcta]}</>}
                <span className="expl">{it.explicacion}</span>
              </li>
            ))}
          </ol>
        </section>
      </article>
    </Pantalla>
  );
}
