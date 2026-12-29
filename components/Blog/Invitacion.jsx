"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import Despiece from "@/components/Inicio/Despiece";
import Boton from "@/components/ui/Boton";
import Tarjeta from "@/components/ui/Tarjeta";
import Titulo from "@/components/ui/Titulo";
import { PRECIO } from "@/lib/mantenimiento";
import { RUTAS } from "@/lib/sitio";
import { useEscena } from "@/lib/useEscena";

/* Invitacion — cierre de cada artículo, con el computador que se separa en sus partes al bajar.
   Los artículos de donar llevan a donar y los de reparar, a mantenimiento (ver destinoDe en lib/blog/config.js).
   Cada una enlaza también a la otra, por si el equipo todavía sirve o ya no se usa. */
const ENLACE = "font-semibold text-enlace underline decoration-2 underline-offset-4";
const INVITACIONES = {
  donar: {
    fondo: "bg-cian",
    titulo: "¿Tienes un computador que ya no usas?",
    texto: "Lo recogemos gratis en Bogotá y Soacha, lo reparamos y se lo entregamos a un estudiante que lo necesita. Si no tiene arreglo, sus piezas reparan otro.",
    boton: "Agendar la recolección",
    href: RUTAS.formularioDonar,
    otro: <>¿Todavía lo necesitas? Hacemos <Link href={RUTAS.mantenimiento} className={ENLACE}>mantenimiento de computadores a domicilio</Link>.</>,
  },
  reparar: {
    fondo: "bg-amarillo",
    titulo: "¿Tu computador está lento o tiene una falla?",
    texto: `Un técnico va a tu casa u oficina en Bogotá y te da el precio antes de reparar. El mantenimiento cuesta ${PRECIO.texto} y ayuda a reparar los equipos que entregamos a los niños.`,
    boton: "Agendar una visita",
    href: `${RUTAS.mantenimiento}#agendar-mantenimiento`,
    otro: <>¿Ya no lo usas? Puedes <Link href={RUTAS.donar} className={ENLACE}>donar un computador</Link>.</>,
  },
};

function montar(raiz) {
  const dibujo = raiz.querySelector("[data-despiece]");
  gsap.from(dibujo.querySelectorAll("[data-capa]"), { y: (_, el) => Number(el.dataset.capa), ease: "none", scrollTrigger: { trigger: dibujo, start: "top 85%", end: "center 50%", scrub: 0.4 } });
}

export default function Invitacion({ destino }) {
  const raiz = useRef(null);
  useEscena(raiz, montar);
  const { fondo, titulo, texto, boton, href, otro } = INVITACIONES[destino];
  return (
    <aside ref={raiz} aria-labelledby="titulo-invitacion" className="contenedor-ud py-8 lg:py-12">
      <Tarjeta grande fondo={fondo} className="grid items-center gap-10 p-5 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16 lg:px-14">
        <div>
          <Titulo id="titulo-invitacion" className="text-[2.1rem]! leading-tight! sm:text-ud-hero!">{titulo}</Titulo>
          <p className="mt-5 max-w-[36rem] text-ud-cuerpo text-pretty">{texto}</p>
          <Boton href={href} className="mt-8 bg-lienzo!">{boton}</Boton>
          <p className="mt-6 text-lg text-pretty">{otro}</p>
        </div>
        <div className="border-3 border-negro bg-lienzo p-5 sm:p-7"><Despiece /></div>
      </Tarjeta>
    </aside>
  );
}
