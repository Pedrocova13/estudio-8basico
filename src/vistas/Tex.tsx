import { useEffect, useState } from 'react';

type Katex = typeof import('katex').default;
let cargando: Promise<Katex> | null = null;
/** KaTeX y su CSS se descargan solo cuando una pantalla muestra una fórmula. */
const cargar = () => (cargando ??= Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([m]) => m.default));

export function Tex({ s, bloque = false }: { s: string; bloque?: boolean }) {
  const [html, setHtml] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    cargar().then((k) => vivo && setHtml(k.renderToString(s, { displayMode: bloque, throwOnError: false, output: 'htmlAndMathml', trust: false })));
    return () => { vivo = false; };
  }, [s, bloque]);
  if (html === null) return <code className="tex-espera">{s}</code>;
  // El HTML sale de KaTeX con `trust: false` a partir de texto escrito en esta app.
  return <span className={bloque ? 'tex bloque' : 'tex'} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Texto con fórmulas entre $…$. */
export function TextoTex({ t }: { t: string }) {
  return <>{t.split('$').map((trozo, i) => (i % 2 === 1 ? <Tex key={i} s={trozo} /> : <span key={i}>{trozo}</span>))}</>;
}
