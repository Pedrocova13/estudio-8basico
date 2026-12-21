import { Icono, Pantalla } from '../ui.tsx';
import { hhmm, TOPE_DIA } from '../lib/tope.ts';

/** Pantalla que reemplaza a las de estudio cuando se llega al tope del día. */
export function Tope() {
  return (
    <Pantalla titulo="Listo por hoy" atras="#/hoy">
      <section className="tope">
        <span className="tope-icono"><Icono n="cafe" tam={34} /></span>
        <h2>Llegaste a las {hhmm(TOPE_DIA)} de estudio</h2>
        <p>
          Pasado este punto cuesta cada vez más concentrarse y lo que estudies se queda menos. Descansar también es
          parte del plan: mañana sigues con la cabeza fresca.
        </p>
        <p className="nota-texto">Las pantallas de estudio se abren de nuevo mañana. Mientras tanto puedes ver tu plan, tus notas o el calendario.</p>
        <div className="enlaces">
          <a className="btn" href="#/hoy">Volver a Hoy</a>
          <a className="btn secundario" href="#/plan">Ver el plan</a>
          <a className="btn secundario" href="#/notas">Mis notas</a>
        </div>
      </section>
    </Pantalla>
  );
}
