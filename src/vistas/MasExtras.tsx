import { useEffect, useRef, useState } from 'react';
import { Barra } from '../ui.tsx';
import {
  agregarEvaluaciones, agregarNota, agregarPremio, agregarPreguntasPropias, agregarTarjetaPropia, borrarPerfil, cambiarPerfil, crearPerfil, exportar, guardarAjustes, guardarHorario,
  importar, leerPerfiles, marcarPremioLogrado, PERFIL_ACTIVO, quitarPreguntaPropia, quitarPremio, quitarTarjetaPropia, useDatos,
} from '../estado.ts';
import { ASIGNATURAS } from '../contenido/index.ts';
import { nombreDe } from '../lib/asignaturas.ts';
import { codificarDatos, decodificarDatos, hashPin, icsDelPlan, leerNotasPegadas, parsearIcs } from '../lib/colegio.ts';
import { hoyISO, racha } from '../lib/fechas.ts';
import { nivelDe, xpTotal } from '../lib/logros.ts';
import { elegirArchivo, escribirRespaldo, leerManejador, olvidarArchivo, permisoListo, respaldoAutoDisponible } from '../lib/respaldoAuto.ts';
import { usePlan } from '../usarPlan.ts';
import type { Ajustes, Datos, Premio } from '../tipos.ts';

const ASIGS_EST = ASIGNATURAS.map((a) => ({ id: a.id, nombre: a.nombre }));
const SelAsig = ({ valor, set, etiqueta = 'Asignatura' }: { valor: string; set: (v: string) => void; etiqueta?: string }) => (
  <label className="formulario"><span className="mini">{etiqueta}</span>
    <select className="campo" value={valor} onChange={(e) => set(e.target.value)}>{ASIGS_EST.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}</select>
  </label>
);

function descargarTexto(nombre: string, texto: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------- Apariencia y accesibilidad ---------- */

const PALETAS: { id: Ajustes['paleta']; nombre: string; color: string }[] = [
  { id: 'cuaderno', nombre: 'Cuaderno', color: '#0e7490' },
  { id: 'oceano', nombre: 'Océano', color: '#1b5fa8' },
  { id: 'bosque', nombre: 'Bosque', color: '#2f6f4e' },
  { id: 'atardecer', nombre: 'Atardecer', color: '#a3306b' },
];

export function AjustesVisuales() {
  const d = useDatos();
  const a = d.ajustes;
  return (
    <section className="tarjeta">
      <h2>Colores y lectura</h2>
      <div className="fila" role="group" aria-label="Paleta de colores">
        {PALETAS.map((p) => (
          <button key={p.id} className={`btn chico ${a.paleta === p.id ? '' : 'secundario'}`} aria-pressed={a.paleta === p.id} onClick={() => guardarAjustes({ paleta: p.id })}>
            <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: '50%', background: p.color, display: 'inline-block', marginRight: 6 }} />{p.nombre}
          </button>
        ))}
      </div>
      <div className="fila" role="group" aria-label="Tamaño del texto">
        {(['Normal', 'Grande', 'Muy grande'] as const).map((t, i) => (
          <button key={t} className={`btn chico ${a.texto === i ? '' : 'secundario'}`} aria-pressed={a.texto === i} onClick={() => guardarAjustes({ texto: i as 0 | 1 | 2 })}>{t}</button>
        ))}
      </div>
      <label className="interruptor"><input type="checkbox" checked={a.contraste} onChange={(e) => guardarAjustes({ contraste: e.target.checked })} />Alto contraste</label>
      <label className="interruptor"><input type="checkbox" checked={a.lectura} onChange={(e) => guardarAjustes({ lectura: e.target.checked })} />Modo lectura (resúmenes con letra grande y más espacio)</label>
      <label className="interruptor"><input type="checkbox" checked={a.sonidos} onChange={(e) => guardarAjustes({ sonidos: e.target.checked })} />Sonidos y vibración en avisos</label>
    </section>
  );
}

/* ---------- Perfiles ---------- */

export function Perfiles() {
  const [nombre, setNombre] = useState('');
  const perfiles = leerPerfiles();
  return (
    <section className="tarjeta">
      <h2>Perfiles</h2>
      <p className="nota-texto">Cada perfil guarda su propio progreso en este dispositivo (por ejemplo, para un hermano). Perfil actual: <strong>{PERFIL_ACTIVO ? perfiles.find((p) => p.id === PERFIL_ACTIVO)?.nombre ?? 'Alumno' : 'Principal'}</strong>.</p>
      <div className="fila">
        {PERFIL_ACTIVO && <button className="btn secundario chico" onClick={() => cambiarPerfil('')}>Ir al perfil principal</button>}
        {perfiles.filter((p) => p.id !== PERFIL_ACTIVO).map((p) => (
          <span key={p.id} className="fila">
            <button className="btn secundario chico" onClick={() => cambiarPerfil(p.id)}>Cambiar a {p.nombre}</button>
            <button className="btn-texto" aria-label={`Borrar el perfil ${p.nombre}`} onClick={() => confirm(`¿Borrar el perfil «${p.nombre}» y todo su progreso?`) && borrarPerfil(p.id)}>Borrar</button>
          </span>
        ))}
      </div>
      <form className="fila" onSubmit={(e) => { e.preventDefault(); if (nombre.trim()) crearPerfil(nombre); }}>
        <label className="formulario"><span className="mini">Nuevo perfil</span><input className="campo" value={nombre} maxLength={30} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre" /></label>
        <button className="btn secundario" disabled={!nombre.trim()}>Crear y cambiar</button>
      </form>
    </section>
  );
}

/* ---------- Mis tarjetas y preguntas ---------- */

export function MisCosas() {
  const d = useDatos();
  const [asig, setAsig] = useState('mat');
  const [frente, setFrente] = useState('');
  const [reverso, setReverso] = useState('');
  const [enun, setEnun] = useState('');
  const [ops, setOps] = useState(['', '', '', '']);
  const [ok, setOk] = useState(0);
  const [expl, setExpl] = useState('');
  const preguntaValida = enun.trim() && ops.every((o) => o.trim()) && new Set(ops.map((o) => o.trim().toLowerCase())).size === 4;
  return (
    <section className="tarjeta">
      <h2>Mis tarjetas y preguntas</h2>
      <p className="nota-texto">Crea lo que te cuesta. Las tarjetas entran al repaso espaciado y las preguntas, al banco de práctica.</p>
      <SelAsig valor={asig} set={setAsig} />
      <details>
        <summary>Nueva tarjeta ({d.tarjetasPropias.length})</summary>
        <form className="formulario" onSubmit={(e) => { e.preventDefault(); agregarTarjetaPropia(asig, frente.trim(), reverso.trim()); setFrente(''); setReverso(''); }}>
          <label className="formulario"><span className="mini">Frente (pregunta o término)</span><textarea className="campo" value={frente} maxLength={300} onChange={(e) => setFrente(e.target.value)} /></label>
          <label className="formulario"><span className="mini">Reverso (respuesta)</span><textarea className="campo" value={reverso} maxLength={600} onChange={(e) => setReverso(e.target.value)} /></label>
          <button className="btn secundario" disabled={!frente.trim() || !reverso.trim()}>Guardar tarjeta</button>
        </form>
        <ul className="lista">{d.tarjetasPropias.map((t) => <li key={t.id}><div><strong>{t.frente}</strong><span className="mini">{nombreDe(t.asig)} · {t.reverso}</span></div><button className="btn-texto" aria-label={`Quitar tarjeta ${t.frente}`} onClick={() => quitarTarjetaPropia(t.id)}>Quitar</button></li>)}</ul>
        {d.tarjetasPropias.length > 0 && <a className="btn" href="#/tarjetas/propias">Repasar mis tarjetas</a>}
      </details>
      <details>
        <summary>Nueva pregunta ({d.preguntasPropias.length})</summary>
        <form className="formulario" onSubmit={(e) => { e.preventDefault(); agregarPreguntasPropias([{ asig, enunciado: enun.trim(), opciones: ops.map((o) => o.trim()), correcta: ok, explicacion: expl.trim() }]); setEnun(''); setOps(['', '', '', '']); setExpl(''); setOk(0); }}>
          <label className="formulario"><span className="mini">Enunciado</span><textarea className="campo" value={enun} maxLength={400} onChange={(e) => setEnun(e.target.value)} /></label>
          {ops.map((o, i) => (
            <div key={i} className="fila">
              <input type="radio" name="correcta" checked={ok === i} onChange={() => setOk(i)} aria-label={`La alternativa ${'ABCD'[i]} es la correcta`} />
              <input className="campo" style={{ flex: 1 }} value={o} maxLength={200} onChange={(e) => setOps((x) => x.map((v, j) => (j === i ? e.target.value : v)))} placeholder={`Alternativa ${'ABCD'[i]} (distintas entre sí)`} aria-label={`Alternativa ${'ABCD'[i]}`} />
            </div>
          ))}
          <label className="formulario"><span className="mini">Explicación (opcional)</span><input className="campo" value={expl} maxLength={300} onChange={(e) => setExpl(e.target.value)} /></label>
          <button className="btn secundario" disabled={!preguntaValida}>Guardar pregunta</button>
        </form>
        <ul className="lista">{d.preguntasPropias.map((p) => <li key={p.id}><div><strong>{p.enunciado}</strong><span className="mini">{nombreDe(p.asig)}</span></div><button className="btn-texto" aria-label="Quitar pregunta" onClick={() => quitarPreguntaPropia(p.id)}>Quitar</button></li>)}</ul>
        {d.preguntasPropias.length > 0 && <a className="btn" href="#/quiz/propias">Practicar mis preguntas</a>}
      </details>
    </section>
  );
}

/* ---------- Premios pactados ---------- */

const META_PREMIO: Record<Premio['tipo'], { texto: string; medida: (d: Datos, hoy: string) => number }> = {
  racha: { texto: 'días seguidos de estudio', medida: (d, h) => racha(d.actividad, h) },
  dias: { texto: 'días de estudio en total', medida: (d) => d.actividad.length },
  bloques: { texto: 'bloques del plan cumplidos', medida: (d) => d.bloquesHechos.length },
  nivel: { texto: 'nivel alcanzado', medida: (d) => nivelDe(xpTotal(d)).nivel },
};

export function Premios() {
  const d = useDatos();
  const hoy = hoyISO();
  const [titulo, setTitulo] = useState('');
  const [tipo, setTipo] = useState<Premio['tipo']>('racha');
  const [valor, setValor] = useState(7);
  useEffect(() => {
    d.premios.forEach((p) => !p.logrado && META_PREMIO[p.tipo].medida(d, hoy) >= p.valor && marcarPremioLogrado(p.id));
  }, [d, hoy]);
  return (
    <section className="tarjeta">
      <h2>Premios pactados</h2>
      <p className="nota-texto">Acuerda con tus papás un premio y la meta para ganarlo. La app solo lleva la cuenta; entregarlo es cosa de ustedes.</p>
      {d.premios.map((p) => {
        const m = META_PREMIO[p.tipo];
        const actual = Math.min(p.valor, m.medida(d, hoy));
        return (
          <div key={p.id} className="desarrollo">
            <div className="fila entre"><strong>{p.titulo}</strong><button className="btn-texto" aria-label={`Quitar el premio ${p.titulo}`} onClick={() => quitarPremio(p.id)}>Quitar</button></div>
            <Barra valor={actual / p.valor} />
            <span className="mini">{p.logrado ? `¡Logrado el ${p.logrado}!` : `${actual} de ${p.valor} ${m.texto}`}</span>
          </div>
        );
      })}
      <form className="fila" onSubmit={(e) => { e.preventDefault(); agregarPremio({ titulo: titulo.trim(), tipo, valor }); setTitulo(''); }}>
        <label className="formulario"><span className="mini">Premio</span><input className="campo" value={titulo} maxLength={60} onChange={(e) => setTitulo(e.target.value)} placeholder="Ir al cine" /></label>
        <label className="formulario"><span className="mini">Meta</span>
          <select className="campo" value={tipo} onChange={(e) => setTipo(e.target.value as Premio['tipo'])}>{(Object.keys(META_PREMIO) as Premio['tipo'][]).map((t) => <option key={t} value={t}>{META_PREMIO[t].texto}</option>)}</select>
        </label>
        <label className="formulario"><span className="mini">Cantidad</span><input className="campo" type="number" min={1} max={200} value={valor} onChange={(e) => setValor(Math.max(1, Math.min(200, Number(e.target.value) || 1)))} /></label>
        <button className="btn secundario" disabled={!titulo.trim()}>Agregar</button>
      </form>
    </section>
  );
}

/* ---------- Horario ---------- */

const DIAS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

export function Horario() {
  const d = useDatos();
  const [dia, setDia] = useState(1);
  const [hora, setHora] = useState('08:00');
  const [asig, setAsig] = useState('mat');
  const orden = [...d.horario].sort((a, b) => a.dia - b.dia || a.hora.localeCompare(b.hora));
  return (
    <section className="tarjeta">
      <h2>Mi horario de clases</h2>
      <p className="nota-texto">Anota tus clases para ver en Hoy «hoy tienes…». Lo escribes tú: la app no lee el horario del colegio.</p>
      <ul className="lista">
        {orden.map((c, i) => <li key={`${c.dia}${c.hora}${c.asig}${i}`}><div><strong>{DIAS[c.dia]} {c.hora}</strong><span className="mini">{nombreDe(c.asig)}</span></div><button className="btn-texto" aria-label={`Quitar clase ${nombreDe(c.asig)} ${DIAS[c.dia]} ${c.hora}`} onClick={() => guardarHorario(orden.filter((x) => x !== c))}>Quitar</button></li>)}
      </ul>
      <form className="fila" onSubmit={(e) => { e.preventDefault(); guardarHorario([...d.horario, { dia, hora, asig }]); }}>
        <label className="formulario"><span className="mini">Día</span><select className="campo" value={dia} onChange={(e) => setDia(Number(e.target.value))}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{DIAS[n]}</option>)}</select></label>
        <label className="formulario"><span className="mini">Hora</span><input className="campo" type="time" value={hora} onChange={(e) => setHora(e.target.value)} /></label>
        <SelAsig valor={asig} set={setAsig} etiqueta="Clase" />
        <button className="btn secundario">Agregar</button>
      </form>
    </section>
  );
}

/* ---------- Colegio: calendario, notas, plan ---------- */

export function Colegio() {
  const [msg, setMsg] = useState('');
  const [pegado, setPegado] = useState('');
  const archivo = useRef<HTMLInputElement>(null);
  const hoy = hoyISO();
  const { plan } = usePlan(hoy, 14);
  const notas = leerNotasPegadas(pegado);
  return (
    <section className="tarjeta">
      <h2>Colegio</h2>
      <p className="nota-texto">Schoolnet pide tu usuario y clave, y esta app no los maneja: no se conecta con él. Lo que sí puedes hacer es abrirlo y traer los datos aquí.</p>
      <div className="fila">
        <a className="btn secundario" href="https://schoolnet.colegium.com/webapp/es_CL/login" target="_blank" rel="noopener noreferrer">Abrir Schoolnet</a>
      </div>
      <details>
        <summary>Importar el calendario de evaluaciones (.ics)</summary>
        <p className="nota-texto">En Google Calendar, ajustes del calendario del curso → «Exportar calendario» descarga un .zip con el .ics. Súbelo aquí (se leen solo eventos que parecen pruebas, controles o trabajos).</p>
        <input ref={archivo} type="file" accept=".ics,text/calendar" aria-label="Archivo .ics" onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const evs = parsearIcs(await f.text());
          agregarEvaluaciones(evs);
          setMsg(evs.length ? `Se importaron ${evs.length} evaluaciones (las repetidas se omiten).` : 'No encontré evaluaciones en ese archivo.');
          e.target.value = '';
        }} />
      </details>
      <details>
        <summary>Traer mis notas pegando el texto</summary>
        <p className="nota-texto">Copia la tabla de notas desde Schoolnet y pégala. Detecto líneas con una asignatura y notas entre 1,0 y 7,0. Revisa la vista previa antes de agregar.</p>
        <textarea className="campo" value={pegado} onChange={(e) => setPegado(e.target.value)} aria-label="Notas pegadas" />
        {notas.length > 0 && (
          <>
            <p className="mini">Vista previa: {notas.map((n) => `${nombreDe(n.asig)} ${n.nota.toFixed(1).replace('.', ',')}`).join(' · ')}</p>
            <button className="btn secundario" onClick={() => { notas.forEach((n) => agregarNota({ asig: n.asig, nota: n.nota, fecha: hoy, titulo: n.titulo })); setMsg(`Se agregaron ${notas.length} notas.`); setPegado(''); }}>Agregar {notas.length} notas</button>
          </>
        )}
      </details>
      <div className="fila">
        <button className="btn secundario" onClick={() => descargarTexto('plan-de-estudio.ics', icsDelPlan(plan.dias.filter((x) => x.estudia).map((x) => ({ fecha: x.fecha, bloques: x.bloques })), '17:00'), 'text/calendar')}>Exportar mi plan (2 semanas) al calendario</button>
      </div>
      <p className="mini">El plan exportado empieza a las 17:00 cada día; muévelo en tu calendario si estudias a otra hora.</p>
      {msg && <p role="status" className="nota-texto">{msg}</p>}
    </section>
  );
}

/* ---------- Familia y datos ---------- */

export function Familia() {
  const d = useDatos();
  const [pin, setPin] = useState('');
  const [msg, setMsg] = useState('');
  const guardar = async () => {
    if (!/^\d{4,8}$/.test(pin)) return setMsg('El PIN debe tener de 4 a 8 números.');
    guardarAjustes({ pin: await hashPin(pin) });
    setPin('');
    setMsg('PIN guardado.');
  };
  return (
    <section className="tarjeta">
      <h2>Familia</h2>
      <p className="nota-texto">La vista de apoderado muestra el avance de la semana, las notas y las próximas pruebas, y se puede imprimir como reporte.</p>
      <div className="fila"><a className="btn secundario" href="#/apoderado">Abrir vista de apoderado</a></div>
      <form className="fila" onSubmit={(e) => { e.preventDefault(); guardar(); }}>
        <label className="formulario"><span className="mini">{d.ajustes.pin ? 'Cambiar PIN de adulto' : 'PIN de adulto (4 a 8 números)'}</span><input className="campo" type="password" inputMode="numeric" autoComplete="off" value={pin} maxLength={8} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} /></label>
        <button className="btn secundario" disabled={pin.length < 4}>Guardar PIN</button>
        {d.ajustes.pin && <button type="button" className="btn-texto" onClick={() => { guardarAjustes({ pin: '' }); setMsg('PIN quitado.'); }}>Quitar PIN</button>}
      </form>
      <p className="mini">El PIN es un candado de cortesía: protege la vista de apoderado de un vistazo, no de alguien que sepa usar el navegador. Se guarda cifrado con SHA-256, sin salirse de este dispositivo.</p>
      {msg && <p role="status" className="nota-texto">{msg}</p>}
    </section>
  );
}

export function RespaldoExtra() {
  const [msg, setMsg] = useState('');
  const [codigo, setCodigo] = useState('');
  const [auto, setAuto] = useState<'no' | 'activo' | 'permiso'>('no');
  const [nombre, setNombre] = useState('');
  useEffect(() => {
    if (!respaldoAutoDisponible()) return;
    leerManejador().then(async (h) => {
      if (!h) return;
      setNombre(h.name);
      setAuto((await permisoListo(h)) ? 'activo' : 'permiso');
    });
  }, []);
  const elegir = async () => {
    const n = await elegirArchivo();
    if (!n) return;
    setNombre(n);
    const ok = await escribirRespaldo(exportar());
    setAuto(ok ? 'activo' : 'permiso');
    setMsg(ok ? `Respaldo automático activado en «${n}».` : 'No se pudo escribir el archivo.');
  };
  const reactivar = async () => {
    const h = await leerManejador();
    if (h && (await permisoListo(h, true)) && (await escribirRespaldo(exportar()))) { setAuto('activo'); setMsg('Respaldo automático reactivado.'); }
  };
  return (
    <section className="tarjeta">
      <h2>Respaldo y otro dispositivo</h2>
      {respaldoAutoDisponible() ? (
        <>
          <p className="nota-texto">Respaldo automático: guarda una copia en un archivo que tú eliges (por ejemplo, dentro de una carpeta de Drive, OneDrive o iCloud para que se sincronice) cada vez que estudias, mientras la app esté abierta.</p>
          <div className="fila">
            <button className="btn secundario" onClick={elegir}>{auto === 'no' ? 'Elegir archivo de respaldo' : 'Cambiar archivo'}</button>
            {auto === 'permiso' && <button className="btn" onClick={reactivar}>Reactivar permiso</button>}
            {auto !== 'no' && <button className="btn-texto" onClick={async () => { await olvidarArchivo(); setAuto('no'); setNombre(''); }}>Dejar de respaldar</button>}
          </div>
          {auto !== 'no' && <p className="mini">{auto === 'activo' ? `Activo en «${nombre}».` : `Archivo «${nombre}»: el navegador pide confirmar el permiso en cada sesión.`}</p>}
        </>
      ) : (
        <p className="nota-texto">El respaldo automático necesita Chrome o Edge (computador o Android). En este navegador usa «Descargar respaldo».</p>
      )}
      <details>
        <summary>Pasar mis datos a otro dispositivo con un código</summary>
        <p className="nota-texto">Es una copia, no una sincronización: copia el código en un dispositivo y pégalo en el otro. Pegarlo reemplaza lo que haya allí.</p>
        <div className="fila">
          <button className="btn secundario" onClick={async () => { try { await navigator.clipboard.writeText(codificarDatos(exportar())); setMsg('Código copiado. Pégalo en el otro dispositivo.'); } catch { setMsg('No pude copiar. Usa «Descargar respaldo».'); } }}>Copiar mi código</button>
        </div>
        <textarea className="campo" value={codigo} onChange={(e) => setCodigo(e.target.value)} aria-label="Código de otro dispositivo" placeholder="Pega aquí el código (empieza con E8:)" />
        <button className="btn secundario" disabled={!codigo.trim()} onClick={() => {
          const json = decodificarDatos(codigo);
          const error = json ? importar(json) : 'Ese código no es válido.';
          setMsg(error ?? 'Datos importados.');
          if (!error) setCodigo('');
        }}>Importar código</button>
      </details>
      {msg && <p role="status" className="nota-texto">{msg}</p>}
    </section>
  );
}
