import { useEffect, useState, type ReactNode } from 'react';
import { Ilustracion } from './ilustraciones.tsx';
import { hoyISO } from './lib/fechas.ts';
import { colorDe, nombreDe } from './lib/asignaturas.ts';

const ICONOS: Record<string, string> = {
  hoy: 'M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4M12 8a4 4 0 100 8 4 4 0 000-8z',
  calendario: 'M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z',
  estudiar: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5zM4 19a2 2 0 012-2h13',
  progreso: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  mas: 'M5 12h.01M12 12h.01M19 12h.01',
  atras: 'M15 5l-7 7 7 7',
  mas2: 'M12 5v14M5 12h14',
  ok: 'M5 12l5 5 9-10',
  x: 'M6 6l12 12M18 6L6 18',
  fuego: 'M12 3c1 3 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z',
  tarjetas: 'M4 9h12v10H4zM8 5h12v10',
  lapiz: 'M4 20l1-4L16.5 4.5a2 2 0 012.8 0l.2.2a2 2 0 010 2.8L8 19l-4 1zM14 7l3 3',
  trofeo: 'M8 4h8v5a4 4 0 01-8 0V4zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8 21h8M10 17h4',
  rayo: 'M13 3L5 13h6l-1 8 8-10h-6l1-8z',
  reloj: 'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18z',
  estrella: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z',
  candado: 'M7 11V8a5 5 0 0110 0v3M6 11h12a1 1 0 011 1v8a1 1 0 01-1 1H6a1 1 0 01-1-1v-8a1 1 0 011-1z',
  cafe: 'M5 9h11v5a4 4 0 01-4 4H9a4 4 0 01-4-4V9zM16 10h1.5a2.5 2.5 0 010 5H16M8 3v3M12 3v3',
  plan: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3',
};

export function Icono({ n, tam = 22 }: { n: keyof typeof ICONOS | string; tam?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONOS[n] ?? ''} />
    </svg>
  );
}

export function Etiqueta({ asig }: { asig: string }) {
  return (
    <span className="etiqueta" style={{ ['--c' as string]: colorDe(asig) }}>
      {nombreDe(asig)}
    </span>
  );
}

export function Pantalla({ titulo, atras, acciones, ancha, children }: { titulo: string; atras?: string; acciones?: ReactNode; ancha?: boolean; children: ReactNode }) {
  return (
    <main className={`pantalla${ancha ? ' ancha' : ''}`} id="contenido" tabIndex={-1}>
      <header className="cabecera">
        {atras && (
          <a className="btn-icono" href={atras} aria-label="Volver">
            <Icono n="atras" />
          </a>
        )}
        <h1>{titulo}</h1>
        {acciones}
      </header>
      {children}
    </main>
  );
}

export const Vacio = ({ children }: { children: ReactNode }) => (
  <div className="vacio">
    <Ilustracion id="libreta" alto={56} />
    <div>{children}</div>
  </div>
);

export function Barra({ valor, color, etiqueta = 'Progreso' }: { valor: number; color?: string; etiqueta?: string }) {
  return (
    <div className="barra" role="progressbar" aria-label={etiqueta} aria-valuenow={Math.round(valor * 100)} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${Math.round(valor * 100)}%`, background: color }} />
    </div>
  );
}

/** Ruta por hash: "#/estudiar/mat" → ["estudiar","mat"]. */
export function useRuta(): string[] {
  const leer = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [ruta, setRuta] = useState(leer);
  useEffect(() => {
    const f = () => {
      setRuta(leer());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return ruta;
}

/** La fecha de hoy: se actualiza sola a medianoche y al volver a la app. */
export function useHoy(): string {
  const [hoy, setHoy] = useState(hoyISO);
  useEffect(() => {
    const revisar = () => setHoy((h) => {
      const nuevo = hoyISO();
      return nuevo === h ? h : nuevo;
    });
    const sig = new Date();
    sig.setHours(24, 0, 1, 0);
    const t = setTimeout(revisar, sig.getTime() - Date.now());
    const f = () => document.visibilityState === 'visible' && revisar();
    document.addEventListener('visibilitychange', f);
    return () => {
      clearTimeout(t);
      document.removeEventListener('visibilitychange', f);
    };
  }, [hoy]);
  return hoy;
}
