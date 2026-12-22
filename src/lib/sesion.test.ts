import { test } from 'node:test';
import assert from 'node:assert/strict';
import { correoDelToken, correoPermitido, firmar, leerCookie, verificar } from './sesion.ts';

const SEC = 'secreto-de-prueba';

test('cookie firmada: ida y vuelta, vencida, alterada y con otro secreto', async () => {
  const v = await firmar('ana@colegio.cl', 2000, SEC);
  assert.equal(await verificar(v, SEC, 1000), 'ana@colegio.cl');
  assert.equal(await verificar(v, SEC, 2000), null);
  assert.equal(await verificar(v, 'otro', 1000), null);
  const [c, f] = v.split('.');
  const falsa = Buffer.from(JSON.stringify({ e: 'jefe@colegio.cl', x: 9e12 })).toString('base64url');
  assert.equal(await verificar(`${falsa}.${f}`, SEC, 1000), null);
  assert.equal(await verificar(`${c}.`, SEC, 1000), null);
  assert.equal(await verificar(undefined, SEC, 1000), null);
  assert.equal(await verificar('basura', SEC, 1000), null);
  assert.equal(await verificar(v, '', 1000), null);
});

test('correos permitidos: dominio, correo exacto y casos que no deben pasar', () => {
  assert.equal(correoPermitido('Ana@Colegio.cl', 'colegio.cl'), true);
  assert.equal(correoPermitido('ana@colegio.cl', '@colegio.cl'), true);
  assert.equal(correoPermitido('ana@alumnos.colegio.cl', 'colegio.cl'), false);
  assert.equal(correoPermitido('ana@malcolegio.cl', 'colegio.cl'), false);
  assert.equal(correoPermitido('ana@colegio.cl.evil.com', 'colegio.cl'), false);
  assert.equal(correoPermitido('pedro@gmail.com', 'colegio.cl, pedro@gmail.com'), true);
  assert.equal(correoPermitido('otro@gmail.com', 'colegio.cl, pedro@gmail.com'), false);
  assert.equal(correoPermitido('ana@colegio.cl', ''), false);
  assert.equal(correoPermitido('sin-arroba', 'colegio.cl'), false);
});

test('token de Google: exige app, emisor, correo verificado, vigencia y dominio', () => {
  const ok = { aud: 'cid', iss: 'https://accounts.google.com', email: 'Ana@colegio.cl', email_verified: 'true', exp: '2000' };
  assert.equal(correoDelToken(ok, 'cid', 'colegio.cl', 1000), 'ana@colegio.cl');
  assert.equal(correoDelToken({ ...ok, aud: 'otra' }, 'cid', 'colegio.cl', 1000), null);
  assert.equal(correoDelToken({ ...ok, iss: 'evil.com' }, 'cid', 'colegio.cl', 1000), null);
  assert.equal(correoDelToken({ ...ok, email_verified: 'false' }, 'cid', 'colegio.cl', 1000), null);
  assert.equal(correoDelToken({ ...ok, exp: '999' }, 'cid', 'colegio.cl', 1000), null);
  assert.equal(correoDelToken({ ...ok, email: 'x@gmail.com' }, 'cid', 'colegio.cl', 1000), null);
  assert.equal(correoDelToken(ok, '', 'colegio.cl', 1000), null);
});

test('leerCookie', () => {
  assert.equal(leerCookie('a=1; e8s=xyz; b=2', 'e8s'), 'xyz');
  assert.equal(leerCookie('a=1', 'e8s'), undefined);
  assert.equal(leerCookie(null, 'e8s'), undefined);
});
