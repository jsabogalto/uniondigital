"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";

/* ─────────────────────────────────────────────────────────────────────────────
   SmoothScroll — scroll con inercia para todo el sitio (Lenis + GSAP).
   Va una sola vez, en app/layout.js. No dibuja nada.

   Lenis suaviza la rueda del mouse y avisa a ScrollTrigger en cada cuadro, así
   todas las animaciones se mueven a la vez. En celular se deja el scroll nativo,
   que ya es fluido. Con "reducir movimiento" no se activa.
───────────────────────────────────────────────────────────────────────────── */
export default function SmoothScroll() {
  const lenisRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      lerp: 0.1, // inercia: 0.07 = más largo y suave, 0.15 = más directo
      autoRaf: false, // lo mueve el reloj de GSAP
      anchors: true, // los enlaces #seccion también se deslizan
      allowNestedScroll: true, // cuadros de texto con su propio scroll
      prevent: (nodo) => nodo.classList?.contains("gm-style") ?? false, // mapa de Google
    });
    lenisRef.current = lenis;

    const cuadro = (t) => lenis.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(cuadro);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(cuadro);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Atrás y Adelante del navegador: se respeta la posición en la que estabas
  const historialRef = useRef(false);
  useEffect(() => {
    const marcar = () => (historialRef.current = true);
    window.addEventListener("popstate", marcar);
    return () => window.removeEventListener("popstate", marcar);
  }, []);

  // Al cambiar de página se corta la inercia; si no, empujaría la página nueva
  const paginaRef = useRef(pathname);
  useEffect(() => {
    const lenis = lenisRef.current;
    const cambio = paginaRef.current !== pathname;
    const historial = historialRef.current;
    paginaRef.current = pathname;
    historialRef.current = false;
    if (!lenis || !cambio) return;

    if (historial || window.location.hash) {
      lenis.stop();
      lenis.start();
    } else {
      lenis.scrollTo(0, { immediate: true, force: true });
    }
  }, [pathname]);

  return null;
}