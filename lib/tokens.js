// ─────────────────────────────────────────────────────────────────────────────
// lib/tokens.js — Tokens del sistema de diseño para JavaScript.
//
// Rough.js y GSAP necesitan valores en JS (no pueden leer clases de Tailwind).
// Estos valores son los MISMOS que los de app/globals.css y DESIGN.md:
// si cambias uno, cambia los otros.
// ─────────────────────────────────────────────────────────────────────────────

/* ── Colores (hex) ─────────────────────────────────────────────────────────── */
export const COLORS = {
  papel: "#f7f4ee",
  perla: "#fbfaf6",
  blanco: "#ffffff",
  concreto: "#e6e2d9",
  tinta: "#1a1a1a",
  tintaSuave: "#4d4d4d",
  tintaTenue: "#6d6868", // solo sobre papel, perla o blanco

  // Acentos de trazo: solo subrayados y garabatos
  coral: "#e0505a",
  ambar: "#ffba09",

  cielo: { 50: "#f0f6ff", 100: "#dceaff", 200: "#bcd6ff" },
  rosa: { 50: "#fff1f4", 100: "#ffdfe7", 200: "#ffc2d1" },
  sol: { 50: "#fffaeb", 100: "#fff0c2", 200: "#ffe08a" },
  menta: { 50: "#effbf5", 100: "#d6f5e6", 200: "#b3ebd0" },
};

/* Fondos para stickers, en orden: así nunca quedan dos iguales seguidos */
export const STICKER_BGS = [
  COLORS.sol[200],
  COLORS.cielo[200],
  COLORS.menta[200],
  COLORS.rosa[200],
];

/* ── Trazos dibujados a mano (props para RoughBox) ───────────────────────────
   Radios = niveles de DESIGN.md §5: tarjeta 24 · panel e imagen 40 · píldora 999 */
export const ROUGH = {
  // Panel de sección (Hero, bloques de color)
  panel: { stroke: COLORS.tinta, strokeWidth: 2.5, roughness: 1.6, radius: 40 },
  // Tarjeta de contenido (servicios, cifras)
  card: { stroke: COLORS.tinta, strokeWidth: 2.2, roughness: 1.4, radius: 24 },
  // Marco de foto
  frame: { fill: "none", stroke: COLORS.tinta, strokeWidth: 2.5, roughness: 1.4, radius: 40 },
  // Píldoras y badges
  pill: { stroke: COLORS.tinta, strokeWidth: 1.8, roughness: 1.1, bowing: 0.8, radius: 999 },
};

/* ── Animación (GSAP) ──────────────────────────────────────────────────────────
   Guía: TODO el sitio usa estas duraciones y curvas. Así las animaciones se
   sienten parte de lo mismo, aunque estén en componentes distintos. */
export const MOTION = {
  // Duraciones en segundos
  dur: {
    fast: 0.15, // hover y colores
    base: 0.35, // salidas y cambios pequeños
    enter: 0.7, // entrada de tarjetas y textos
    pop: 1.2, // stickers que brotan (rebote elástico)
    draw: 1.4, // líneas que se dibujan
  },

  // Curvas
  ease: {
    out: "power3.out", // entradas
    in: "power3.in", // salidas
    inOut: "power2.inOut", // líneas que se dibujan
    pop: "elastic.out(1, 0.45)", // burbuja
    soft: "expo.out", // carruseles y movimientos largos
  },

  // Separación entre elementos de un grupo (segundos)
  stagger: { tight: 0.06, base: 0.1, loose: 0.15 },

  // ScrollTrigger: cuándo empieza una animación de entrada
  scroll: { start: "top 80%", once: true },

  // Lenis (scroll suave)
  lenis: { lerp: 0.1, wheelMultiplier: 1, smoothWheel: true },
};

/* Presets listos para gsap.fromTo(el, PRESET.from, PRESET.to) */
export const PRESETS = {
  // Sticker que brota como burbuja
  pop: {
    from: { autoAlpha: 0, scale: 0, rotation: -25 },
    to: {
      autoAlpha: 1,
      scale: 1,
      rotation: 0,
      duration: MOTION.dur.pop,
      ease: MOTION.ease.pop,
      transformOrigin: "50% 60%",
    },
  },
  // Tarjeta o bloque de texto que sube
  rise: {
    from: { autoAlpha: 0, y: 40 },
    to: { autoAlpha: 1, y: 0, duration: MOTION.dur.enter, ease: MOTION.ease.out },
  },
};