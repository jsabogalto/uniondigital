"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/* ─────────────────────────────────────────────────────────────────────────────
   CajaDibujada — caja con borde hecho a mano de UNA sola línea.
   Mismo trazo limpio que DonateButton; se usa igual que RoughBox.

   Props
     as            Etiqueta: "div", "label", "button"…
     fill, stroke  Relleno y color de la línea
     strokeWidth   Grosor de la línea
     radius        Radio de las esquinas
     roughness     Irregularidad (0 = recto)
     seed          Número entero: cambia la forma del trazo
───────────────────────────────────────────────────────────────────────────── */

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function dibujar(w, h, { seed, radius, roughness, strokeWidth }) {
  let s = seed * 7919 + 17;
  const azar = (cantidad) => {
    s = (s * 16807) % 2147483647;
    return ((s / 2147483647) * 2 - 1) * cantidad * roughness;
  };
  const m = strokeWidth / 2;
  const r = Math.min(radius, h / 2.4);
  // Esquinas: arriba-izq, arriba-der, abajo-der, abajo-izq
  const esquinas = [[m, m], [w - m, m], [w - m, h - m], [m, h - m]].map(([x, y]) => ({
    x: x + (x < w / 2 ? 1 : -1) * Math.abs(azar(1)),
    y: y + (y < h / 2 ? 1 : -1) * Math.abs(azar(1)),
    r: r * (1 + azar(0.12)),
  }));
  const hacia = (a, b, d) => {
    const largo = Math.hypot(b.x - a.x, b.y - a.y);
    return [a.x + ((b.x - a.x) * d) / largo, a.y + ((b.y - a.y) * d) / largo];
  };
  const p = (punto) => punto.map((n) => n.toFixed(2)).join(" ");

  return (
    esquinas
      .map((c, i) => {
        const previa = esquinas[(i + 3) % 4];
        const sig = esquinas[(i + 1) % 4];
        const fin = hacia(c, sig, c.r);
        const inicioSig = hacia(sig, c, sig.r);
        const medio = [(fin[0] + inicioSig[0]) / 2 + azar(0.7), (fin[1] + inicioSig[1]) / 2 + azar(0.7)];
        return (
          (i ? "" : `M${p(hacia(c, previa, c.r))}`) +
          `C${p(hacia(c, previa, c.r * 0.42))} ${p(hacia(c, sig, c.r * 0.42))} ${p(fin)}Q${p(medio)} ${p(inicioSig)}`
        );
      })
      .join("") + "Z"
  );
}

export default function CajaDibujada({
  as: Tag = "div",
  fill = "#fff",
  stroke = "#1a1a1a",
  strokeWidth = 2,
  radius = 16,
  roughness = 1.2,
  seed = 1,
  className = "",
  style,
  children,
  ...props
}) {
  const ref = useRef(null);
  const [medida, setMedida] = useState(null);

  // El trazo se ajusta al tamaño real de la caja
  useIsoLayoutEffect(() => {
    const el = ref.current;
    const medir = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (w && h) setMedida((m) => (m?.w === w && m?.h === h ? m : { w, h }));
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`relative isolate ${className}`} style={style} {...props}>
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible">
        {medida && (
          <path
            d={dibujar(medida.w, medida.h, { seed, radius, roughness, strokeWidth })}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            className="transition-[fill] duration-150"
          />
        )}
      </svg>
      {children}
    </Tag>
  );
}