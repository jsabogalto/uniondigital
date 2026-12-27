// ─────────────────────────────────────────────────────────────────────────────
// scripts/build-cursors.mjs — Convierte los cursores SVG en variables CSS
// (data URI) y las guarda en app/cursors.css.
//
// Por qué: un cursor que es un archivo aparte se descarga después del CSS y,
// al recargar, se ve un instante el cursor del sistema. Como data URI viaja
// dentro del CSS y está listo desde el primer momento.
//
// Uso:  node scripts/build-cursors.mjs
// (se ejecuta solo antes de `npm run dev` y `npm run build`: ver package.json)
// ─────────────────────────────────────────────────────────────────────────────
import { readFileSync, writeFileSync } from "node:fs";

const DIR = "public/assets/cursors";
const OUT = "app/cursors.css";

// [nombre de la variable, archivo, punto activo "x y" (en un cursor de 32×32), respaldo del sistema]
const CURSORS = [
  ["default", "cursor-default.svg", "2 0", "auto"],
  ["pointer", "cursor-pointer.svg", "2 0", "pointer"],
  ["text", "cursor-text.svg", "2 0", "text"],
  ["grab", "cursor-grab.svg", "16 16", "grab"],
  ["grabbing", "cursor-grabbing.svg", "16 16", "grabbing"],
];

function toDataUri(file) {
  let svg = readFileSync(`${DIR}/${file}`, "utf8").replace(/<\?xml[^>]*>/, "").trim();

  // Chrome falla con cursores SVG sin tamaño: si no lo tienen, se lo ponemos (32×32)
  if (!/<svg[^>]*\swidth=/.test(svg)) {
    svg = svg.replace("<svg", '<svg width="32" height="32"');
  }

  const compact = svg.replace(/\s+/g, " ").replace(/>\s+</g, "><");
  return `data:image/svg+xml,${encodeURIComponent(compact)}`;
}

const lines = CURSORS.map(
  ([name, file, hotspot, fallback]) => `  --cursor-${name}: url("${toDataUri(file)}") ${hotspot}, ${fallback};`
);

writeFileSync(
  OUT,
  `/* Archivo generado por scripts/build-cursors.mjs — no lo edites a mano */\n:root {\n${lines.join("\n")}\n}\n`
);

console.log(`✓ ${CURSORS.length} cursores escritos en ${OUT}`);