/**
 * Respaldo automático en un archivo elegido por la persona (File System Access API: Chrome y Edge de escritorio y Android).
 * El permiso se pide con un gesto del usuario; el manejador se guarda en IndexedDB del propio navegador.
 */
interface Manejador {
  name: string;
  createWritable(): Promise<{ write(d: string): Promise<void>; close(): Promise<void> }>;
  queryPermission?(o: { mode: 'readwrite' }): Promise<PermissionState>;
  requestPermission?(o: { mode: 'readwrite' }): Promise<PermissionState>;
}

const BD = 'e8-respaldo', TABLA = 'h', CLAVE = 'archivo';

export const respaldoAutoDisponible = () => typeof window !== 'undefined' && 'showSaveFilePicker' in window;

const abrir = () =>
  new Promise<IDBDatabase>((ok, mal) => {
    const r = indexedDB.open(BD, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(TABLA);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => mal(r.error);
  });

async function guardarManejador(h: Manejador | null) {
  const db = await abrir();
  await new Promise<void>((ok, mal) => {
    const t = db.transaction(TABLA, 'readwrite');
    if (h) t.objectStore(TABLA).put(h, CLAVE);
    else t.objectStore(TABLA).delete(CLAVE);
    t.oncomplete = () => ok();
    t.onerror = () => mal(t.error);
  });
}

export async function leerManejador(): Promise<Manejador | null> {
  try {
    const db = await abrir();
    return await new Promise((ok) => {
      const r = db.transaction(TABLA).objectStore(TABLA).get(CLAVE);
      r.onsuccess = () => ok((r.result as Manejador) ?? null);
      r.onerror = () => ok(null);
    });
  } catch {
    return null;
  }
}

export async function elegirArchivo(): Promise<string | null> {
  const w = window as unknown as { showSaveFilePicker(o: object): Promise<Manejador> };
  try {
    const h = await w.showSaveFilePicker({ suggestedName: 'estudio-8-respaldo.json', types: [{ description: 'Respaldo', accept: { 'application/json': ['.json'] } }] });
    await guardarManejador(h);
    return h.name;
  } catch {
    return null; // la persona canceló
  }
}

export const olvidarArchivo = () => guardarManejador(null);

/** true si ya hay permiso de escritura; si no, `pedir` lo solicita (solo desde un clic). */
export async function permisoListo(h: Manejador, pedir = false): Promise<boolean> {
  if ((await h.queryPermission?.({ mode: 'readwrite' })) === 'granted') return true;
  return pedir && (await h.requestPermission?.({ mode: 'readwrite' })) === 'granted';
}

export async function escribirRespaldo(texto: string): Promise<boolean> {
  const h = await leerManejador();
  if (!h || !(await permisoListo(h))) return false;
  try {
    const w = await h.createWritable();
    await w.write(texto);
    await w.close();
    return true;
  } catch {
    return false;
  }
}
