// ─────────────────────────────────────────────────────────────────────────────
// lib/rough.js — Ayudantes de Rough.js compartidos por los componentes.
// Todo usa `seed` fijo: el dibujo sale igual en el servidor y en el navegador.
// ─────────────────────────────────────────────────────────────────────────────
import rough from "roughjs";

export const gen = rough.generator();

// Color marcador: Rough.js lo copia al relleno y luego lo reemplazamos por el real
export const FILL_MARK = "#ff00fe";

/** Separa los trazos de un dibujo de Rough en rellenos y contornos */
export function splitPaths(drawable) {
  const fills = [];
  const strokes = [];
  for (const p of gen.toPaths(drawable)) {
    if ((p.fill && p.fill !== "none") || p.stroke === FILL_MARK) fills.push(p.d);
    else strokes.push(p.d);
  }
  return { fills, strokes };
}

/** Líneas abiertas dibujadas a mano (una cadena "d" por cada línea).
 *  extra: opciones adicionales de Rough (ej. { disableMultiStroke: true } = trazo sencillo) */
export function roughLines(paths, seed = 1, strokeWidth = 3, roughness = 1, extra = {}) {
  return paths.map((d, i) =>
    gen
      .toPaths(gen.path(d, { seed: seed + i, roughness, bowing: 1, stroke: "#000", strokeWidth, ...extra }))
      .map((p) => p.d)
      .join(" ")
  );
}

/** Mancha redonda irregular (viewBox 100×100) para stickers e íconos */
export function roughBlob(seed = 5) {
  return splitPaths(
    gen.ellipse(50, 50, 90, 86, {
      seed,
      roughness: 1.4,
      stroke: "#000",
      strokeWidth: 3,
      fill: FILL_MARK,
      fillStyle: "solid",
    })
  );
}