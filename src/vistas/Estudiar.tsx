import { Barra, Pantalla } from '../ui.tsx';
import { Ilustracion } from '../ilustraciones.tsx';
import { useDatos } from '../estado.ts';
import { ASIGNATURAS, asignatura, unidad as buscarUnidad } from '../contenido/index.ts';
import { relativo } from '../lib/fechas.ts';
import { Apuntes, DesarrolloLista, MapaConceptual } from './UnidadExtras.tsx';
import { SIMULACRO } from './Quiz.tsx';
import type { Datos, Pregunta } from '../tipos.ts';

export const dominada = (d: Datos, p: Pregunta) => {
  const r = d.respuestas[p.id];
  return !!r && r.ok >= 1 && r.ok >= r.mal;
};

export function Estudiar({ asig, unidad }: { asig?: string; unidad?: string }) {
  const d = useDatos();

  if (asig && unidad) {
    const u = buscarUnidad(unidad);
    const a = asignatura(asig);
    if (!u || !a) return <NoExiste />;
    const buenas = u.preguntas.filter((p) => dominada(d, p)).length;
    const fechas = u.preguntas.map((p) => d.respuestas[p.id]?.ultima).filter(Boolean).sort() as string[];
    const ultima = fechas[fechas.length - 1];
    return (
      <Pantalla titulo={u.titulo} atras={`#/estudiar/${a.id}`}>
        <section className="tarjeta resumen" style={{ ['--c' as string]: a.color }}>
          <h2>Resumen</h2>
          {u.resumen.map((l, i) =>
            l.startsWith('• ') ? (
              <p key={i} className="vineta">{l.slice(2)}</p>
            ) : (
              <p key={i}>{l}</p>
            ),
          )}
        </section>
        <section className="tarjeta">
          <h2>Practicar</h2>
          <p className="nota-texto">{buenas} de {u.preguntas.length} preguntas dominadas</p>
          <Barra valor={u.preguntas.length ? buenas / u.preguntas.length : 0} color={a.color} />
          <p className="mini">{ultima ? `Última práctica: ${relativo(ultima)}` : 'Aún no practicas esta unidad'}</p>
          <div className="fila">
            <a className="btn" href={`#/quiz/unidad/${u.id}`}>Preguntas</a>
            <a className="btn secundario" href={`#/quiz/vidas/${u.id}`}>3 vidas</a>
            <a className="btn secundario" href={`#/tarjetas/${u.id}`}>Tarjetas</a>
            <a className="btn secundario" href={`#/tarjetas/${u.id}/escribir`}>Tarjetas escribiendo</a>
            <a className="btn secundario" href={`#/huecos/${u.id}`}>Completar el hueco</a>
          </div>
        </section>
        {u.mapa && <MapaConceptual mapa={u.mapa} />}
        <DesarrolloLista items={u.desarrollo} />
        <Apuntes unidad={u.id} />
      </Pantalla>
    );
  }

  if (asig) {
    const a = asignatura(asig);
    if (!a) return <NoExiste />;
    return (
      <Pantalla titulo={a.nombre} atras="#/estudiar">
        <div className="cabecera-asig"><Ilustracion id={a.id} color={a.color} alto={72} /></div>
        <section className="tarjeta">
          <div className="fila">
            <a className="btn" href={`#/quiz/simulacro/${a.id}`}>Simulacro ({SIMULACRO.preguntas} preguntas, {SIMULACRO.minutos} min)</a>
            <a className="btn secundario" href={`#/quiz/vidas/${a.id}`}>3 vidas</a>
            <a className="btn secundario" href={`#/tarjetas/${a.id}`}>Tarjetas</a>
          </div>
        </section>
        <ul className="tarjetas-lista">
          {a.unidades.map((u, i) => {
            const buenas = u.preguntas.filter((p) => dominada(d, p)).length;
            return (
              <li key={u.id}>
                <a className="tarjeta enlace" href={`#/estudiar/${a.id}/${u.id}`}>
                  <span className="mini">Unidad {i + 1}</span>
                  <strong>{u.titulo}</strong>
                  <Barra valor={buenas / u.preguntas.length} color={a.color} />
                </a>
              </li>
            );
          })}
        </ul>
      </Pantalla>
    );
  }

  return (
    <Pantalla titulo="Estudiar">
      <section className="tarjeta herramientas">
        <h2>Herramientas</h2>
        <div className="fila">
          <a className="btn" href="#/generador">Generar prueba</a>
          <a className="btn secundario" href="#/plan">Plan de estudio</a>
          <a className="btn secundario" href="#/temporizador">Temporizador</a>
          <a className="btn secundario" href="#/notas">Notas y promedio</a>
          <a className="btn secundario" href="#/buscar">Buscar</a>
          <a className="btn secundario" href="#/quiz/repaso">Repaso del día</a>
          <a className="btn secundario" href="#/quiz/favoritas">Mis favoritas</a>
          <a className="btn secundario" href="#/herramientas">Más herramientas</a>
        </div>
      </section>
      <p className="nota-texto">Contenido base de 8° básico. Lo que publique tu profesor en Classroom manda: úsalo para ajustar qué repasar.</p>
      <ul className="tarjetas-lista">
        {ASIGNATURAS.map((a) => {
          const total = a.unidades.reduce((n, u) => n + u.preguntas.length, 0);
          const buenas = a.unidades.reduce((n, u) => n + u.preguntas.filter((p) => dominada(d, p)).length, 0);
          return (
            <li key={a.id}>
              <a className="tarjeta enlace asig" href={`#/estudiar/${a.id}`} style={{ ['--c' as string]: a.color }}>
                <strong>{a.nombre}</strong>
                <span className="mini">{a.unidades.length} unidades · {total} preguntas</span>
                <Barra valor={total ? buenas / total : 0} color={a.color} />
              </a>
            </li>
          );
        })}
      </ul>
    </Pantalla>
  );
}

const NoExiste = () => (
  <Pantalla titulo="No encontrado" atras="#/estudiar">
    <p className="nota-texto">Esa unidad no existe.</p>
  </Pantalla>
);
