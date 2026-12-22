const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Página de entrada con «Iniciar sesión con Google». Sin clave configurada, avisa y no deja entrar a nadie. */
export function paginaLogin(clientId: string, aviso = ''): string {
  const config = clientId
    ? `<div id="g_id_onload" data-client_id="${esc(clientId)}" data-callback="entrar" data-auto_prompt="false"></div>
       <div class="g_id_signin" data-type="standard" data-size="large" data-theme="outline" data-text="signin_with" data-locale="es" data-logo_alignment="left"></div>
       <script src="https://accounts.google.com/gsi/client" async defer></script>`
    : '<p class="aviso">El acceso todavía no está configurado. Vuelve más tarde.</p>';
  return `<!doctype html>
<html lang="es-CL"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Estudio 8° · Entrar</title><meta name="robots" content="noindex">
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f1e4;color:#1d2433;font:1rem/1.5 system-ui,'Segoe UI',sans-serif}
main{background:#fffdf6;border:1.5px solid #e2dac2;border-radius:18px;padding:28px 24px;max-width:340px;margin:16px;text-align:center}
h1{font-size:1.5rem;margin:0 0 6px;font-family:Georgia,serif}p{margin:0 0 16px;color:#565b6b}
.aviso{color:#8a2c0d}#error{color:#8a2c0d;margin-top:14px;min-height:1.5em}
.g_id_signin{display:flex;justify-content:center}
</style></head><body><main>
<h1>Estudio 8°</h1>
<p>Entra con tu correo del colegio.</p>
${config}
<p id="error" role="alert">${esc(aviso)}</p>
</main>
<script>
async function entrar(r){
  const e=document.getElementById('error');e.textContent='';
  try{
    const res=await fetch('/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({credential:r.credential})});
    if(res.ok){location.reload();return}
    e.textContent=res.status===403?'Ese correo no es del colegio. Entra con tu correo institucional.':'No se pudo entrar. Intenta de nuevo.';
  }catch(_){e.textContent='Sin conexión. Intenta de nuevo.'}
}
</script></body></html>`;
}
