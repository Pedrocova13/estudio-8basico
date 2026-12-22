import { correoDelToken, firmar, leerCookie, verificar, type TokenGoogle } from '../src/lib/sesion.ts';
import { paginaLogin } from '../src/lib/paginaLogin.ts';

/** Candado de toda la app: solo entra quien inicia sesión con Google y tiene un correo permitido. Si falta configuración, no entra nadie. */
interface Env {
  GOOGLE_CLIENT_ID?: string;
  CORREOS_PERMITIDOS?: string;
  SESSION_SECRET?: string;
}

const COOKIE = 'e8s';
const DIAS = 30;
const CSP_LOGIN = "default-src 'none'; script-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/; style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/; frame-src https://accounts.google.com/gsi/; connect-src 'self' https://accounts.google.com/gsi/; img-src data: https:; base-uri 'none'; frame-ancestors 'none'";

const cabeceras = (extra: Record<string, string> = {}) => ({ 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra });
const cookie = (valor: string, maxAge: number) => `${COOKIE}=${valor}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;

export const onRequest = async (ctx: { request: Request; env: Env; next: () => Promise<Response> }): Promise<Response> => {
  const { request, env } = ctx;
  const url = new URL(request.url);
  const secreto = env.SESSION_SECRET ?? '';
  const permitidos = env.CORREOS_PERMITIDOS ?? '';
  const clientId = env.GOOGLE_CLIENT_ID ?? '';

  if (url.pathname === '/api/login' && request.method === 'POST') {
    if (!secreto || !clientId || !permitidos) return new Response('Sin configurar', { status: 503, headers: cabeceras() });
    let credencial = '';
    try {
      credencial = String(((await request.json()) as { credential?: unknown }).credential ?? '');
    } catch {
      return new Response('Solicitud inválida', { status: 400, headers: cabeceras() });
    }
    if (!credencial || credencial.length > 4096) return new Response('Solicitud inválida', { status: 400, headers: cabeceras() });
    const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credencial)}`);
    if (!r.ok) return new Response('No autorizado', { status: 401, headers: cabeceras() });
    const email = correoDelToken((await r.json()) as TokenGoogle, clientId, permitidos, Date.now() / 1000);
    if (!email) return new Response('Correo no permitido', { status: 403, headers: cabeceras() });
    const valor = await firmar(email, Date.now() + DIAS * 86_400_000, secreto);
    return new Response('ok', { status: 200, headers: cabeceras({ 'set-cookie': cookie(valor, DIAS * 86_400) }) });
  }

  if (url.pathname === '/api/salir') {
    return new Response(null, { status: 303, headers: cabeceras({ location: '/', 'set-cookie': cookie('', 0) }) });
  }

  if (url.pathname === '/privacidad.html' || url.pathname === '/privacidad') return ctx.next();

  const email = await verificar(leerCookie(request.headers.get('cookie'), COOKIE), secreto, Date.now());
  if (email) return ctx.next();

  if (request.method === 'GET' && (request.headers.get('accept') ?? '').includes('text/html')) {
    return new Response(paginaLogin(secreto && permitidos ? clientId : ''), { status: 200, headers: cabeceras({ 'content-type': 'text/html; charset=utf-8', 'content-security-policy': CSP_LOGIN }) });
  }
  return new Response('Inicia sesión', { status: 401, headers: cabeceras() });
};
