/** Sesión firmada (HMAC) y validación del token de Google. Lo usa functions/_middleware.ts, que corre en Cloudflare. */

const enc = new TextEncoder();

const aB64 = (b: Uint8Array): string => {
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const deB64 = (t: string): Uint8Array => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

const clave = (secreto: string, usos: KeyUsage[]) => crypto.subtle.importKey('raw', enc.encode(secreto), { name: 'HMAC', hash: 'SHA-256' }, false, usos);

/** Crea el valor de la cookie: carga útil en base64url + firma. `venceMs` es una fecha absoluta en milisegundos. */
export async function firmar(email: string, venceMs: number, secreto: string): Promise<string> {
  const carga = aB64(enc.encode(JSON.stringify({ e: email, x: venceMs })));
  const firma = new Uint8Array(await crypto.subtle.sign('HMAC', await clave(secreto, ['sign']), enc.encode(carga)));
  return `${carga}.${aB64(firma)}`;
}

/** Devuelve el correo si la cookie es auténtica y no venció; si no, null. */
export async function verificar(valor: string | undefined, secreto: string, ahoraMs: number): Promise<string | null> {
  if (!valor || !secreto) return null;
  const [carga, firma] = valor.split('.');
  if (!carga || !firma) return null;
  try {
    const ok = await crypto.subtle.verify('HMAC', await clave(secreto, ['verify']), deB64(firma), enc.encode(carga));
    if (!ok) return null;
    const d = JSON.parse(new TextDecoder().decode(deB64(carga))) as { e?: unknown; x?: unknown };
    return typeof d.e === 'string' && typeof d.x === 'number' && d.x > ahoraMs ? d.e : null;
  } catch {
    return null;
  }
}

export function leerCookie(cabecera: string | null, nombre: string): string | undefined {
  for (const par of (cabecera ?? '').split(';')) {
    const i = par.indexOf('=');
    if (i > 0 && par.slice(0, i).trim() === nombre) return par.slice(i + 1).trim();
  }
  return undefined;
}

/**
 * `permitidos`: lista separada por comas. «colegio.cl» o «@colegio.cl» permite todo ese dominio;
 * un correo completo («alguien@gmail.com») permite solo a esa persona.
 */
export function correoPermitido(email: string, permitidos: string): boolean {
  const e = email.trim().toLowerCase();
  const arroba = e.lastIndexOf('@');
  if (arroba < 1) return false;
  return permitidos
    .split(',')
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean)
    .some((p) => (p.includes('@') && !p.startsWith('@') ? e === p : e.endsWith(`@${p.replace(/^@/, '')}`)));
}

export interface TokenGoogle {
  aud?: string;
  iss?: string;
  email?: string;
  email_verified?: string | boolean;
  exp?: string | number;
}

/** Respuesta de https://oauth2.googleapis.com/tokeninfo: devuelve el correo si el token es para esta app y la persona está permitida. */
export function correoDelToken(t: TokenGoogle, clientId: string, permitidos: string, ahoraSeg: number): string | null {
  if (!clientId || t.aud !== clientId) return null;
  if (t.iss !== 'accounts.google.com' && t.iss !== 'https://accounts.google.com') return null;
  if (String(t.email_verified) !== 'true') return null;
  if (!(Number(t.exp) > ahoraSeg)) return null;
  if (typeof t.email !== 'string' || !correoPermitido(t.email, permitidos)) return null;
  return t.email.toLowerCase();
}
