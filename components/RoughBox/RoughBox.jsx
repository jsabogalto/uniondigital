"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import rough from "roughjs";

/**
 * RoughBox — Contenedor con fondo y borde "dibujados a mano" con Rough.js.
 *
 * Mide su propio tamaño y dibuja detrás del contenido un rectángulo redondeado
 * irregular. Se redibuja si cambia el tamaño (responsive). Con `seed` fijo el
 * trazo es siempre el mismo: no "tiembla" entre renders ni recargas.
 *
 * Props
 *  as           Etiqueta HTML ("div", "section", "article"...)
 *  fill         Color de fondo: hex o variable CSS ("var(--color-coral)")
 *  stroke       Color del borde ("none" = sin borde)
 *  strokeWidth  Grosor del borde
 *  roughness    Irregularidad del trazo (0 = recto, 1.5 = a mano, 3 = muy suelto)
 *  bowing       Curvatura de las líneas largas
 *  fillStyle    "solid" | "hachure" | "zigzag" | "cross-hatch" | "dots"
 *  hachureGap   Separación de las rayas (estilos de rayado)
 *  radius       Radio de las esquinas en px
 *  bleed        px que el dibujo se sale por los lados (bandas a todo el ancho)
 *  seed         Número entero: cambia la "mano" del dibujo
 */

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const generator = rough.generator();

// Colores marcadores: Rough.js los copia a cada trazo y luego los cambiamos
// por los reales vía `style` (así funcionan las variables CSS).
const FILL_MARK = "#ff00fe";
const STROKE_MARK = "#000001";

function roundedRectPath(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  return (
    `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}` +
    `V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}` +
    `H${x + r}Q${x} ${y + h} ${x} ${y + h - r}` +
    `V${y + r}Q${x} ${y} ${x + r} ${y}Z`
  );
}

export default function RoughBox({
  as: Tag = "div",
  fill = "transparent",
  stroke = "#000",
  strokeWidth = 2.5,
  roughness = 1.6,
  bowing = 1.2,
  fillStyle = "solid",
  hachureGap = 8,
  radius = 28,
  bleed = 0,
  seed = 7,
  className = "",
  style,
  children,
  ...rest
}) {
  const ref = useRef(null);
  const [size, setSize] = useState(null);

  // Medir y volver a medir cuando cambie el tamaño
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

  const paths = useMemo(() => {
    if (!size || size.w === 0 || size.h === 0) return null;

    // Margen interno para que el trazo irregular no se corte
    const pad = strokeWidth + roughness * 2;
    const x = pad - bleed;
    const y = pad;
    const w = size.w - pad * 2 + bleed * 2;
    const h = size.h - pad * 2;

    const hasFill = fill && fill !== "transparent" && fill !== "none";
    const hasStroke = stroke && stroke !== "none";

    const drawable = generator.path(roundedRectPath(x, y, w, h, radius), {
      seed,
      roughness,
      bowing,
      fillStyle,
      hachureGap,
      fill: hasFill ? FILL_MARK : undefined,
      stroke: hasStroke ? STROKE_MARK : "none",
      strokeWidth,
      fillWeight: strokeWidth * 0.8,
      disableMultiStroke: false,
    });

    return generator.toPaths(drawable).map((p) => {
      const isFillShape = p.fill && p.fill !== "none";
      const isFillLine = p.stroke === FILL_MARK; // rayado (hachure, zigzag...)
      return {
        d: p.d,
        style: isFillShape
          ? { fill, stroke: "none" }
          : {
              fill: "none",
              stroke: isFillLine ? fill : stroke,
              strokeWidth: p.strokeWidth,
              strokeLinecap: "round",
              strokeLinejoin: "round",
            },
      };
    });
  }, [size, fill, stroke, strokeWidth, roughness, bowing, fillStyle, hachureGap, radius, bleed, seed]);

  return (
    <Tag
      ref={ref}
      className={`relative isolate ${className}`}
      // Antes de medir (HTML del servidor) se muestra un fondo plano del mismo color
      style={paths ? style : { background: fill, borderRadius: radius, ...style }}
      {...rest}
    >
      {/* El <svg> siempre existe (aunque esté vacío): así React nunca inserta ni
          quita nodos al medir, lo que evita errores con GSAP pin y otras librerías */}
      <svg
        aria-hidden="true"
        focusable="false"
        width={size?.w ?? 0}
        height={size?.h ?? 0}
        viewBox={`0 0 ${size?.w || 1} ${size?.h || 1}`}
        className="pointer-events-none absolute inset-0 -z-10 overflow-visible"
      >
        {paths?.map((p, i) => (
          <path key={i} d={p.d} style={p.style} />
        ))}
      </svg>
      {children}
    </Tag>
  );
}