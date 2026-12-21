import { useEffect, useMemo } from 'react';
import { Barra, Etiqueta, Icono, Pantalla, Vacio, useHoy } from '../ui.tsx';
import { alternarHecha, claveTarea, deshacerOmitir, guardarInstantanea, omitirHoy } from '../estado.ts';
import { usePlan } from '../usarPlan.ts';
import { diasEntre, fechaCorta, lunesDe, racha, relativo, sumarDias } from '../lib/fechas.ts';
import { TODAS_TARJETAS, asignatura } from '../contenido/index.ts';
import { venceHoy } from '../lib/leitner.ts';
import { nombreDe } from '../lib/asignaturas.ts';
import { avisosEvaluacion } from '../lib/avisos.ts';
import { claveBloque } from '../lib/semana.ts';
import { hhmm, minutosDia } from '../lib/tope.ts';
import { nivelDe, xpTotal } from '../lib/logros.ts';
import { haceCuanto, leerUltima } from '../lib/ultima.ts';
import { pendientes } from '../lib/agenda.ts';
import { BloquesDia, CintaTiempo, ResumenSemanal, SemanaSiguiente, TiraSemana } from '../plan-ui.tsx';
import { Extras } from './HoyExtras.tsx';
import '../estilos-extras.css';

const NUEVAS_POR_DIA = 10;

function saludo(): string {
  const h = new Date().getHours();
  if (h < 6) return 'A estas horas toca dormir';
  if (h < 13) return 'Buenos días';
  if (h < 20) return 'Buenas tardes';
  return 'Buenas noches';
}

export function Hoy() {
  const hoy = useHoy();
  const { plan, evs, d, cl } = usePlan(hoy, 14);
  const proxima = evs.find((e) => e.fecha > hoy) ?? evs[0];
  const tareas = pendientes(cl, hoy).filter((t) => t.fecha! <= sumarDias(hoy, 7));

  const dia = plan.dias[0];
  const hechos = dia.bloques.filter((b) => d.bloquesHechos.includes(claveBloque(dia.fecha, b))).length;
  const cumplido = dia.bloques.length > 0 && hechos === dia.bloques.length;
  const usado = minutosDia(d, hoy);
  const avisos = avisosEvaluacion(evs, hoy);
  const dow = new Date(hoy + 'T12:00').getDay();

  // Lo que se muestra hoy queda guardado: si no se hace, mañana se reprograma.
  useEffect(() => {
    if (dia.estudia && dia.bloques.length > 0) guardarInstantanea(hoy, dia.bloques);
  }, [hoy, dia.estudia, dia.bloques]);

  const vencen = TODAS_TARJETAS.filter((t) => venceHoy(d.tarjetas[t.id], hoy)).length;
  const nuevas = Math.min(NUEVAS_POR_DIA, TODAS_TARJETAS.filter((t) => !d.tarjetas[t.id]).length);
  const r = racha(d.actividad, hoy);
  const estudioHoy = d.actividad.includes(hoy);
  const nv = nivelDe(xpTotal(d));
  const faltan = proxima ? diasEntre(hoy, proxima.fecha) : 0;
  const ultima = useMemo(() => leerUltima(), []);
  const lunesSig = sumarDias(lunesDe(hoy), 7);
  const lunesPasado = sumarDias(lunesDe(hoy), -7);

  const ahora = new Date();
  const hm = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
  const toca = d.plan.recordar.on && hm >= d.plan.recordar.hora && dia.estudia && !cumplido && !estudioHoy;

  return (
    <Pantalla
      ancha
      titulo={saludo()}
      acciones={
        <span className={`racha ${estudioHoy ? 'activa' : ''}`} title="Días seguidos estudiando">
          <Icono n="fuego" tam={18} /> {r}
        </span>
      }
    >
      <p className="sub">{fechaCorta(hoy)}</p>

      <a className="nivel" href="#/progreso" aria-label={`Nivel ${nv.nivel}, ${nv.titulo}. Ver progreso`}>
        <span className="nivel-num">{nv.nivel}</span>
        <span className="nivel-cuerpo">
          <strong>{nv.titulo}</strong>
          <Barra valor={nv.pct} />
          <span className="mini">{nv.xpEnNivel} de {nv.xpNivel} puntos para el siguiente nivel</span>
        </span>
      </a>

      {toca && (
        <section className="aviso" role="status">
          <p>Es hora de estudiar ({d.plan.recordar.hora}). Empieza por el primer bloque: son solo 30 minutos.</p>
        </section>
      )}

      {avisos.map(({ evaluacion: e, dias, texto }) => (
        <section key={e.id} className={`aviso ${dias <= 1 ? 'urgente' : ''}`} aria-label="Aviso de evaluación">
          <p>{texto}</p>
        </section>
      ))}

      <section className={`hoja${cumplido ? ' cumplida' : ''}`} aria-labelledby="t-sesion">
        <div className="hoja-cab">
          <h2 id="t-sesion">
            {dia.motivo === 'pausa' ? `Pausa: ${dia.etiqueta}` : dia.motivo === 'omitido' ? 'Hoy lo dejaste libre' : dia.estudia ? 'Tu sesión de hoy' : 'Hoy toca descansar'}
          </h2>
          {dia.estudia && dia.bloques.length > 0 && (
            <span className="hoja-cuenta">{hechos}/{dia.bloques.length} bloques · {hhmm(dia.total)}</span>
          )}
        </div>

        {dia.semanaPruebas && <p className="etiqueta-semana">Semana de pruebas: el plan prioriza la que viene primero.</p>}

        {dia.rinde.length > 0 && (
          <p className="dia-prueba">
            Hoy rindes <strong>{dia.rinde.map((e) => e.titulo).join(' y ')}</strong>. Lo que estudiaste ya está hecho.
          </p>
        )}
        {dia.estudia && dia.prepara.length > 0 && (
          <p className="nota-texto">
            Preparas {dia.prepara.map((e) => `${e.titulo} (${nombreDe(e.asig)}, ${relativo(e.fecha, hoy)})`).join(' y ')}. El estudio va en bloques cortos para que rinda más.
          </p>
        )}
        {dia.recuperados > 0 && (
          <p className="nota-texto">Incluye un bloque que quedó pendiente de un día anterior: así nada se pierde.</p>
        )}

        {dia.estudia ? (
          <>
            <BloquesDia dia={dia} d={d} hoy={hoy} />
            {!cumplido && (
              <button type="button" className="btn secundario chico hoy-no" onClick={() => omitirHoy(dia.bloques)}>
                Hoy no puedo
              </button>
            )}
          </>
        ) : dia.motivo === 'omitido' ? (
          <>
            <p className="nota-texto">Está bien: un día libre no te quita nada. Lo que quedó pendiente se reprograma en tu próximo día de estudio.</p>
            <button type="button" className="btn secundario chico" onClick={deshacerOmitir}>Mejor sí estudio hoy</button>
          </>
        ) : dia.emergencia ? (
          <>
            <p className="dia-prueba">Mañana tienes <strong>{dia.prepara[0].titulo}</strong> y hoy es tu día libre. Si quieres, este es el plan de emergencia: solo lo esencial, {hhmm(dia.total)}.</p>
            <BloquesDia dia={{ ...dia, estudia: true }} d={d} hoy={hoy} />
          </>
        ) : (
          <p className="nota-texto">
            {dia.motivo === 'pausa' ? 'Sin estudio planificado en estas fechas. Disfrútalas.' : `Los días libres también cuentan: el cerebro guarda lo que estudiaste mientras descansas. Si igual quieres repasar, puedes, pero nunca más de ${hhmm(150)}.`}
          </p>
        )}

        {cumplido && (
          <p className="sello" role="status"><Icono n="trofeo" tam={20} /> Día cumplido. Buen trabajo.</p>
        )}
        <CintaTiempo usado={usado} plan={dia.total} />
        {plan.avisos.map((a) => <p key={a} className="error">{a}</p>)}
        <a className="enlace-plan" href="#/plan">Ver plan completo y cambiar días</a>
      </section>

      {ultima && Date.now() - ultima.t < 3 * 86_400_000 && (
        <a className="tarjeta enlace continuar" href={ultima.hash}>
          <span className="mini">Continuar donde quedaste · {haceCuanto(ultima.t)}</span>
          <strong>{ultima.titulo}</strong>
        </a>
      )}

      <Extras hoy={hoy} d={d} />

      <section className="tarjeta" aria-labelledby="t-semana">
        <h2 id="t-semana">Tu semana</h2>
        <TiraSemana hoy={hoy} d={d} plan={plan.dias} />
      </section>

      {dow === 1 && <ResumenSemanal d={d} lunes={lunesPasado} />}
      {(dow === 0 || dow === 6) && <ResumenSemanal d={d} lunes={lunesDe(hoy)} />}
      {(dow === 0 || dow === 6) && <SemanaSiguiente plan={plan.dias} lunes={lunesSig} />}

      {proxima ? (
        <section className="proxima">
          <div className="cuenta" aria-hidden="true">
            <strong>{faltan}</strong>
            <span>{faltan === 1 ? 'día' : 'días'}</span>
          </div>
          <div className="proxima-cuerpo">
            <p className="mini">Próxima evaluación</p>
            <h2>{proxima.titulo}</h2>
            <div className="fila">
              <Etiqueta asig={proxima.asig} />
              <span className="mini">{fechaCorta(proxima.fecha)} · {relativo(proxima.fecha, hoy)}</span>
            </div>
            {proxima.contenidos && <p className="nota-texto">{proxima.contenidos}</p>}
            {asignatura(proxima.asig) && (
              <a className="btn chico" href={`#/quiz/simulacro/${proxima.asig}`}>Simulacro de {nombreDe(proxima.asig)}</a>
            )}
          </div>
        </section>
      ) : (
        <section className="tarjeta">
          <h2>Sin evaluaciones a la vista</h2>
          <p className="nota-texto">
            Cuando el colegio publique el calendario de evaluaciones, impórtalo en Calendario (puedes pegar el texto o subir el archivo .ics de Google Calendar).
          </p>
          <a className="btn secundario" href="#/calendario">Ir al calendario</a>
        </section>
      )}

      <section className="tarjeta">
        <h2>Tarjetas de repaso</h2>
        <p className="nota-texto">
          {vencen} por repasar · {nuevas} nuevas disponibles
        </p>
        {vencen + nuevas > 0 ? (
          <a className="btn secundario" href="#/tarjetas/todas">Repasar ahora</a>
        ) : (
          <Barra valor={1} />
        )}
      </section>

      <section className="tarjeta">
        <h2>Tareas de Classroom · próximos 7 días</h2>
        {!cl || cl.clases.length === 0 ? (
          <Vacio>Classroom aún no tiene clases sincronizadas.</Vacio>
        ) : tareas.length === 0 ? (
          <p className="nota-texto">No hay tareas con entrega esta semana.</p>
        ) : (
          <ul className="lista">
            {tareas.map((t) => {
              const clave = claveTarea(t.clase.id, t.titulo, t.fecha);
              const hecha = d.hechas.includes(clave);
              const dias = diasEntre(hoy, t.fecha!);
              return (
                <li key={clave} className={hecha ? 'hecha' : ''}>
                  <div>
                    <strong>{t.titulo}</strong>
                    <span className="mini">
                      {nombreDe(t.asig)} · {fechaCorta(t.fecha!)} · {relativo(t.fecha!, hoy)}
                      {!hecha && dias <= 2 && <strong className="vence"> · entrega pronto</strong>}
                    </span>
                  </div>
                  <button className="btn-icono" onClick={() => alternarHecha(clave)} aria-label={hecha ? 'Marcar como pendiente' : 'Marcar como hecha'} aria-pressed={hecha}>
                    <Icono n="ok" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </Pantalla>
  );
}
