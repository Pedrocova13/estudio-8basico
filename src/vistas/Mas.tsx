import { useRef, useState, useSyncExternalStore } from 'react';
import { Pantalla } from '../ui.tsx';
import { actualizar, cargarClassroom, exportar, importar, reiniciar, useClassroom, useDatos } from '../estado.ts';
import { fechaCorta, hoyISO, relativo } from '../lib/fechas.ts';
import { syncAntigua } from '../lib/avisos.ts';
import '../estilos-extras.css';
import { asigDeClase } from '../lib/agenda.ts';
import { nombreDe } from '../lib/asignaturas.ts';
import { AjustesVisuales, Colegio, Familia, Horario, MisCosas, Perfiles, Premios, RespaldoExtra } from './MasExtras.tsx';

/* ---------- Instalación y conexión ---------- */

interface EventoInstalar extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

// Chrome/Edge/Android lo disparan una sola vez al cargar: se guarda a nivel de módulo, antes de que se abra Más.
let diferido: EventoInstalar | null = null;
const oyentesInstalar = new Set<() => void>();
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  diferido = e as EventoInstalar;
  oyentesInstalar.forEach((o) => o());
});
window.addEventListener('appinstalled', () => {
  diferido = null;
  oyentesInstalar.forEach((o) => o());
});

const useInstalable = () =>
  useSyncExternalStore(
    (cb) => {
      oyentesInstalar.add(cb);
      return () => oyentesInstalar.delete(cb);
    },
    () => diferido,
  );

const useEnLinea = () =>
  useSyncExternalStore(
    (cb) => {
      window.addEventListener('online', cb);
      window.addEventListener('offline', cb);
      return () => {
        window.removeEventListener('online', cb);
        window.removeEventListener('offline', cb);
      };
    },
    () => navigator.onLine,
  );

const yaInstalada = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function Instalar() {
  const evento = useInstalable();
  if (yaInstalada()) {
    return <p className="nota-texto">La app ya está instalada en este dispositivo.</p>;
  }
  if (evento) {
    return (
      <>
        <p className="nota-texto">Instálala para abrirla como una app y usarla sin conexión.</p>
        <button
          className="btn"
          onClick={async () => {
            await evento.prompt();
            await evento.userChoice;
            diferido = null; // el evento solo sirve una vez
            oyentesInstalar.forEach((o) => o());
          }}
        >
          Instalar app
        </button>
      </>
    );
  }
  return (
    <p className="nota-texto">
      {esIOS()
        ? 'En iPhone o iPad: toca Compartir y luego «Añadir a pantalla de inicio».'
        : 'Abre el menú del navegador (⋮) y elige «Instalar app» o «Añadir a pantalla de inicio». En iPhone: Compartir → Añadir a pantalla de inicio.'}
    </p>
  );
}

export function Mas() {
  const d = useDatos();
  const cl = useClassroom();
  const enLinea = useEnLinea();
  const hoy = hoyISO();
  const [msg, setMsg] = useState('');
  const archivo = useRef<HTMLInputElement>(null);

  const descargar = () => {
    const url = URL.createObjectURL(new Blob([exportar()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'estudio-8-respaldo.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Pantalla ancha titulo="Más" acciones={!enLinea ? <span className="insignia sin-conexion" role="status">Sin conexión</span> : undefined}>
      <section className="tarjeta">
        <h2>Classroom</h2>
        {!cl || !cl.actualizado ? (
          <p className="nota-texto">
            Todavía sin sincronizar. Cuando estén las clases de 8°B en Classroom, se cargan aquí (ver SINCRONIZAR.md).
          </p>
        ) : (
          <>
            <p className="nota-texto">
              {cl.curso ?? 'Curso'} · última sincronización {fechaCorta(cl.actualizado.slice(0, 10))} ({relativo(cl.actualizado.slice(0, 10), hoy)}) · {cl.clases.length} clases · {cl.evaluaciones.length} {cl.evaluaciones.length === 1 ? "evaluación" : "evaluaciones"} en el calendario del colegio
            </p>
            {syncAntigua(cl.actualizado, hoy) && (
              <p className="alerta-datos" role="status">Los datos de Classroom pueden estar desactualizados.</p>
            )}
            <ul className="lista">
              {cl.clases.map((c) => (
                <li key={c.id}>
                  <div>
                    <strong>{nombreDe(asigDeClase(c))}</strong>
                    <span className="mini">{c.nombre} · {c.items.length} {c.items.length === 1 ? "publicación" : "publicaciones"}</span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
        <button className="btn secundario" onClick={cargarClassroom}>Recargar datos</button>
        {!enLinea && <p className="nota-texto">Sin conexión: se muestran los últimos datos guardados.</p>}
      </section>

      <section className="tarjeta">
        <h2>Instalar app</h2>
        <Instalar />
      </section>

      <section className="tarjeta">
        <h2>Apariencia</h2>
        <div className="fila">
          {(['claro', 'oscuro'] as const).map((t) => (
            <button key={t} className={`btn ${d.tema === t ? '' : 'secundario'}`} aria-pressed={d.tema === t} onClick={() => actualizar((x) => ({ ...x, tema: t }))}>
              {t === 'claro' ? 'Claro' : 'Oscuro'}
            </button>
          ))}
        </div>
      </section>

      <AjustesVisuales />
      <MisCosas />
      <Premios />
      <Horario />
      <Colegio />
      <Familia />
      <Perfiles />
      <RespaldoExtra />

      <section className="tarjeta">
        <h2>Tus datos</h2>
        <p className="nota-texto">Todo se guarda en este dispositivo. Haz un respaldo si cambias de teléfono o borras datos del navegador.</p>
        <div className="fila">
          <button className="btn secundario" onClick={descargar}>Descargar respaldo</button>
          <button className="btn secundario" onClick={() => archivo.current?.click()}>Restaurar respaldo</button>
          <input
            ref={archivo}
            type="file"
            accept="application/json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const error = importar(await f.text());
              setMsg(error ?? 'Respaldo restaurado.');
              e.target.value = '';
            }}
          />
        </div>
        <button
          className="btn peligro"
          onClick={() => {
            if (confirm('Esto borra tu progreso y tus evaluaciones agregadas. ¿Seguro?')) {
              reiniciar();
              setMsg('Datos reiniciados.');
            }
          }}
        >
          Borrar mi progreso
        </button>
        {msg && <p role="status" className="nota-texto">{msg}</p>}
      </section>

      <section className="tarjeta">
        <h2>Sobre el contenido</h2>
        <p className="nota-texto">
          Los resúmenes y preguntas son una base general de 8° básico, escrita para repasar. No reemplazan lo que enseñe tu profesor: si algo no coincide con tu clase, manda lo de tu clase.
        </p>
      </section>
    </Pantalla>
  );
}
