import { PanelLateral, useAncha } from './PanelLateral.tsx';
import { Suspense, lazy, useEffect } from 'react';
import { Icono, Pantalla, useHoy, useRuta } from './ui.tsx';
import { cargarClassroom, registrarTiempo, useDatos } from './estado.ts';
import { RUTAS_ESTUDIO, focoCorriendo, topeAlcanzado } from './lib/tope.ts';
import { asignatura, unidad as buscarUnidad } from './contenido/index.ts';
import { guardarUltima } from './lib/ultima.ts';
import { BarraBloque, Recordatorios, useRespaldoAuto } from './globales.tsx';
import { Hoy } from './vistas/Hoy.tsx';
import { Tope } from './vistas/Tope.tsx';
import { Huecos } from './vistas/Huecos.tsx';

const Plan = lazy(() => import('./vistas/Plan.tsx').then((m) => ({ default: m.Plan })));
const Calendario = lazy(() => import('./vistas/Calendario.tsx').then((m) => ({ default: m.Calendario })));
const Estudiar = lazy(() => import('./vistas/Estudiar.tsx').then((m) => ({ default: m.Estudiar })));
const Quiz = lazy(() => import('./vistas/Quiz.tsx').then((m) => ({ default: m.Quiz })));
const Tarjetas = lazy(() => import('./vistas/Tarjetas.tsx').then((m) => ({ default: m.Tarjetas })));
const Progreso = lazy(() => import('./vistas/Progreso.tsx').then((m) => ({ default: m.Progreso })));
const Mas = lazy(() => import('./vistas/Mas.tsx').then((m) => ({ default: m.Mas })));
const Generador = lazy(() => import('./vistas/Generador.tsx').then((m) => ({ default: m.Generador })));
const Notas = lazy(() => import('./vistas/Notas.tsx').then((m) => ({ default: m.Notas })));
const Buscar = lazy(() => import('./vistas/Buscar.tsx').then((m) => ({ default: m.Buscar })));
const Apoderado = lazy(() => import('./vistas/Apoderado.tsx').then((m) => ({ default: m.Apoderado })));
const Herramientas = lazy(() => import('./vistas/Herramientas.tsx').then((m) => ({ default: m.Herramientas })));
const Temporizador = lazy(() => import('./vistas/Temporizador.tsx').then((m) => ({ default: m.Temporizador })));

const PESTANAS = [
  { ruta: 'hoy', texto: 'Hoy', icono: 'hoy' },
  { ruta: 'calendario', texto: 'Calendario', icono: 'calendario' },
  { ruta: 'estudiar', texto: 'Estudiar', icono: 'estudiar' },
  { ruta: 'progreso', texto: 'Progreso', icono: 'progreso' },
  { ruta: 'mas', texto: 'Más', icono: 'mas' },
] as const;

function Cargando() {
  return (
    <Pantalla titulo="Cargando…">
      <div className="esqueleto" aria-busy="true" aria-label="Cargando">
        <span /><span /><span />
      </div>
    </Pantalla>
  );
}

/** Título legible de lo que se estaba estudiando, para «continuar donde quedaste». */
function tituloRuta(ruta: string[]): string | null {
  const [raiz, a, b] = ruta;
  if (raiz === 'estudiar' && b) return buscarUnidad(b)?.titulo ?? null;
  if (raiz === 'estudiar' && a) return asignatura(a)?.nombre ?? null;
  if (raiz === 'quiz' && a === 'unidad' && b) return `Preguntas: ${buscarUnidad(b)?.titulo ?? ''}`;
  if (raiz === 'quiz' && a === 'simulacro' && b) return `Simulacro de ${asignatura(b)?.nombre ?? ''}`;
  if (raiz === 'tarjetas' && a) return `Tarjetas: ${buscarUnidad(a)?.titulo ?? asignatura(a)?.nombre ?? 'todas'}`;
  return null;
}

export function App() {
  const ruta = useRuta();
  const [raiz, ...resto] = ruta;
  const hoy = useHoy();
  useRespaldoAuto();

  useEffect(() => {
    cargarClassroom();
    // Al volver a la app, buscar datos nuevos de Classroom.
    const f = () => document.visibilityState === 'visible' && cargarClassroom();
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, []);

  const d = useDatos();
  const enEstudio = !!raiz && RUTAS_ESTUDIO.has(raiz);
  const bloqueado = enEstudio && topeAlcanzado(d, hoy);
  const contar = enEstudio && !bloqueado && !focoCorriendo(d);

  // Cuenta el tiempo que la app está abierta en una pantalla de estudio y a la vista.
  useEffect(() => {
    if (!contar) return;
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') registrarTiempo(10);
    }, 10_000);
    return () => clearInterval(t);
  }, [contar]);

  useEffect(() => {
    const titulo = tituloRuta(ruta);
    if (titulo) guardarUltima({ hash: `#/${ruta.join('/')}`, titulo, t: Date.now() });
  }, [ruta.join('/')]);

  let vista;
  if (bloqueado) vista = <Tope />;
  else switch (raiz) {
    case 'plan':
      vista = <Plan />;
      break;
    case 'calendario':
      vista = <Calendario />;
      break;
    case 'estudiar':
      vista = <Estudiar asig={resto[0]} unidad={resto[1]} />;
      break;
    case 'quiz':
      vista = <Quiz modo={resto[0]} ref_={resto[1]} key={resto.join('/')} />;
      break;
    case 'tarjetas':
      vista = <Tarjetas ambito={resto[0] ?? 'todas'} escribir={resto[1] === 'escribir'} key={resto.join('/')} />;
      break;
    case 'apoderado':
      vista = <Apoderado />;
      break;
    case 'herramientas':
      vista = <Herramientas id={resto[0]} sub={resto[1]} key={resto.join('/')} />;
      break;
    case 'huecos':
      vista = <Huecos unidadId={resto[0] ?? ''} fuente={resto[1]} key={resto.join('/')} />;
      break;
    case 'generador':
      vista = <Generador />;
      break;
    case 'buscar':
      vista = <Buscar />;
      break;
    case 'notas':
      vista = <Notas />;
      break;
    case 'temporizador':
      vista = <Temporizador />;
      break;
    case 'progreso':
      vista = <Progreso />;
      break;
    case 'mas':
      vista = <Mas />;
      break;
    default:
      vista = <Hoy />;
  }

  const ancha = useAncha();
  const enSesion = (raiz === 'quiz' || raiz === 'tarjetas') && !bloqueado;
  return (
    <>
      <a className="saltar" href="#contenido" onClick={(e) => { e.preventDefault(); document.getElementById('contenido')?.focus(); }}>Saltar al contenido</a>
      <div className="vista" key={raiz ?? 'hoy'}>
        <Suspense fallback={<Cargando />}>{vista}</Suspense>
      </div>
      {!enSesion && ancha && <PanelLateral />}
      <Recordatorios />
      <BarraBloque />
      {!enSesion && (
        <nav className="pestanas" aria-label="Principal">
          {PESTANAS.map((p) => {
            const activa = (raiz ?? 'hoy') === p.ruta;
            return (
              <a key={p.ruta} href={`#/${p.ruta}`} className={activa ? 'activa' : ''} aria-current={activa ? 'page' : undefined}>
                <Icono n={p.icono} />
                <span>{p.texto}</span>
              </a>
            );
          })}
        </nav>
      )}
    </>
  );
}
