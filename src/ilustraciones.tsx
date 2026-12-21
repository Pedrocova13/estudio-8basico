import type { ReactElement } from 'react';

/** Ilustraciones simples hechas con formas SVG, una por asignatura. Usan el color de la materia y son decorativas (aria-hidden). */
const ESCENAS: Record<string, ReactElement> = {
  mat: (
    <>
      <path d="M12 58 L52 58 L12 18 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <rect x="12" y="50" width="8" height="8" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="92" cy="38" r="20" fill="currentColor" opacity=".18" />
      <path d="M92 38 L112 38" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <text x="62" y="30" fontSize="22" fontWeight="700" fill="currentColor">π</text>
    </>
  ),
  len: (
    <>
      <path d="M20 14 h34 a8 8 0 0 1 8 8 v36 a8 8 0 0 0 -8 -8 h-34 z" fill="currentColor" opacity=".16" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M104 14 h-34 a8 8 0 0 0 -8 8 v36 a8 8 0 0 1 8 -8 h34 z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M28 26 h24 M28 34 h24 M28 42 h18 M74 26 h22 M74 34 h22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  his: (
    <>
      <path d="M14 58 h92 M22 58 v-30 M42 58 v-30 M62 58 v-30 M82 58 v-30 M98 58 v-30" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M10 28 L60 8 L110 28 Z" fill="currentColor" opacity=".18" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
    </>
  ),
  bio: (
    <>
      <path d="M60 62 C60 40 60 30 60 14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M60 40 C40 40 30 28 32 16 C48 16 60 26 60 40 Z" fill="currentColor" opacity=".25" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M60 30 C78 30 90 20 90 8 C74 8 60 18 60 30 Z" fill="currentColor" opacity=".25" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M40 62 h40" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  qf: (
    <>
      <path d="M48 10 h24 M54 10 v18 L34 56 a6 6 0 0 0 5 9 h42 a6 6 0 0 0 5 -9 L66 28 v-18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M40 50 h40 l8 12 h-56 z" fill="currentColor" opacity=".25" />
      <circle cx="56" cy="40" r="3" fill="currentColor" />
      <circle cx="68" cy="46" r="2.5" fill="currentColor" />
    </>
  ),
  ing: (
    <>
      <path d="M16 14 h60 a8 8 0 0 1 8 8 v20 a8 8 0 0 1 -8 8 h-36 l-14 10 v-10 h-10 a8 8 0 0 1 -8 -8 v-20 a8 8 0 0 1 8 -8 z" fill="currentColor" opacity=".18" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <text x="26" y="38" fontSize="18" fontWeight="700" fill="currentColor">Hi!</text>
      <circle cx="98" cy="50" r="14" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M84 50 h28 M98 36 c-8 8 -8 20 0 28 M98 36 c8 8 8 20 0 28" fill="none" stroke="currentColor" strokeWidth="2" />
    </>
  ),
  rel: (
    <>
      <path d="M60 8 v34 M46 20 h28" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M22 62 L22 44 Q60 30 98 44 L98 62 Z" fill="currentColor" opacity=".18" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M52 62 v-10 a8 8 0 0 1 16 0 v10" fill="none" stroke="currentColor" strokeWidth="3" />
    </>
  ),
  libreta: (
    <>
      <rect x="30" y="8" width="60" height="56" rx="6" fill="currentColor" opacity=".12" stroke="currentColor" strokeWidth="3" />
      <path d="M44 24 h32 M44 34 h32 M44 44 h20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M86 56 l18 -30 l6 4 l-18 30 l-9 3 z" fill="currentColor" opacity=".3" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
    </>
  ),
};

export function Ilustracion({ id, color, alto = 64 }: { id: string; color?: string; alto?: number }) {
  return (
    <svg viewBox="0 0 120 70" height={alto} role="presentation" aria-hidden="true" focusable="false" style={{ color: color ?? 'var(--acento)', flex: 'none' }}>
      {ESCENAS[id] ?? ESCENAS.libreta}
    </svg>
  );
}
