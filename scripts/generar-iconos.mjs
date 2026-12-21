// Genera los íconos PNG de la PWA sin dependencias (solo zlib de Node).
// Uso: npm run iconos  → escribe en public/icons/
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const FONDO = [0x24, 0x46, 0x6f];
const BLANCO = [0xff, 0xff, 0xff];

// Libro abierto, en un lienzo de 100 x 100.
const PAGINAS = [
  [[16, 28], [47, 35], [47, 79], [16, 72]],
  [[53, 35], [84, 28], [84, 72], [53, 79]],
];

function dentroPoligono(x, y, poligono) {
  let dentro = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const [xi, yi] = poligono[i];
    const [xj, yj] = poligono[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}

function dentroRectRedondeado(x, y, x0, y0, x1, y1, r) {
  const cx = Math.min(Math.max(x, x0 + r), x1 - r);
  const cy = Math.min(Math.max(y, y0 + r), y1 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}

function color(u, v, maskable) {
  if (!maskable && !dentroRectRedondeado(u, v, 0, 0, 100, 100, 22)) return null;
  const escala = maskable ? 0.72 : 0.9;
  const cu = 50 + (u - 50) / escala;
  const cv = 50 + (v - 50) / escala;
  return PAGINAS.some((p) => dentroPoligono(cu, cv, p)) ? BLANCO : FONDO;
}

function crc32(buf) {
  let c = ~0;
  for (const byte of buf) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(tipo, datos) {
  const largo = Buffer.alloc(4);
  largo.writeUInt32BE(datos.length);
  const cuerpo = Buffer.concat([Buffer.from(tipo, 'ascii'), datos]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(cuerpo));
  return Buffer.concat([largo, cuerpo, crc]);
}

function png(tam, maskable) {
  const MUESTRAS = 4;
  const filas = [];
  for (let y = 0; y < tam; y++) {
    const fila = Buffer.alloc(1 + tam * 4);
    for (let x = 0; x < tam; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < MUESTRAS; sy++) {
        for (let sx = 0; sx < MUESTRAS; sx++) {
          const u = ((x + (sx + 0.5) / MUESTRAS) / tam) * 100;
          const v = ((y + (sy + 0.5) / MUESTRAS) / tam) * 100;
          const c = color(u, v, maskable);
          if (c) { r += c[0]; g += c[1]; b += c[2]; a += 255; }
        }
      }
      const n = MUESTRAS * MUESTRAS;
      const cubiertas = a / 255;
      const o = 1 + x * 4;
      fila[o] = cubiertas ? Math.round(r / cubiertas) : 0;
      fila[o + 1] = cubiertas ? Math.round(g / cubiertas) : 0;
      fila[o + 2] = cubiertas ? Math.round(b / cubiertas) : 0;
      fila[o + 3] = Math.round(a / n);
    }
    filas.push(fila);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(tam, 0);
  ihdr.writeUInt32BE(tam, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(Buffer.concat(filas), { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync('public/icons', { recursive: true });
writeFileSync('public/icons/icon-192.png', png(192, false));
writeFileSync('public/icons/icon-512.png', png(512, false));
writeFileSync('public/icons/icon-maskable-512.png', png(512, true));
writeFileSync('public/icons/apple-touch-icon.png', png(180, true));
