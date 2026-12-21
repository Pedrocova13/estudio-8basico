import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('.', import.meta.url));
const PUBLIC_DIR = resolve(RAIZ, 'public');
// data/ se pide siempre a la red (ver pwa/sw-template.js): así Classroom se actualiza sin recompilar.
const NO_PRECACHEAR = new Set(['_headers', '_redirects']);
// Fuentes: los navegadores modernos usan woff2 y el español cabe en el subconjunto latino; el resto no se guarda sin conexión.
const FUENTE_INNECESARIA = /\.(ttf|woff)$|-(cyrillic|cyrillic-ext|greek|greek-ext|vietnamese|latin-ext|hebrew)[-.]/;

function listarPublicos(dir: string): string[] {
  return readdirSync(dir).flatMap((nombre) => {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) return listarPublicos(ruta);
    const rel = relative(PUBLIC_DIR, ruta).split('\\').join('/');
    return NO_PRECACHEAR.has(rel) || rel.startsWith('data/') ? [] : [rel];
  });
}

/** Genera dist/sw.js con precache de todo el build: la app funciona offline tras la primera carga. */
function serviceWorker(): Plugin {
  return {
    name: 'estudio-service-worker',
    apply: 'build',
    generateBundle(_opciones, bundle) {
      const archivos = [...Object.keys(bundle), ...listarPublicos(PUBLIC_DIR)]
        .filter((f) => f !== 'sw.js' && f !== 'index.html' && !f.endsWith('.map') && !FUENTE_INNECESARIA.test(f))
        .sort();
      const version = createHash('sha256').update(archivos.join('|')).digest('hex').slice(0, 10);
      const precache = ['./', ...archivos.map((f) => `./${f}`)];
      const plantilla = readFileSync(resolve(RAIZ, 'pwa/sw-template.js'), 'utf8');
      const codigo = plantilla.replace('__VERSION__', version).replace('__PRECACHE__', JSON.stringify(precache));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: codigo });
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
  build: {
    target: 'es2020',
    rollupOptions: { output: { manualChunks: (id) => (id.includes('/src/contenido/') ? 'contenido' : undefined) } },
  },
});
