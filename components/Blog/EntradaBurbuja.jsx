"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MOTION, PRESETS } from "@/lib/tokens";

/* Los hijos marcados con data-burbuja brotan uno tras otro al llegar a la pantalla.
   Quien pidió menos movimiento en su equipo los ve quietos. */
export default function EntradaBurbuja({ className, children }) {
  const ref = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(ref.current);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const burbujas = gsap.utils.toArray("[data-burbuja]", ref.current);
      gsap.set(burbujas, PRESETS.pop.from);
      // Se vigila el contenedor de cada burbuja, que no cambia de tamaño mientras ella crece
      ScrollTrigger.batch(burbujas.map((b) => b.parentElement), {
        start: "top 88%",
        once: true,
        onEnter: (lote) => gsap.to(lote.map((caja) => caja.querySelector(":scope > [data-burbuja]")), { ...PRESETS.pop.to, stagger: MOTION.stagger.base, clearProps: "transform", overwrite: true }),
      });
    });
    return () => mm.revert();
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}