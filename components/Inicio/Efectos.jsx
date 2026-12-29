"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { saltar } from "@/lib/saltar";
import { RUTAS } from "@/lib/sitio";

/* Efectos — no dibuja nada. Hace dos cosas:
   1. Las tarjetas (data-sube) saltan de su sombra y las marcas (data-marca) se pintan al entrar en pantalla.
   2. El formulario de donación vivía en /#donar: los enlaces viejos (blog, WhatsApp, redes)
      se llevan a su página nueva. El servidor no ve lo que va después de "#", por eso se hace aquí. */
export default function Efectos() {
  const router = useRouter();

  useEffect(() => {
    if (window.location.hash === "#donar") router.replace(RUTAS.formularioDonar);
  }, [router]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      saltar(document.querySelectorAll("[data-sube]"), (el) => (el.dataset.sube === "8" ? 8 : 6));
      gsap.utils.toArray("[data-marca]").forEach((el) => gsap.from(el, { backgroundSize: "0% 78%", duration: 0.7, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 80%", once: true } }));
    });
    return () => mm.revert();
  }, []);

  return null;
}
