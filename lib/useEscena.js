"use client";

import { useEffect, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* Monta una animación de GSAP dentro de ref y la limpia al salir de la página.
   Con "reducir movimiento" no se ejecuta: el HTML ya muestra el estado final.
   montar debe ser una función fija, declarada fuera del componente. */
export function useEscena(ref, montar, datos) {
  useIso(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(ref.current);
    mm.add("(prefers-reduced-motion: no-preference)", () => montar(ref.current, datos));
    return () => mm.revert();
  }, []);
}
