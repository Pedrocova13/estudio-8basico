import { useEffect, useMemo, useRef, useState } from 'react';
import { Icono, Pantalla, Vacio } from '../ui.tsx';
import { alternarFavorita, guardarSimulacro, registrarDesafio, registrarRespuesta, reportarPregunta, useDatos } from '../estado.ts';
import { asignatura, TODAS_PREGUNTAS, unidad as buscarUnidad } from '../contenido/index.ts';
import { mezclar, nota } from '../lib/nota.ts';
import { analizar, bancoVigente, desafioDelDia, preguntasPorRepasar } from '../lib/banco.ts';
import { hoyISO } from '../lib/fechas.ts';
import { NOMBRE_HABILIDAD, NOMBRE_NIVEL } from '../lib/clasificar.ts';
import { buscarPrueba, calcularResultado, clonarPrueba, guardarResultado, hidratar, setPruebaActual, type Prueba } from '../lib/generador.ts';
import type { Pregunta } from '../tipos.ts';
import '../estilos-generador.css';

interface Item {
  p: Pregunta;
  /** Orden en que se muestran las opciones (índices originales). */
  orden: number[];
  /** Ítem verdadero/falso: letras V/F en vez de A–D. */
  vf?: boolean;
}

interface Sesion {
  titulo: string;
  volver: string;
  items: Item[];
  prueba: Prueba | null;
  /** Corrige al final, con nota, y se puede volver atrás y marcar para revisar. */
  conNota: boolean;
  /** Minutos de límite (0 = sin límite). */
  minutos: number;
  /** Tres vidas: el juego termina al tercer error. */
  vidas: boolean;
  desafio: boolean;
}

const MAX_PRACTICA = 15;
/** Simulacro con formato de prueba: 20 preguntas (40 % fáciles, 40 % medias, 20 % difíciles) en 40 minutos. */
export const SIMULACRO = { preguntas: 20, minutos: 40 };
const VIDAS = 3;
const preparar = (ps: Pregunta[]): Item[] => ps.map((p) => ({ p, orden: mezclar(p.opciones.map((_, i) => i)) }));
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Simulacro: mezcla por nivel como en una prueba real. */
export function armarSimulacro(todas: Pregunta[], n = SIMULACRO.preguntas): Pregunta[] {
  const facil = Math.round(n * 0.4);
  const cuota = { 1: facil, 2: facil, 3: n - 2 * facil } as const;
  const res: Pregunta[] = [];
  for (const nv of [3, 2, 1] as const) {
    res.push(...mezclar(todas.filter((p) => p.nivel === nv)).slice(0, cuota[nv]));
  }
  for (const p of mezclar(todas)) {
    if (res.length >= n) break;
    if (!res.includes(p)) res.push(p);
  }
  return mezclar(res).slice(0, n);
}

/** Los ítems de una prueba ya vienen con las opciones barajadas: se muestran en el orden dado. */
function itemsDePrueba(pr: Prueba): Item[] {
  return hidratar(pr).map((it) => ({
    p: {
      id: it.pid,
      asig: it.asig,
      unidad: it.unidad,
      enunciado: it.tipo === 'vf' ? `Verdadero o falso: ${it.texto}` : it.texto,
      opciones: it.opciones,
      correcta: it.correcta,
      explicacion: it.explicacion,
      nivel: 2,
      habilidad: 'R',
    },
    orden: it.opciones.map((_, k) => k),
    vf: it.tipo === 'vf',
  }));
}

const BASE: Omit<Sesion, 'titulo' | 'volver' | 'items'> = { prueba: null, conNota: false, minutos: 0, vidas: false, desafio: false };

export function Quiz({ modo, ref_ }: { modo?: string; ref_?: string }) {
  const d = useDatos();
  const hoy = hoyISO();

  // Se arma una sola vez por visita (la ruta cambia la `key` del componente).
  const [sesion] = useState<Sesion>(() => {
    const banco = bancoVigente(TODAS_PREGUNTAS, d);
    const deAsig = (id: string) => banco.filter((p) => p.asig === id);
    if (modo === 'unidad') {
      const u = buscarUnidad(ref_ ?? '');
      const ps = banco.filter((p) => p.unidad === u?.id);
      return { ...BASE, titulo: u?.titulo ?? 'Preguntas', volver: u ? `#/estudiar/${u.asig}/${u.id}` : '#/estudiar', items: preparar(mezclar(ps)) };
    }
    if (modo === 'vidas') {
      const u = buscarUnidad(ref_ ?? '');
      const a = asignatura(ref_ ?? '');
      const ps = u ? banco.filter((p) => p.unidad === u.id) : a ? deAsig(a.id) : banco;
      return { ...BASE, vidas: true, titulo: `3 vidas${u ? `: ${u.titulo}` : a ? `: ${a.nombre}` : ''}`, volver: u ? `#/estudiar/${u.asig}/${u.id}` : a ? `#/estudiar/${a.id}` : '#/estudiar', items: preparar(mezclar(ps).slice(0, 40)) };
    }
    if (modo === 'simulacro') {
      const a = asignatura(ref_ ?? '');
      const ps = armarSimulacro(a ? deAsig(a.id) : banco);
      return { ...BASE, conNota: true, minutos: SIMULACRO.minutos, titulo: `Simulacro de ${a?.nombre ?? ''}`, volver: a ? `#/estudiar/${a.id}` : '#/estudiar', items: preparar(ps) };
    }
    if (modo === 'prueba') {
      const pr = buscarPrueba(ref_ ?? '');
      return { ...BASE, prueba: pr, conNota: pr?.config.modo === 'examen', minutos: pr?.config.minutos ?? 0, titulo: pr?.titulo ?? 'Prueba', volver: '#/generador', items: pr ? itemsDePrueba(pr) : [] };
    }
    if (modo === 'repaso') {
      return { ...BASE, titulo: 'Repaso del día', volver: '#/hoy', items: preparar(mezclar(preguntasPorRepasar(banco, d.srsPreg, hoy)).slice(0, MAX_PRACTICA)) };
    }
    if (modo === 'favoritas') {
      return { ...BASE, titulo: 'Mis favoritas', volver: '#/progreso', items: preparar(mezclar(banco.filter((p) => d.favoritas.includes(p.id)))) };
    }
    if (modo === 'propias') {
      return { ...BASE, titulo: 'Mis preguntas', volver: '#/mas', items: preparar(mezclar(banco.filter((p) => p.unidad === 'propias'))) };
    }
    if (modo === 'desafio') {
      return { ...BASE, desafio: true, titulo: 'Desafío del día', volver: '#/hoy', items: preparar(desafioDelDia(banco, hoy)) };
    }
    const malas = banco.filter((p) => (d.respuestas[p.id]?.mal ?? 0) > (d.respuestas[p.id]?.ok ?? 0));
    return { ...BASE, titulo: 'Mis errores', volver: '#/progreso', items: preparar(mezclar(malas).slice(0, MAX_PRACTICA)) };
  });
  const { titulo, volver, items, prueba, conNota, minutos, vidas: modoVidas, desafio } = sesion;
  const limite = minutos * 60;

  const [i, setI] = useState(0);
  const [sel, setSel] = useState<(number | null)[]>(() => items.map(() => null));
  const [marcadas, setMarcadas] = useState<boolean[]>(() => items.map(() => false));
  const [vidas, setVidas] = useState(VIDAS);
  const [terminado, setTerminado] = useState<null | 'fin' | 'tiempo' | 'vidas'>(null);
  const [seg, setSeg] = useState(0);
  const [reportando, setReportando] = useState(false);
  const inicio = useRef(Date.now());
  const toque = useRef<number | null>(null);
  const guardado = useRef(false);

  const aciertos = useMemo(() => items.map((it, k) => sel[k] === it.p.correcta), [items, sel]);

  /** Guarda todo una sola vez al terminar. En práctica ya se registró pregunta a pregunta. */
  const terminar = (como: 'fin' | 'tiempo' | 'vidas') => {
    if (guardado.current) return;
    guardado.current = true;
    const segs = Math.min(limite || Infinity, Math.round((Date.now() - inicio.current) / 1000));
    if (conNota) items.forEach((it, k) => sel[k] !== null && registrarRespuesta(it.p.id, aciertos[k], !!it.vf));
    const buenas = aciertos.filter(Boolean).length;
    if (prueba) {
      const r = calcularResultado(aciertos, segs, new Date().toISOString());
      guardarResultado(prueba.id, r);
      if (conNota) {
        const asigs = new Set(items.map((x) => x.p.asig));
        guardarSimulacro(asigs.size === 1 ? [...asigs][0] : 'otra', items.length, r.aciertos, segs);
      }
    } else if (modo === 'simulacro') {
      guardarSimulacro(ref_ && asignatura(ref_) ? ref_ : 'otra', items.length, buenas, segs);
    }
    if (desafio) registrarDesafio(hoy, buenas >= Math.ceil(items.length * 0.67));
    setTerminado(como);
  };

  useEffect(() => {
    if (!(conNota || limite > 0) || terminado) return;
    const t = setInterval(() => setSeg(Math.round((Date.now() - inicio.current) / 1000)), 1000);
    return () => clearInterval(t);
  }, [conNota, limite, terminado]);

  useEffect(() => {
    if (limite > 0 && !terminado && seg >= limite) terminar('tiempo');
  }, [seg]);

  const actual = items[i];
  const respondida = !!actual && sel[i] !== null;
  const corrige = !conNota; // en práctica se corrige al tocar

  const elegir = (idx: number) => {
    if (!actual || terminado) return;
    if (corrige && respondida) return;
    setSel((s) => s.map((v, k) => (k === i ? idx : v)));
    if (corrige) {
      const ok = idx === actual.p.correcta;
      registrarRespuesta(actual.p.id, ok, !!actual.vf);
      if (modoVidas && !ok) setVidas((v) => v - 1);
    }
  };

  const siguiente = () => {
    if (!actual || terminado) return;
    if (corrige && !respondida) return;
    if (modoVidas && vidas <= 0) return terminar('vidas');
    if (i + 1 >= items.length) return terminar('fin');
    setI(i + 1);
    setReportando(false);
  };
  const anterior = () => {
    if (conNota && i > 0) setI(i - 1);
  };

  // Atajos: A–D / 1–4 eligen (V/F en ítems de verdadero o falso), Enter o → siguiente, ← anterior, M marca.
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest('input, textarea, select')) return;
      if (e.ctrlKey || e.metaKey || e.altKey || !actual || terminado) return;
      const k = e.key.toLowerCase();
      const letras = actual.vf ? 'vf' : 'abcd';
      const pos = letras.indexOf(k) >= 0 ? letras.indexOf(k) : '1234'.indexOf(k);
      if (pos >= 0 && pos < actual.orden.length) elegir(actual.orden[pos]);
      else if (k === 'enter' || k === 'arrowright') siguiente();
      else if (k === 'arrowleft') anterior();
      else if (k === 'm' && conNota) setMarcadas((m) => m.map((v, j) => (j === i ? !v : v)));
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  });

  if (items.length === 0) {
    const vacio: Record<string, string> = {
      errores: 'No tienes errores pendientes. Buen trabajo.',
      repaso: 'No tienes preguntas por repasar hoy.',
      favoritas: 'Aún no marcas favoritas: toca la estrella en una pregunta.',
      propias: 'Aún no creas preguntas propias (en Más).',
      prueba: 'No encontré esa prueba. Genera una nueva.',
    };
    return (
      <Pantalla titulo={titulo} atras={volver}>
        <Vacio>{vacio[modo ?? 'errores'] ?? 'Esta sección todavía no tiene preguntas.'}</Vacio>
      </Pantalla>
    );
  }

  if (terminado) {
    const buenas = aciertos.filter(Boolean).length;
    const vistas = modoVidas ? items.slice(0, i + 1) : items;
    const total = modoVidas ? vistas.length : items.length;
    const p = buenas / items.length;
    const idx = items.map((_, k) => k);
    const fallos = idx.filter((k) => sel[k] !== null && !aciertos[k]);
    const sinResp = idx.filter((k) => sel[k] === null && !modoVidas);
    const pq = items.map((x) => x.p);
    const porUnidad = analizar(pq, aciertos, (q) => buscarUnidad(q.unidad)?.titulo ?? 'Preguntas propias');
    const porHabilidad = analizar(pq, aciertos, (q) => NOMBRE_HABILIDAD[q.habilidad]);
    const porNivel = analizar(pq, aciertos, (q) => NOMBRE_NIVEL[q.nivel]);
    const otraVez = (soloFallos: boolean) => {
      const base = prueba && buscarPrueba(prueba.id);
      const n = base && clonarPrueba(base, { soloFallos });
      if (!n) return;
      setPruebaActual(n);
      location.hash = `#/quiz/prueba/${n.id}`;
    };
    return (
      <Pantalla titulo="Resultado" atras={volver}>
        <section className="tarjeta destacada centro">
          <p className="mini">{titulo}</p>
          <p className="gigante">{buenas}/{total}</p>
          {conNota && (
            <p>
              Nota estimada <strong>{nota(p).toFixed(1).replace('.', ',')}</strong> (60 % de exigencia) · {mmss(terminado === 'tiempo' ? limite : seg)}
            </p>
          )}
          {terminado === 'tiempo' && <p className="nota-texto">Se acabó el tiempo: lo que no alcanzaste a responder cuenta como incorrecto.</p>}
          {terminado === 'vidas' && <p className="nota-texto">Se acabaron las vidas. Repasa lo que falló y vuelve a intentar.</p>}
          {desafio && <p className="nota-texto">{buenas >= Math.ceil(items.length * 0.67) ? 'Desafío del día superado.' : 'No superaste el desafío hoy; mañana hay otro.'}</p>}
          <p className="nota-texto">{p === 1 ? 'Perfecto.' : p >= 0.6 ? 'Vas bien. Repasa lo que falló.' : 'Falta repaso. Revisa el resumen y vuelve a intentar.'}</p>
          <div className="fila centrar">
            <a className="btn" href={volver}>Listo</a>
            {prueba ? (
              <>
                <button className="btn secundario" onClick={() => otraVez(false)}>Repetir esta prueba</button>
                {buenas < items.length && <button className="btn secundario" onClick={() => otraVez(true)}>Reintentar lo que fallé</button>}
              </>
            ) : (
              <button className="btn secundario" onClick={() => location.reload()}>Repetir</button>
            )}
          </div>
        </section>
        {conNota && porUnidad.length > 0 && (
          <section className="tarjeta">
            <h2>Cómo te fue por tema</h2>
            {porUnidad.map((f) => (
              <div key={f.clave} className="analisis">
                <span>{f.clave}</span>
                <span className="mini">{f.buenas}/{f.total}</span>
                <div className="barra" aria-hidden="true"><span style={{ width: `${(f.buenas / f.total) * 100}%`, background: f.buenas / f.total < 0.6 ? 'var(--mal)' : 'var(--ok)' }} /></div>
              </div>
            ))}
            <p className="mini">Por habilidad: {porHabilidad.map((f) => `${f.clave} ${f.buenas}/${f.total}`).join(' · ')}</p>
            <p className="mini">Por dificultad: {porNivel.map((f) => `${f.clave} ${f.buenas}/${f.total}`).join(' · ')}</p>
          </section>
        )}
        {(fallos.length > 0 || sinResp.length > 0) && (
          <section className="tarjeta">
            <h2>Para repasar</h2>
            {[...fallos, ...sinResp].map((k, n) => {
              const q = items[k].p;
              return (
                <div key={`${q.id}-${n}`} className="repaso">
                  <strong>{q.enunciado}</strong>
                  {sel[k] === null ? <p className="mini">Sin responder</p> : <p className="mal">Tu respuesta: {q.opciones[sel[k] as number]}</p>}
                  <p className="ok">Correcta: {q.opciones[q.correcta]}</p>
                  <p className="nota-texto">{q.explicacion}</p>
                </div>
              );
            })}
          </section>
        )}
      </Pantalla>
    );
  }

  const { p, orden, vf } = actual;
  const mostrarCorreccion = corrige && respondida;
  const ultima = i + 1 === items.length;
  const reloj = limite > 0 ? Math.max(0, limite - seg) : seg;
  const esFavorita = d.favoritas.includes(p.id);
  const sinContestar = sel.filter((v) => v === null).length;

  return (
    <Pantalla
      titulo={titulo}
      atras={volver}
      acciones={
        <>
          {modoVidas && (
            <span className="vidas" role="img" aria-label={`${vidas} vidas`}>
              {Array.from({ length: VIDAS }, (_, k) => <span key={k} className={k < vidas ? 'viva' : ''}>♥</span>)}
            </span>
          )}
          {(conNota || limite > 0) && (
            <span className={`mini reloj${limite > 0 && reloj <= 60 ? ' urgente' : ''}`} role="timer" aria-label={limite > 0 ? 'Tiempo restante' : 'Tiempo transcurrido'}>
              {mmss(reloj)}
            </span>
          )}
        </>
      }
    >
      <div className="progreso-sesion" aria-hidden="true">
        <span style={{ width: `${(i / items.length) * 100}%` }} />
      </div>
      <div className="fila entre">
        <p className="mini">Pregunta {i + 1} de {items.length}{conNota && marcadas[i] ? ' · marcada' : ''}</p>
        <span className={`chip n${p.nivel}`}>{NOMBRE_NIVEL[p.nivel]}</span>
      </div>
      <div
        className="zona-pregunta"
        onTouchStart={(e) => { toque.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (toque.current === null) return;
          const dx = e.changedTouches[0].clientX - toque.current;
          toque.current = null;
          if (dx < -70) siguiente();
          else if (dx > 70) anterior();
        }}
      >
        <h2 className="enunciado">{p.enunciado}</h2>
        <div className="opciones" role="group" aria-label={vf ? 'Verdadero o falso' : 'Alternativas'}>
          {orden.map((idx, pos) => {
            const clases = ['opcion'];
            if (sel[i] === idx) clases.push('elegida');
            if (mostrarCorreccion && idx === p.correcta) clases.push('correcta');
            if (mostrarCorreccion && sel[i] === idx && idx !== p.correcta) clases.push('incorrecta');
            return (
              <button key={idx} aria-pressed={sel[i] === idx} className={clases.join(' ')} disabled={mostrarCorreccion} onClick={() => elegir(idx)}>
                <span className="letra">{(vf ? 'VF' : 'ABCD')[pos]}</span>
                {p.opciones[idx]}
                {mostrarCorreccion && idx === p.correcta && <Icono n="ok" tam={18} />}
                {mostrarCorreccion && sel[i] === idx && idx !== p.correcta && <Icono n="x" tam={18} />}
              </button>
            );
          })}
        </div>
      </div>
      {mostrarCorreccion && (
        <p className={`explicacion ${sel[i] === p.correcta ? 'ok' : 'mal'}`} role="status">
          <strong>{sel[i] === p.correcta ? 'Correcto. ' : 'No era esa. '}</strong>
          {p.explicacion}
        </p>
      )}
      {corrige && p.unidad !== 'propias' && !prueba && (
        <div className="fila no-imprimir">
          <button className={`btn-texto${esFavorita ? ' activa' : ''}`} aria-pressed={esFavorita} onClick={() => alternarFavorita(p.id)}>{esFavorita ? '★ Favorita' : '☆ Guardar como favorita'}</button>
          {!reportando ? (
            <button className="btn-texto" onClick={() => setReportando(true)}>⚑ Reportar error</button>
          ) : (
            <span className="fila">
              {['Respuesta incorrecta', 'Enunciado confuso', 'Está repetida'].map((m) => (
                <button key={m} className="btn secundario chico" onClick={() => { reportarPregunta(p.id, m); setReportando(false); }}>{m}</button>
              ))}
            </span>
          )}
        </div>
      )}
      {conNota && (
        <>
          <div className="navegador" role="group" aria-label="Ir a una pregunta">
            {items.map((_, k) => (
              <button
                key={k}
                className={`${k === i ? 'actual ' : ''}${sel[k] !== null ? 'hecha ' : ''}${marcadas[k] ? 'marcada' : ''}`}
                aria-label={`Pregunta ${k + 1}${sel[k] !== null ? ', respondida' : ''}${marcadas[k] ? ', marcada para revisar' : ''}`}
                aria-current={k === i ? 'step' : undefined}
                onClick={() => setI(k)}
              >
                {k + 1}
              </button>
            ))}
          </div>
          <div className="fila">
            <button className="btn secundario" onClick={anterior} disabled={i === 0}>Anterior</button>
            <button className="btn secundario" aria-pressed={marcadas[i]} onClick={() => setMarcadas((m) => m.map((v, j) => (j === i ? !v : v)))}>{marcadas[i] ? 'Quitar marca' : 'Marcar para revisar'}</button>
          </div>
        </>
      )}
      {conNota && ultima ? (
        <button className="btn ancho" onClick={() => terminar('fin')}>
          Entregar{sinContestar > 0 ? ` (${sinContestar} sin responder)` : ''}
        </button>
      ) : (
        <button className="btn ancho" onClick={siguiente} disabled={corrige && !respondida}>
          {ultima ? 'Terminar' : 'Siguiente'}
        </button>
      )}
      {conNota && !ultima && (
        <button className="btn ancho secundario" onClick={() => terminar('fin')}>
          Entregar ahora{sinContestar > 0 ? ` (${sinContestar} sin responder)` : ''}
        </button>
      )}
    </Pantalla>
  );
}
