import { useEffect, useRef, useState } from 'react';
import { Pantalla } from '../ui.tsx';
import { registrarRespuesta } from '../estado.ts';
import { LISTENINGS, PRONUNCIACION, type Listening as L } from '../contenido/listening.ts';
import { respuestaCorrecta } from '../lib/huecos.ts';

const hayVoz = () => typeof speechSynthesis !== 'undefined';

function vozIngles(): SpeechSynthesisVoice | undefined {
  const v = speechSynthesis.getVoices().filter((x) => x.lang.toLowerCase().startsWith('en'));
  return v.find((x) => x.lang.toLowerCase().replace('_', '-') === 'en-gb') ?? v[0];
}

/** Lee un texto en voz alta (inglés británico si el dispositivo lo tiene). */
function decir(texto: string, velocidad: number, alTerminar?: () => void) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  const v = vozIngles();
  if (v) u.voice = v;
  u.lang = v?.lang ?? 'en-GB';
  u.rate = velocidad;
  u.onend = () => alTerminar?.();
  speechSynthesis.speak(u);
}

const ALT = (r: string) => r.split('|');

function UnListening({ l, volver }: { l: L; volver: () => void }) {
  const [vel, setVel] = useState(0.9);
  const [oidas, setOidas] = useState(0);
  const [sonando, setSonando] = useState(false);
  const [resp, setResp] = useState<(string | number | null)[]>(() => l.q.map(() => null));
  const [fin, setFin] = useState(false);
  const [audioPropio, setAudioPropio] = useState<string | null>(null);
  const url = useRef<string | null>(null);
  useEffect(() => () => { if (hayVoz()) speechSynthesis.cancel(); if (url.current) URL.revokeObjectURL(url.current); }, []);

  const buena = (k: number) => {
    const q = l.q[k], r = resp[k];
    if (r === null) return false;
    return q.tipo === 'mc' ? r === q.correcta : ALT(q.respuesta).some((x) => respuestaCorrecta(String(r), x));
  };
  const aciertos = l.q.filter((_, k) => buena(k)).length;
  const escuchar = () => {
    if (oidas >= 2 || sonando) return;
    setSonando(true);
    setOidas((n) => n + 1);
    decir(l.guion, vel, () => setSonando(false));
  };
  const entregar = () => {
    setFin(true);
    l.q.forEach((_, k) => registrarRespuesta(`${l.id}|${k}`, buena(k), true));
  };

  return (
    <Pantalla titulo={l.titulo} atras="#/herramientas/listening">
      <p className="mini">{l.tipo} · se escucha 2 veces, como en el examen</p>
      {hayVoz() ? (
        <section className="tarjeta">
          <div className="fila">
            <button className="btn" onClick={escuchar} disabled={oidas >= 2 || sonando}>{sonando ? 'Escuchando…' : oidas === 0 ? 'Escuchar (1.ª vez)' : oidas === 1 ? 'Escuchar (2.ª vez)' : 'Ya escuchaste 2 veces'}</button>
            {sonando && <button className="btn secundario" onClick={() => { speechSynthesis.cancel(); setSonando(false); }}>Detener</button>}
          </div>
          <label className="deslizador"><span>Velocidad de la voz: {vel.toFixed(2)}×</span>
            <input type="range" min={0.6} max={1.1} step={0.05} value={vel} onChange={(e) => setVel(Number(e.target.value))} />
          </label>
          <p className="mini">La voz la pone tu dispositivo ({vozIngles()?.name ?? 'no se encontró una voz en inglés; se usará la predeterminada'}).</p>
        </section>
      ) : (
        <p className="nota-texto">Este navegador no tiene síntesis de voz. Puedes leer el texto al final o cargar un audio propio.</p>
      )}
      <details>
        <summary>Usar un audio mío (por ejemplo, el CD del libro)</summary>
        <p className="nota-texto">Los audios del libro son de su editorial y no vienen en la app. Si los tienes como archivo, cárgalos aquí: se reproducen solo en tu dispositivo y no se suben a ningún lado.</p>
        <input type="file" accept="audio/*" aria-label="Archivo de audio" onChange={(e) => {
          const f = e.target.files?.[0];
          if (url.current) URL.revokeObjectURL(url.current);
          url.current = f ? URL.createObjectURL(f) : null;
          setAudioPropio(url.current);
        }} />
        {audioPropio && <audio controls src={audioPropio} />}
      </details>
      <section className="tarjeta">
        {l.q.map((q, k) => (
          <div key={k} className="desarrollo">
            <strong>{k + 1}. {q.enunciado}</strong>
            {q.tipo === 'mc' ? (
              <div className="opciones" role="radiogroup" aria-label={q.enunciado}>
                {q.opciones.map((o, j) => (
                  <button key={j} role="radio" aria-checked={resp[k] === j} className={`opcion${resp[k] === j ? ' elegida' : ''}${fin && j === q.correcta ? ' correcta' : ''}${fin && resp[k] === j && j !== q.correcta ? ' incorrecta' : ''}`} disabled={fin} onClick={() => setResp((r) => r.map((v, i) => (i === k ? j : v)))}>
                    <span className="letra">{'ABC'[j]}</span>{o}
                  </button>
                ))}
              </div>
            ) : (
              <>
                <input className="campo" aria-label={q.enunciado} value={(resp[k] as string) ?? ''} disabled={fin} autoComplete="off" autoCapitalize="none" onChange={(e) => setResp((r) => r.map((v, i) => (i === k ? e.target.value : v)))} />
                {fin && <p className={buena(k) ? 'ok' : 'mal'}>{buena(k) ? 'Correcto.' : `Respuesta: ${ALT(q.respuesta)[0]}`}</p>}
              </>
            )}
          </div>
        ))}
        {!fin ? <button className="btn ancho" onClick={entregar}>Entregar</button> : <p role="status" className="gigante" style={{ fontSize: '2rem' }}>{aciertos}/{l.q.length}</p>}
      </section>
      {fin && (
        <section className="tarjeta">
          <h2>Transcripción</h2>
          <p lang="en">{l.guion}</p>
          <div className="fila"><button className="btn secundario" onClick={volver}>Otro listening</button></div>
        </section>
      )}
    </Pantalla>
  );
}

type SR = { lang: string; interimResults: boolean; maxAlternatives: number; start(): void; onresult: ((e: { results: { 0: { 0: { transcript: string } } } }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null };

/** Pronunciación: escuchas la palabra y, si el navegador lo permite, la dices tú y se compara. */
export function Pronunciacion() {
  const Reconocedor = (window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => SR }).webkitSpeechRecognition;
  const [estado, setEstado] = useState<Record<string, string>>({});
  const [escuchando, setEscuchando] = useState<string | null>(null);
  const hablar = (w: string) => hayVoz() && decir(w, 0.8);
  const probar = (w: string) => {
    if (!Reconocedor) return;
    const r = new Reconocedor();
    r.lang = 'en-GB';
    r.interimResults = false;
    r.maxAlternatives = 1;
    setEscuchando(w);
    r.onresult = (e) => {
      const dicho = e.results[0][0].transcript;
      setEstado((s) => ({ ...s, [w]: respuestaCorrecta(dicho, w) ? 'Bien: se entendió «' + dicho + '».' : 'Se entendió «' + dicho + '». Escucha otra vez e intenta de nuevo.' }));
      registrarRespuesta(`pron|${w}`, respuestaCorrecta(dicho, w), true);
    };
    r.onerror = () => setEstado((s) => ({ ...s, [w]: 'No pude escucharte (¿permiso del micrófono?).' }));
    r.onend = () => setEscuchando(null);
    r.start();
  };
  return (
    <Pantalla titulo="Pronunciación" atras="#/herramientas">
      <p className="nota-texto">Toca «Escuchar» para oír la palabra{Reconocedor ? ' y «Decirla» para comprobar tu pronunciación (usa el micrófono; el reconocimiento lo hace tu navegador y puede enviar el audio a su servicio de voz).' : '. Este navegador no tiene reconocimiento de voz, así que solo puedes escuchar y repetir.'}</p>
      <ul className="tarjetas-lista">
        {PRONUNCIACION.map(([w, es]) => (
          <li key={w} className="tarjeta">
            <div className="fila entre"><div><strong lang="en">{w}</strong><span className="mini">{es}</span></div>
              <div className="fila">
                <button className="btn chico secundario" onClick={() => hablar(w)} disabled={!hayVoz()}>Escuchar</button>
                {Reconocedor && <button className="btn chico" onClick={() => probar(w)} disabled={escuchando !== null}>{escuchando === w ? 'Te escucho…' : 'Decirla'}</button>}
              </div></div>
            {estado[w] && <p className="nota-texto" role="status">{estado[w]}</p>}
          </li>
        ))}
      </ul>
    </Pantalla>
  );
}

export function ListeningLista({ id }: { id?: string }) {
  const l = LISTENINGS.find((x) => x.id === id);
  if (l) return <UnListening key={l.id} l={l} volver={() => { location.hash = '#/herramientas/listening'; }} />;
  return (
    <Pantalla titulo="Listening (estilo Cambridge)" atras="#/herramientas">
      <p className="nota-texto">Textos originales con el formato de los exámenes Cambridge de nivel B1: opción múltiple y completar con una palabra o número. No incluyen el audio del libro del colegio (derechos de su editorial); aquí lee la voz de tu dispositivo.</p>
      <ul className="tarjetas-lista">
        {LISTENINGS.map((x) => <li key={x.id}><a className="tarjeta enlace" href={`#/herramientas/listening/${x.id}`}><strong>{x.titulo}</strong><span className="mini">{x.tipo} · {x.q.length} preguntas</span></a></li>)}
      </ul>
    </Pantalla>
  );
}
