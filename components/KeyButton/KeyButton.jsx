"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { gen, splitPaths, FILL_MARK } from "@/lib/rough";

/**
 * KeyButton — Botón con forma de tecla dibujada a mano (Rough.js), en 3D.
 *
 * Formas:  "enter" (tecla en L, con flecha ↵)  ·  "del" (tecla ancha)  ·  "esc" (tecla corta)
 *
 * Reposo: tecla blanca "levantada" sobre su base.
 * Hover (PC) / click / página actual: la tecla baja hasta la base,
 * se rellena de negro y el texto pasa a blanco. Al soltar, rebota.
 *
 * Props
 *  label       Texto de la tecla
 *  href        Enlace (usa next/link). Si empieza por http, abre como enlace externo
 *  shape       "enter" | "del" | "esc"
 *  active      true → se queda oprimida (ej. estás en esa página)
 *  seed        Número entero: cambia el trazo
 *  className   Ajustes (ej. "w-full sm:w-fit")
 *  ...props    onClick, target, etc.
 */

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const DEPTH = 12; // px de "altura" de la tecla
const INSET = 3; // la cara superior es un poco más angosta que la base

/* Padding por forma. El padding inferior incluye la profundidad (DEPTH) para que
   el texto quede centrado sobre la cara superior. */
const SHAPES = {
  enter: "min-w-[12rem] items-end justify-start pt-14 pb-[calc(1rem+12px)] pl-6 pr-10 text-2xl",
  del: "min-w-[8rem] items-center justify-center px-8 pt-4 pb-[calc(1rem+12px)] text-xl",
  esc: "min-w-[5.5rem] items-center justify-center px-6 pt-4 pb-[calc(1rem+12px)] text-xl",
};

/* Polígono con esquinas redondeadas (sirve para formas cóncavas como la L) */
function roundedPolygon(pts, r) {
  let d = "";
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const v1 = [p0[0] - p1[0], p0[1] - p1[1]];
    const v2 = [p2[0] - p1[0], p2[1] - p1[1]];
    const l1 = Math.hypot(...v1);
    const l2 = Math.hypot(...v2);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const a = [p1[0] + (v1[0] / l1) * rr, p1[1] + (v1[1] / l1) * rr];
    const b = [p1[0] + (v2[0] / l2) * rr, p1[1] + (v2[1] / l2) * rr];
    d += `${i === 0 ? "M" : "L"}${a[0]} ${a[1]}Q${p1[0]} ${p1[1]} ${b[0]} ${b[1]}`;
  }
  return `${d}Z`;
}

function outline(shape, x, y, w, h, r) {
  if (shape === "enter") {
    const nx = w * 0.38; // ancho del escalón de la L
    const ny = h * 0.46; // alto de la parte superior
    return roundedPolygon(
      [[x + nx, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + ny], [x + nx, y + ny]],
      r
    );
  }
  return roundedPolygon([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
}

export default function KeyButton({
  label = "Donar",
  href = "/donar",
  shape = "enter",
  active = false,
  seed = 7,
  className = "",
  ...props
}) {
  const ref = useRef(null);
  const [size, setSize] = useState(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const drawing = useMemo(() => {
    if (!size) return null;
    const pad = 4;
    const { w, h } = size;
    const faceH = h - DEPTH - pad * 2;
    const r = shape === "enter" ? 16 : 14;
    const opts = { seed, roughness: 1.1, bowing: 1, strokeWidth: 2.2, stroke: "#000", fill: FILL_MARK, fillStyle: "solid" };

    // Base (lateral de la tecla): la forma completa, desplazada hacia abajo
    const base = splitPaths(gen.path(outline(shape, pad, pad + DEPTH, w - pad * 2, faceH, r), opts));

    // Aristas verticales que unen la cara superior con la base (sensación 3D)
    const yb = pad + faceH;
    const edges = [pad + 2, w - pad - 2].flatMap((x) =>
      gen
        .toPaths(gen.line(x, yb - r * 0.6, x, yb + DEPTH - 2, { seed, roughness: 0.8, strokeWidth: 2.2, disableMultiStroke: true }))
        .map((p) => p.d)
    );

    // Cara superior (un poco más angosta)
    const face = splitPaths(
      gen.path(outline(shape, pad + INSET, pad, w - (pad + INSET) * 2, faceH, r), { ...opts, seed: seed + 1 })
    );

    return { base, edges, face };
  }, [size, shape, seed]);

  const isExternal = /^https?:\/\//.test(href);
  const Tag = isExternal ? "a" : Link;
  const extra = isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {};

  // Movimiento al oprimir: baja rápido, al soltar sube con rebote
  const press =
    "transition-[translate,scale,color] duration-250 ease-[cubic-bezier(0.3,0.7,0.4,1.5)] " +
    "group-hover:translate-y-[12px] group-hover:duration-100 group-hover:ease-out " +
    "group-active:translate-y-[12px] group-active:scale-[0.985] group-active:duration-75 " +
    "group-aria-[current=page]:translate-y-[12px]";

  return (
    <Tag
      ref={ref}
      href={href}
      aria-current={active ? "page" : undefined}
      className={`group relative isolate inline-flex leading-none font-bold text-black select-none
        [--key-fill:#fff] hover:[--key-fill:#000] active:[--key-fill:#000] aria-[current=page]:[--key-fill:#000]
        ${SHAPES[shape] ?? SHAPES.del} ${className}`}
      {...extra}
      {...props}
    >
      {/* Base + aristas: lo que se ve debajo de la tecla.
          Los <svg> siempre existen (vacíos hasta medir): React nunca inserta ni quita
          nodos, lo que evita errores con GSAP pin y otras librerías. */}
      <svg
        aria-hidden="true"
        width={size?.w ?? 0}
        height={size?.h ?? 0}
        viewBox={`0 0 ${size?.w || 1} ${size?.h || 1}`}
        className="pointer-events-none absolute inset-0 -z-10 overflow-visible"
      >
        {drawing?.base.fills.map((d, i) => (
          <path key={`bf${i}`} d={d} fill="#fff" />
        ))}
        {drawing &&
          [...drawing.base.strokes, ...drawing.edges].map((d, i) => (
            <path key={`bs${i}`} d={d} fill="none" stroke="#000" strokeWidth={2.2} strokeLinecap="round" />
          ))}
      </svg>

      {/* Cara superior: baja al oprimir y se rellena de negro */}
      <svg
        aria-hidden="true"
        width={size?.w ?? 0}
        height={size?.h ?? 0}
        viewBox={`0 0 ${size?.w || 1} ${size?.h || 1}`}
        className={`pointer-events-none absolute inset-0 -z-10 overflow-visible ${press}`}
      >
        {drawing?.face.fills.map((d, i) => (
          <path key={`ff${i}`} d={d} className="transition-[fill] duration-150" style={{ fill: "var(--key-fill)" }} />
        ))}
        {drawing?.face.strokes.map((d, i) => (
          <path key={`fs${i}`} d={d} fill="none" stroke="#000" strokeWidth={2.2} strokeLinecap="round" />
        ))}
      </svg>

      {/* Antes de medir (HTML del servidor): tecla plana. Después solo se oculta */}
      <span
        aria-hidden="true"
        className={`absolute inset-0 -z-10 rounded-2xl border-2 border-black bg-white ${drawing ? "hidden" : ""}`}
      />

      {/* Flecha ↵ de la tecla Enter, en la parte superior derecha */}
      {shape === "enter" && (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className={`absolute top-4 right-6 size-7 ${press} group-hover:text-white group-active:text-white group-aria-[current=page]:text-white`}
        >
          <path d="M18 5V12C18 13.2 17.2 14 16 14H6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M10 10L6 14L10 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}

      <span className={`${press} group-hover:text-white group-active:text-white group-aria-[current=page]:text-white`}>
        {label}
      </span>
    </Tag>
  );
}