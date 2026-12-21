import { useEffect, useState } from 'react';
import { Icono } from './ui.tsx';
import { cancelarBloque, exportar, revisarBloqueActivo, useDatos } from './estado.ts';
import { escribirRespaldo, respaldoAutoDisponible } from './lib/respaldoAuto.ts';
import { hoyISO } from './lib/fechas.ts';

const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function avisar(texto: string) {
  try {
    navigator.vibrate?.([200, 100, 200]);
  } catch {
    /* sin vibración */
  }
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification(texto);
  } catch {
    /* algunos móviles exigen service worker */
  }
}

/** Cuenta atrás del bloque que empezaste. Al cumplirse, el bloque se marca solo. */
export function BarraBloque() {
  const d = useDatos();
  const b = d.bloqueActivo;
  const [ahora, setAhora] = useState(Date.now());
  const [cumplido, setCumplido] = useState<string | null>(null);

  useEffect(() => {
    const t = revisarBloqueActivo();
    if (t) setCumplido(t);
  }, []);

  useEffect(() => {
    if (!b) return;
    const t = setInterval(() => {
      setAhora(Date.now());
      const r = revisarBloqueActivo();
      if (r) {
        setCumplido(r);
        avisar(`Bloque cumplido: ${r}`);
      }
    }, 1000);
    return () => clearInterval(t);
  }, [b]);

  useEffect(() => {
    if (!cumplido) return;
    const t = setTimeout(() => setCumplido(null), 8000);
    return () => clearTimeout(t);
  }, [cumplido]);

  if (!b && !cumplido) return null;
  if (!b) {
    return (
      <div className="barra-bloque cumplido" role="status">
        <Icono n="trofeo" tam={20} />
        <span><strong>Bloque cumplido</strong> · {cumplido}. Descansa 5 min.</span>
        <button type="button" className="btn-icono" onClick={() => setCumplido(null)} aria-label="Cerrar aviso"><Icono n="x" tam={18} /></button>
      </div>
    );
  }
  return (
    <div className="barra-bloque" role="timer" aria-label={`Bloque en curso: ${b.titulo}. Quedan ${mmss(b.fin - ahora)}`}>
      <span className="barra-bloque-reloj">{mmss(b.fin - ahora)}</span>
      <a className="barra-bloque-titulo" href={b.href}>{b.titulo}</a>
      <button type="button" className="btn-icono" onClick={cancelarBloque} aria-label="Cancelar bloque"><Icono n="x" tam={18} /></button>
    </div>
  );
}

/** Aviso diario a la hora elegida: solo suena con la app abierta o instalada y en segundo plano del sistema. */
export function Recordatorios() {
  const d = useDatos();
  const c = d.plan.recordar;
  useEffect(() => {
    if (!c.on) return;
    const revisar = () => {
      const n = new Date();
      const hm = `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`;
      const hoy = hoyISO();
      if (hm < c.hora || localStorage.getItem('e8-recordado') === hoy) return;
      localStorage.setItem('e8-recordado', hoy);
      if (!d.actividad.includes(hoy)) avisar('Es hora de estudiar: tu plan de hoy te espera.');
    };
    revisar();
    const t = setInterval(revisar, 30_000);
    return () => clearInterval(t);
  }, [c.on, c.hora, d.actividad]);
  return null;
}

/** Escribe el respaldo automático (si la persona lo activó) unos segundos después de cada cambio. */
export function useRespaldoAuto() {
  const d = useDatos();
  useEffect(() => {
    if (!respaldoAutoDisponible()) return;
    const t = setTimeout(() => { escribirRespaldo(exportar()); }, 4000);
    return () => clearTimeout(t);
  }, [d]);
}
