"use client";

import { useRef } from "react";
import gsap from "gsap";
import Boton from "@/components/ui/Boton";
import Seccion from "@/components/ui/Seccion";
import Tarjeta from "@/components/ui/Tarjeta";
import Titulo from "@/components/ui/Titulo";
import { OTROS_SERVICIOS, PRECIO, SERVICIO_PRINCIPAL } from "@/lib/mantenimiento";
import { useEscena } from "@/lib/useEscena";

/* Planes — el mantenimiento con su precio en grande y, al lado, lo que se cotiza.
   La etiqueta del precio cuelga de su cuerda y se balancea al bajar. */

function montar(raiz) {
  const etiqueta = raiz.querySelector("[data-precio]");
  gsap.set(etiqueta, { transformOrigin: "50% -3.5rem" });
  gsap.fromTo(etiqueta, { rotation: -16 }, { rotation: -3, duration: 1.8, ease: "elastic.out(1, 0.3)", scrollTrigger: { trigger: etiqueta, start: "top 80%", once: true } });
}

function Incluye({ lista, titulo, className = "" }) {
  return (
    <ul aria-label={`Qué incluye: ${titulo}`} className={`grid gap-x-6 gap-y-2.5 ${className}`}>
      {lista.map((i) => (
        <li key={i} className="flex items-start gap-2.5 text-lg leading-snug">
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="#000" strokeWidth="3.5" className="mt-0.5 size-5 shrink-0"><path d="m2 10 5 5L18 4" /></svg>
          {i}
        </li>
      ))}
    </ul>
  );
}

export default function Planes() {
  const raiz = useRef(null);
  useEscena(raiz, montar);
  const p = SERVICIO_PRINCIPAL;
  return (
    <Seccion id="servicios" titulo="Elige lo que necesita tu computador">
      <div ref={raiz} className="mt-8 grid gap-8 lg:grid-cols-[1.25fr_1fr]">
        <Tarjeta as="article" grande fondo="bg-amarillo" className="flex flex-col p-5 sm:p-8 lg:p-10">
          <div className="flex flex-col-reverse gap-x-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-sm:mt-6">
              <Titulo nivel="h3" className="text-[2rem]! leading-tight! sm:text-ud-h2!">{p.titulo}</Titulo>
              <p className="mt-3 max-w-[22rem] text-xl leading-snug font-semibold text-pretty">{p.para}</p>
            </div>
            <div data-precio className="relative mt-9 w-fit shrink-0 -rotate-3 self-start border-3 border-negro bg-lienzo px-5 pt-8 pb-4 text-center shadow-dura-6 max-sm:self-center sm:mt-6">
              <svg aria-hidden="true" viewBox="0 0 60 80" fill="none" stroke="#000" strokeWidth="3" className="absolute -top-15 left-1/2 w-12 -translate-x-1/2"><path d="M30 72C22 50 24 20 34 0" /><circle cx="30" cy="72" r="6" fill="#ffd93d" /></svg>
              <span className="block text-[2.75rem] leading-none font-bold tracking-[-0.03em] sm:text-[3.25rem]">{PRECIO.texto}</span>
              <span className="mt-1.5 block font-tecnica text-[0.9rem] font-bold">por equipo</span>
            </div>
          </div>
          <Incluye lista={p.incluye} titulo={p.titulo} className="my-8 border-t-3 border-negro pt-6 sm:grid-cols-2" />
          <Boton href={p.href} variante="secundario" className="mt-auto sm:self-start">{p.boton}</Boton>
        </Tarjeta>

        <div className="grid gap-8">
          {OTROS_SERVICIOS.map((s) => (
            <Tarjeta as="article" key={s.titulo} className="flex">
              <span aria-hidden="true" className={`w-4 shrink-0 border-r-3 border-negro sm:w-7 ${s.franja}`} />
              <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-7">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <Titulo nivel="h3" className="text-[1.75rem]!">{s.titulo}</Titulo>
                  <p className="font-tecnica text-[0.9rem] font-bold">Según cotización</p>
                </div>
                <p className="mt-1 text-lg leading-snug font-semibold text-pretty">{s.para}</p>
                <Incluye lista={s.incluye} titulo={s.titulo} className="mt-4 mb-6 sm:grid-cols-2" />
                <Boton href={s.href} chico variante="secundario" className="mt-auto self-start">{s.boton}</Boton>
              </div>
            </Tarjeta>
          ))}
        </div>
      </div>
    </Seccion>
  );
}
