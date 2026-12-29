"use client";

import { useRef } from "react";
import gsap from "gsap";
import { CompuViajero } from "@/components/Inicio/Compu";
import Despiece from "@/components/Inicio/Despiece";
import Etiqueta from "@/components/ui/Etiqueta";
import Seccion from "@/components/ui/Seccion";
import Tarjeta from "@/components/ui/Tarjeta";
import Titulo from "@/components/ui/Titulo";
import { useEscena } from "@/lib/useEscena";

/* QueHacemosConTuEquipo — "Qué hacemos" del inicio, contado para quien dona: dos tarjetas a la izquierda
   y, a la derecha, el computador que se separa en sus partes al bajar */
const FRENTES = [
  { titulo: "Reutilizar", texto: "Alargamos la vida de los computadores usados para que no terminen en la basura antes de tiempo.", franja: "bg-cian", temas: ["Revisión", "Limpieza", "Reparación", "Repuestos"], etapa: 2 },
  { titulo: "Conectar", texto: "Los computadores donados llegan a estudiantes de primaria y secundaria, colegios y fundaciones.", franja: "bg-amarillo", temas: ["Bogotá", "Soacha", "Cundinamarca", "Cali"], etapa: 3 },
];

function montar(raiz) {
  const dibujo = raiz.querySelector("[data-despiece]");
  gsap.from(dibujo.querySelectorAll("[data-capa]"), {
    y: (_, el) => Number(el.dataset.capa),
    ease: "none",
    scrollTrigger: { trigger: dibujo, start: "top 80%", end: "center 50%", scrub: 0.4 },
  });
}

function Frente({ titulo, texto, franja, className = "", children }) {
  return (
    <Tarjeta as="article" className={`flex flex-col ${className}`}>
      <div aria-hidden="true" className={`h-3 border-b-3 border-negro ${franja}`} />
      <div className="flex flex-1 flex-col p-5 sm:p-7">
        <Titulo nivel="h3" className="border-b-3 border-negro pb-4 text-[2rem]!">{titulo}</Titulo>
        <p className="mt-4 text-ud-cuerpo text-pretty">{texto}</p>
        {children}
      </div>
    </Tarjeta>
  );
}

export default function QueHacemosConTuEquipo() {
  const raiz = useRef(null);
  useEscena(raiz, montar);
  return (
    <Seccion id="que-hacemos-con-tu-computador" titulo="Qué hacemos con los computadores donados">
      <div ref={raiz} className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:gap-8">
        <div className="grid gap-6 lg:gap-8">
          {FRENTES.map(({ temas, etapa, ...f }) => (
            <Frente key={f.titulo} {...f}>
              <div className="mt-6 flex flex-1 items-end justify-between gap-6">
                <ul className="flex flex-wrap gap-3 self-start">{temas.map((t) => <Etiqueta as="li" key={t}>{t}</Etiqueta>)}</ul>
                <CompuViajero etapa={etapa} className="w-36 shrink-0 max-sm:hidden lg:max-xl:hidden" />
              </div>
            </Frente>
          ))}
        </div>
        <Frente titulo="Aprender" franja="bg-chicle" texto="En los colegios que visitamos, los estudiantes abren los equipos, conocen sus partes y aprenden a armarlos.">
          <div className="mt-6 flex flex-1 items-center justify-center lg:[&_svg]:max-w-[34rem]"><Despiece /></div>
        </Frente>
      </div>
    </Seccion>
  );
}
