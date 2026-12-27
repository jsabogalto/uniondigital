"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";

/* ── Efecto 3D ────────────────────────────────────────────────────────────────
   Una tecla dibujada con una sola línea: la cara de arriba, la base detrás y tres
   aristas cortas que las unen. Al oprimir, la cara baja toda la profundidad, las
   aristas se encogen con ella y queda apoyada en la base.
   Profundidad: 6px a la derecha, 8px hacia abajo (si la cambias, cambia también
   PRESS y los márgenes mr-[6px] mb-[8px] del enlace). */
const DEPTH = { x: 6, y: 8 };
const STROKE = 2.4;

/* Movimiento del botón al oprimirse (hover en PC, click/tap y página actual).
   Baja rápido (100ms) y al soltar rebota un poco al subir (curva con sobrepaso). */
const TIMING =
  "duration-250 ease-[cubic-bezier(0.3,0.7,0.4,1.5)] group-hover:duration-100 group-hover:ease-out group-active:duration-75";

const PRESS =
  "group-hover:translate-x-[6px] group-hover:translate-y-[8px] " +
  "group-active:translate-x-[6px] group-active:translate-y-[8px] group-active:scale-[0.98] " +
  "group-aria-[current=page]:translate-x-[6px] group-aria-[current=page]:translate-y-[8px]";

/* Las aristas se encogen hacia la base mientras la cara baja */
const EDGE =
  "origin-bottom-right [transform-box:fill-box] group-hover:scale-0 group-active:scale-0 group-aria-[current=page]:scale-0";

/* Tamaños: "md" para la barra de escritorio, "lg" para el menú móvil,
   "sm" para formularios y "card" para tarjetas con ícono */
const SIZES = {
  sm: "min-h-12 px-6 py-3 text-base",
  card: "px-5 py-6 lg:py-9",
  md: "px-5 py-5 text-xl",
  lg: "px-5 py-5 text-xl",
};

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* ── Dibujo ───────────────────────────────────────────────────────────────────
   Rectángulo redondeado de un solo trazo, con esquinas y lados apenas desiguales.
   Devuelve el trazo y dónde nacen las aristas. */
function drawKey(w, h, seed, roughness) {
  let s = seed * 7919 + 17;
  const jitter = (amount) => {
    s = (s * 16807) % 2147483647;
    return ((s / 2147483647) * 2 - 1) * amount * roughness;
  };

  const m = STROKE / 2;
  const radius = Math.min(18, h * 0.3);
  // Esquinas en orden: arriba-izq, arriba-der, abajo-der, abajo-izq
  const corners = [[m, m], [w - m, m], [w - m, h - m], [m, h - m]].map(([x, y]) => ({
    x: x + (x < w / 2 ? 1 : -1) * Math.abs(jitter(1)),
    y: y + (y < h / 2 ? 1 : -1) * Math.abs(jitter(1)),
    r: radius * (1 + jitter(0.14)),
  }));

  // Punto a distancia r de una esquina, en dirección a otra
  const towards = (a, b, r = a.r) => {
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    return [a.x + ((b.x - a.x) * r) / d, a.y + ((b.y - a.y) * r) / d];
  };
  const f = (p) => p.map((n) => n.toFixed(2)).join(" ");

  const points = [];
  let path = "";
  corners.forEach((c, i) => {
    const prev = corners[(i + 3) % 4];
    const next = corners[(i + 1) % 4];
    const start = towards(c, prev);
    const end = towards(c, next);
    const c1 = towards(c, prev, c.r * 0.42);
    const c2 = towards(c, next, c.r * 0.42);
    const nextStart = towards(next, c);
    const mid = [(end[0] + nextStart[0]) / 2 + jitter(0.7), (end[1] + nextStart[1]) / 2 + jitter(0.7)];
    path += `${i ? "" : `M${f(start)}`}C${f(c1)} ${f(c2)} ${f(end)}Q${f(mid)} ${f(nextStart)}`;
    for (let t = 0; t <= 1; t += 0.05) {
      const u = 1 - t;
      points.push([0, 1].map((k) => u ** 3 * start[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t ** 3 * end[k]));
    }
  });
  path += "Z";

  // Aristas: los dos bordes que tocan la diagonal y la esquina de abajo a la derecha
  const extreme = (score) => points.reduce((a, b) => (score(b) > score(a) ? b : a));
  const side = ([x, y]) => x * DEPTH.y - y * DEPTH.x;
  const edges = [extreme(side), extreme((p) => -side(p)), extreme(([x, y]) => x + y)];

  return { path, edges: edges.map((p) => `M${f(p)}l${DEPTH.x} ${DEPTH.y}`) };
}

/**
 * DonateButton — Tecla dibujada a mano, de una sola línea.
 *
 * Reposo: cara blanca con contorno negro, "flotando" sobre su base (3D).
 * Hover (PC) / click / página actual: la cara se hunde hasta la base,
 * se rellena de negro y el texto pasa a blanco. Al soltar, rebota.
 *
 * Como enlace:  <DonateButton href="/donar" label="Donar" />
 * Como botón:   <DonateButton as="button" onClick={...}>Siguiente</DonateButton>
 *
 * Props
 *  href, label, active   Igual que antes
 *  as                    "link" (por defecto) | "button" (type="submit" para enviar)
 *  children              Contenido propio (ícono + texto); si no hay, usa label
 *  fill, color           Color de la cara y del texto en reposo
 *  pressedFill,          Color de la cara y del texto al oprimir
 *  pressedColor
 *  size                  "sm" | "md" | "lg" | "card"
 *  contentClassName      Clases del contenido (p. ej. flex para ícono + texto)
 *  seed                  Número entero: cambia la forma del trazo
 *  roughness             Irregularidad del trazo (1.2 por defecto; 0 = recto)
 *  className, ...props   onClick, disabled, etc.
 */
export default function DonateButton({
  as = "link",
  children,
  fill = "#fff",
  color = "#000",
  pressedFill = "#000",
  pressedColor = "#fff",
  contentClassName = "",
  style,
  href = "/donar",
  label = "Donar computadores",
  active = false,
  size = "md",
  seed = 9,
  roughness = 1.2,
  className = "",
  ...props
}) {
  const faceRef = useRef(null);
  const [box, setBox] = useState(null);

  // El dibujo se ajusta al tamaño real del botón
  useIsoLayoutEffect(() => {
    const el = faceRef.current;
    const measure = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (w && h) setBox((b) => (b?.w === w && b?.h === h ? b : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const key = box && drawKey(box.w, box.h, seed, roughness);
  const Tag = as === "button" ? "button" : Link;
  const tagProps = as === "button" ? { type: "button" } : { href, "aria-current": active ? "page" : undefined };
  const line = { stroke: "#000", strokeWidth: STROKE, strokeLinecap: "round", strokeLinejoin: "round" };

  return (
    <Tag
      {...tagProps}
      data-cursor="click"
      style={{ "--face": fill, "--ink": color, "--face-on": pressedFill, "--ink-on": pressedColor, ...style }}
      className={`group relative isolate mr-[6px] mb-[8px] inline-flex items-center justify-center leading-none font-semibold select-none disabled:pointer-events-none disabled:opacity-60
        [--btn-fill:var(--face)] hover:[--btn-fill:var(--face-on)] active:[--btn-fill:var(--face-on)] aria-[current=page]:[--btn-fill:var(--face-on)]
        ${SIZES[size]} ${className}`}
      {...props}
    >
      {/* Base de la tecla + aristas: quedan quietas detrás de la cara */}
      {key && (
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible">
          <path d={key.path} transform={`translate(${DEPTH.x} ${DEPTH.y})`} fill="#fff" {...line} />
          {key.edges.map((d) => (
            <path key={d} d={d} fill="none" vectorEffect="non-scaling-stroke" className={`transition-transform ${TIMING} ${EDGE}`} {...line} />
          ))}
        </svg>
      )}

      {/* Cara: relleno (var --btn-fill) + contorno; baja al oprimirla.
          Mientras se mide (primer instante), un borde normal ocupa su lugar */}
      <div
        ref={faceRef}
        aria-hidden="true"
        className={`absolute inset-0 -z-10 transition-transform ${TIMING} ${PRESS} ${
          key ? "" : "rounded-[18px] border-[2.4px] border-black bg-(--btn-fill)"
        }`}
      >
        {key && (
          <svg className="block size-full overflow-visible">
            <path d={key.path} fill="var(--btn-fill)" className="transition-[fill] duration-150" {...line} />
          </svg>
        )}
      </div>

      {/* Texto: baja con el botón y se vuelve blanco */}
      <span
        className={`text-(--ink) transition-[translate,scale,color] ${TIMING} ${PRESS} group-hover:text-(--ink-on) group-active:text-(--ink-on) group-aria-[current=page]:text-(--ink-on) ${contentClassName}`}
      >
        {children ?? label}
      </span>
    </Tag>
  );
}