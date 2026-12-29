"use client";

import { useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Seccion from "@/components/ui/Seccion";
import Titulo from "@/components/ui/Titulo";
import { PASOS, PRECIO, SERVICIO_PRINCIPAL } from "@/lib/mantenimiento";
import { useEscena } from "@/lib/useEscena";

/* ─────────────────────────────────────────────────────────────────────────────
   Proceso — los cinco pasos y una hoja de cotización que se va llenando al bajar:
   el precio aparece antes del sello de aprobado, que es lo que promete la sección.
   En computador la hoja se queda quieta (sticky) y la llenan los pasos; en celular va debajo y se llena al llegar a ella.
───────────────────────────────────────────────────────────────────────────── */

const ULTIMO = PASOS.length - 1;
const FILAS = [
  { campo: "Equipo", valor: "Portátil. Se calienta y suena mucho" },
  { campo: "Visita", valor: "En casa del cliente" },
  { campo: "Trabajo", valor: SERVICIO_PRINCIPAL.titulo },
];

function montar(raiz, { setEtapa }) {
  const pc = window.matchMedia("(min-width: 1024px)").matches;
  const puntos = raiz.querySelectorAll(pc ? "[data-paso]" : "[data-fila]");
  setEtapa(-1);
  puntos.forEach((el) => {
    const i = Number(pc ? el.dataset.paso : el.dataset.fila);
    ScrollTrigger.create({ trigger: el, start: pc ? "top 62%" : "top 78%", onEnter: () => setEtapa(i), onLeaveBack: () => setEtapa(i - 1) });
  });
  return () => setEtapa(ULTIMO);
}

/* Aparece cuando le toca; su lugar en la hoja siempre está reservado */
const visto = (si) => `transition-[opacity,translate] duration-300 ease-out ${si ? "" : "translate-y-2 opacity-0"}`;

function Hoja({ etapa }) {
  return (
    <div className="relative mx-auto w-full max-w-[30rem] rotate-1 border-3 border-negro bg-lienzo shadow-dura-8">
      <span aria-hidden="true" className="cinta -top-4 left-1/2 -translate-x-1/2 -rotate-3" />
      <div className="flex items-center justify-between gap-3 border-b-3 border-negro px-5 pt-6 pb-4 sm:px-6">
        <p className="text-[1.75rem] leading-none font-bold">Cotización</p>
        <p className="font-tecnica text-[0.9rem] font-bold">Ejemplo</p>
      </div>
      <dl className="divide-y-3 divide-negro">
        {FILAS.map(({ campo, valor }, i) => (
          <div key={campo} data-fila={i} className="grid min-h-16 grid-cols-[5rem_minmax(0,1fr)] items-center sm:grid-cols-[6rem_minmax(0,1fr)] px-5 py-2 sm:px-6">
            <dt className="font-tecnica text-[0.9rem] font-bold">{campo}</dt>
            <dd className={`text-lg leading-snug font-semibold ${visto(etapa >= i)}`}>{valor}</dd>
          </div>
        ))}
        <div className={`grid min-h-24 grid-cols-[5rem_minmax(0,1fr)] items-center sm:grid-cols-[6rem_minmax(0,1fr)] px-5 py-2 transition-colors duration-300 sm:px-6 ${etapa >= 2 ? "bg-amarillo" : ""}`}>
          <dt className="font-tecnica text-[0.9rem] font-bold">Precio final</dt>
          <dd className={`text-[2.1rem] leading-none font-bold tracking-[-0.03em] sm:text-[2.75rem] ${visto(etapa >= 2)}`}>{PRECIO.texto}</dd>
        </div>
      </dl>
      <div data-fila="3" className="flex min-h-32 items-center justify-between gap-3 border-t-3 border-negro px-5 py-4 sm:px-6">
        <p className="max-w-[9rem] leading-snug">Sin tu aprobación no empezamos.</p>
        <p className={`shrink-0 -rotate-8 border-4 border-negro bg-chicle px-2.5 py-1 text-[1.2rem] leading-tight font-bold uppercase sm:px-3.5 sm:py-1.5 sm:text-[1.6rem] transition-[scale,opacity] duration-300 ease-pop ${etapa >= 3 ? "" : "scale-[2.2] opacity-0"}`}>Aprobado</p>
      </div>
      <div data-fila="4" className={`flex min-h-16 items-center gap-3 border-t-3 border-negro px-5 py-3 transition-colors duration-300 sm:px-6 ${etapa >= 4 ? "bg-cian" : ""}`}>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="#000" strokeWidth="3.5" className="size-8 shrink-0 border-3 border-negro bg-lienzo">
          <path d="m3 10 5 5 9-11" className={`transition-opacity duration-200 ${etapa >= 4 ? "" : "opacity-0"}`} />
        </svg>
        <p className="text-lg leading-snug font-semibold">Probado con el cliente</p>
      </div>
    </div>
  );
}

export default function Proceso() {
  const raiz = useRef(null);
  const [etapa, setEtapa] = useState(ULTIMO); // sin animación, la hoja se ve completa
  useEscena(raiz, montar, { setEtapa });
  return (
    <Seccion id="como-funciona" titulo="Primero sabes el precio, después decides" centrada>
      <div ref={raiz} className="mt-8 border-3 border-negro bg-lienzo shadow-dura-6 lg:mt-10 lg:grid lg:grid-cols-[1fr_1.1fr] lg:shadow-dura-8">
        <ol className="divide-y-3 divide-negro">
          {PASOS.map(({ titulo, texto }, i) => (
            <li key={titulo} data-paso={i} className="flex gap-4 p-5 sm:gap-6 sm:p-8 lg:min-h-[max(12rem,30svh)] lg:items-center">
              <span aria-hidden="true" className={`flex size-11 shrink-0 items-center justify-center border-3 border-negro font-tecnica text-lg font-bold shadow-dura-3 transition-colors duration-200 lg:size-14 lg:text-xl ${i === etapa ? "lg:bg-chicle" : "bg-lienzo"}`}>{i + 1}</span>
              <div>
                <Titulo nivel="h3" className="lg:text-[2rem]">{titulo}</Titulo>
                <p className="mt-2 text-lg leading-relaxed text-pretty">{texto}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="border-negro bg-cian px-5 py-12 max-lg:border-t-3 sm:px-10 lg:border-l-3">
          <div className="lg:sticky lg:top-[calc(var(--nav-hueco)+2.5rem)]"><Hoja etapa={etapa} /></div>
        </div>
      </div>
    </Seccion>
  );
}
