import { useMemo } from 'react';
import { useClassroom, useDatos } from './estado.ts';
import { evaluaciones, pendientes } from './lib/agenda.ts';
import { tareasNoEval } from './lib/avisos.ts';
import { claveTarea } from './estado.ts';
import { sumarDias } from './lib/fechas.ts';
import { prioridadUnidades } from './lib/prioridad.ts';
import { planSemanal, type TareaPlan } from './lib/semana.ts';
import { ASIGNATURAS } from './contenido/index.ts';

/** Plan de los próximos `n` días con todo lo que lo hace inteligente: pendientes, errores, notas, tareas y pausas. */
export function usePlan(hoy: string, n: number) {
  const d = useDatos();
  const cl = useClassroom();
  const evs = useMemo(() => evaluaciones(d, cl).filter((e) => e.fecha >= hoy), [d, cl, hoy]);
  const prioridad = useMemo(() => prioridadUnidades({ respuestas: d.respuestas, notas: d.notas }, ASIGNATURAS), [d.respuestas, d.notas]);
  const tareas = useMemo<TareaPlan[]>(() => {
    const todas = pendientes(cl, hoy)
      .filter((t) => t.fecha && t.fecha <= sumarDias(hoy, 10))
      .map((t) => ({ clave: claveTarea(t.clase.id, t.titulo, t.fecha), titulo: t.titulo, fecha: t.fecha as string, asig: t.asig, url: t.url }));
    return tareasNoEval(todas, evs).filter((t) => !d.hechas.includes(t.clave));
  }, [cl, hoy, evs, d.hechas]);
  const plan = useMemo(
    () =>
      planSemanal({
        hoy,
        n,
        conf: d.plan,
        evals: evs,
        asigs: ASIGNATURAS,
        omitidos: d.omitidos,
        hechos: d.bloquesHechos,
        instantaneas: d.instantaneas,
        prioridad,
        vistas: d.vistas,
        tareas,
      }),
    [hoy, n, d.plan, evs, d.omitidos, d.bloquesHechos, d.instantaneas, prioridad, d.vistas, tareas],
  );
  return { plan, evs, tareas, d, cl };
}
