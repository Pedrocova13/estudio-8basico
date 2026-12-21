/*
 * Extrae el "Trabajo de clase" de UNA clase de Google Classroom.
 * Se pega/ejecuta en la pestaña https://classroom.google.com/u/<n>/w/<idClase>/t/all ya cargada
 * (por ejemplo con la herramienta javascript_tool del navegador). Devuelve un JSON:
 *   { id, nombre, items: [{ tipo: 'tarea'|'material', titulo, tema, fecha? }] }
 * `fecha` (YYYY-MM-DD) es la entrega en las tareas y la publicación en los materiales.
 * Ver SINCRONIZAR.md.
 *
 * La parte que lee el texto (parsearLineas) es pura y tiene prueba en scripts/extraer-classroom.test.mjs.
 * La parte que abre "Ver más" y lee la página (extraer) NO se ha probado contra un Classroom en vivo.
 */
function parsearLineas(L, hoy) {
  var MES = { ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, sept: 8, oct: 9, nov: 10, dic: 11 };
  var h = new Date(+hoy.slice(0, 4), +hoy.slice(5, 7) - 1, +hoy.slice(8, 10), 12);
  var dos = function (n) { return (n < 10 ? '0' : '') + n; };
  var aISO = function (d) { return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()); };

  var DIA = 86400000;
  function fechaDe(texto) {
    var t = texto.toLowerCase();
    if (/\bhoy\b/.test(t)) return aISO(h);
    if (/\bmañana\b/.test(t)) return aISO(new Date(h.getTime() + DIA));
    var m = t.match(/(\d{1,2}) (ene|feb|mar|abr|may|jun|jul|ago|sept?|oct|nov|dic)\w*\.?(?:,? (\d{4}))?/);
    if (!m) return undefined;
    if (m[3]) return aISO(new Date(+m[3], MES[m[2]], +m[1], 12)); // Classroom muestra el año si no es el actual
    var d = new Date(h.getFullYear(), MES[m[2]], +m[1], 12);
    if (/^(publicado|entregado|cerrado)/.test(t)) {
      // Algo que ya pasó: nunca queda en el futuro.
      if (d.getTime() > h.getTime() + 7 * DIA) d.setFullYear(d.getFullYear() - 1);
    } else if (d.getTime() > h.getTime() + 150 * DIA) d.setFullYear(d.getFullYear() - 1);
    else if (d.getTime() < h.getTime() - 330 * DIA) d.setFullYear(d.getFullYear() + 1);
    return aISO(d);
  }

  var tema = 'Sin tema';
  var items = [];
  for (var i = 0; i < L.length; i++) {
    if (L[i + 1] === 'Ocultar tema') { tema = L[i]; continue; }
    // Cada publicación: icono (assignment*, book) y justo después el título. Se ignora la etiqueta
    // anterior ("Tarea"/"Material") porque cambia según el estado de la entrega.
    var tipo = /^assignment/.test(L[i]) ? 'tarea' : L[i] === 'book' ? 'material' : null;
    if (!tipo || !L[i + 1]) continue;
    var fecha;
    for (var j = i + 2; j < Math.min(L.length, i + 6) && L[j] !== 'more_vert'; j++) {
      if (/^(Fecha de entrega|Publicado|Entregado|Cerrado|Vence|Programado)/i.test(L[j]) || /^Sin fecha/i.test(L[j])) {
        fecha = fechaDe(L[j]);
        break;
      }
    }
    var item = { tipo: tipo, titulo: L[i + 1], tema: tema };
    if (fecha) item.fecha = fecha;
    items.push(item);
  }
  return items;
}

async function extraer() {
  var esperar = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  for (var k = 0; k < 6; k++) {
    var botones = Array.prototype.filter.call(document.querySelectorAll('button,[role=button],a'), function (e) {
      return e.textContent.trim() === 'Ver más';
    });
    if (!botones.length) break;
    botones.forEach(function (e) { e.click(); });
    await esperar(900);
  }
  var main = document.querySelector('main');
  if (!main || !main.innerText) throw new Error('La página de Trabajo de clase no terminó de cargar.');
  var L = main.innerText.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
  var hoy = new Date();
  var hoyISO = hoy.getFullYear() + '-' + ('0' + (hoy.getMonth() + 1)).slice(-2) + '-' + ('0' + hoy.getDate()).slice(-2);
  return JSON.stringify({
    id: (location.pathname.match(/\/w\/([^/]+)/) || [])[1],
    nombre: document.title.replace(/^Trabajo de clase de /, '').replace(/ - Classroom$/, ''),
    items: parsearLineas(L, hoyISO),
  });
}

if (typeof module !== 'undefined') module.exports = { parsearLineas };
