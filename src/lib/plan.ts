import { diasEntre, sumarDias } from './fechas.ts';

export interface DiaPlan {
  fecha: string;
  tipo: 'repasar' | 'simulacro';
  /** Índices de unidades a repasar ese día. */
  unidades: number[];
}

const MAX_DIAS = 14;

/**
 * Reparte el estudio hacia atrás desde la evaluación: repaso de unidades en los días previos
 * y simulacro el día anterior. Empieza como mucho 14 días antes.
 */
export function planEstudio(fechaEval: string, hoy: string, nUnidades: number): DiaPlan[] {
  const dias = diasEntre(hoy, fechaEval);
  if (dias <= 0 || nUnidades <= 0) return [];
  const inicio = Math.max(0, dias - MAX_DIAS);
  const plan: DiaPlan[] = [];
  const repaso = dias - 1 - inicio; // días de repaso antes del simulacro
  for (let k = 0; k < repaso; k++) {
    const desde = Math.floor((k * nUnidades) / repaso);
    const hasta = Math.max(Math.floor(((k + 1) * nUnidades) / repaso), desde + 1);
    const unidades = Array.from({ length: Math.min(hasta, nUnidades) - desde }, (_, i) => desde + i);
    plan.push({ fecha: sumarDias(hoy, inicio + k), tipo: 'repasar', unidades });
  }
  plan.push({ fecha: sumarDias(fechaEval, -1), tipo: 'simulacro', unidades: [] });
  return plan;
}
