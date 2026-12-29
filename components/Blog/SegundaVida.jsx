"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { CompuViajero } from "@/components/Inicio/Compu";
import { useEscena } from "@/lib/useEscena";

/* SegundaVida — el computador del recorrido despierta: guardado, en caja, reparado, de regalo y con birrete.
   Lo hace una vez al abrir la página y otra cada vez que le pasan el cursor. Es un adorno: solo en computador */
const ULTIMA = 4;

function montar(raiz, { setEtapa }) {
  const salta = raiz.querySelector("[data-salta]");
  const tl = gsap.timeline({ delay: 0.8 });
  for (let i = 1; i <= ULTIMA; i++) {
    tl.call(setEtapa, [i], i * 0.75).fromTo(salta, { scale: 1.2, rotation: i % 2 ? 10 : -10 }, { scale: 1, rotation: 0, duration: 0.45, ease: "back.out(2.5)", immediateRender: false }, i * 0.75);
  }
  const repetir = () => {
    if (tl.isActive()) return;
    setEtapa(0);
    tl.restart();
  };
  raiz.addEventListener("pointerenter", repetir);
  return () => raiz.removeEventListener("pointerenter", repetir);
}

export default function SegundaVida() {
  const raiz = useRef(null);
  const [etapa, setEtapa] = useState(0);
  useEscena(raiz, montar, { setEtapa });
  return (
    <div ref={raiz} aria-hidden="true" className="relative mr-4 shrink-0 max-lg:hidden">
      <div className="flex size-72 items-center justify-center border-3 border-negro bg-amarillo shadow-dura-8 xl:size-80">
        <div data-salta className="w-3/4">
          <CompuViajero etapa={etapa} className="w-full motion-reduce:hidden" />
          <CompuViajero etapa={ULTIMA} className="hidden w-full motion-reduce:block" />
        </div>
      </div>
      <span className="cinta -top-4 right-8 rotate-[10deg] [--cinta:var(--color-cian)]" />
    </div>
  );
}
