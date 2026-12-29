"use client";

import { useRef } from "react";
import gsap from "gsap";
import Despiece from "@/components/Inicio/Despiece";
import Boton from "@/components/ui/Boton";
import Seccion from "@/components/ui/Seccion";
import Tarjeta from "@/components/ui/Tarjeta";
import Titulo from "@/components/ui/Titulo";
import { OTROS_SERVICIOS, REPARACION_TALLER } from "@/lib/mantenimiento";
import { useEscena } from "@/lib/useEscena";

/* Arreglos — Reparacion: las cuatro fallas más comunes, que reciben su visto bueno al bajar.
   Actualizacion: el computador se separa en sus partes y muestra dónde van la memoria y el disco. */

const TRAZO = { stroke: "#000", strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" };
const PANTALLA = "M20 14h100v66H20z";
const BASE = "M12 80h116l8 22H4z";
const [REPARAR, ACTUALIZAR] = OTROS_SERVICIOS;

const FALLAS = [
  { nombre: "No enciende", fondo: "bg-amarillo", dibujo: <><path {...TRAZO} fill="#000" d={PANTALLA} /><path {...TRAZO} fill="#fff" d={BASE} /><path {...TRAZO} stroke="#fff" fill="none" d="M46 40l10 10M56 40 46 50M84 40l10 10M94 40 84 50M60 66h20" /></> },
  { nombre: "No carga", fondo: "bg-lienzo", dibujo: <><path {...TRAZO} fill="#66d9ef" d={PANTALLA} /><path {...TRAZO} fill="#fff" d={BASE} /><path {...TRAZO} fill="#fff" d="M46 34h44v26H46zM90 42h7v10h-7z" /><path fill="#ff6b9d" d="M50 38h8v18h-8z" /></> },
  { nombre: "Pantalla rota", fondo: "bg-lienzo", dibujo: <><path {...TRAZO} fill="#fff" d={PANTALLA} /><path {...TRAZO} fill="#ffd93d" d={BASE} /><path {...TRAZO} strokeWidth="3" fill="none" d="M78 42 60 14M78 42l42-14M78 42l12 38M78 42 20 58M66 24l-14 8M100 35l6 18M84 62l-16 6M48 50l4 16" /></> },
  { nombre: "Teclado dañado", fondo: "bg-chicle", dibujo: <><path {...TRAZO} fill="#fff" d="M6 40h128v62H6z" /><path {...TRAZO} strokeWidth="3" fill="#66d9ef" d="M16 50h18v14H16zM40 50h18v14H40zM88 50h18v14H88zM112 50h12v14h-12zM16 74h12v16H16zM34 74h64v16H34zM104 74h20v16h-20z" /><path {...TRAZO} strokeWidth="3" fill="#ffd93d" d="M62 12l18-5 5 14-18 5z" /><path {...TRAZO} strokeWidth="3" strokeDasharray="2 7" fill="none" d="M74 32v14" /></> },
];

function montarReparacion(raiz) {
  raiz.querySelectorAll("[data-visto]").forEach((el) =>
    gsap.from(el, { scale: 0, rotation: -60, duration: 0.5, ease: "back.out(2.2)", scrollTrigger: { trigger: el, start: "top 60%", toggleActions: "play none none reverse" } })
  );
}

export function Reparacion() {
  const raiz = useRef(null);
  useEscena(raiz, montarReparacion);
  return (
    <Seccion id="reparacion" titulo="Reparación de computadores a domicilio">
      <div ref={raiz} className="mt-8 grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <ul aria-label="Fallas que reparamos" className="grid grid-cols-2 gap-5 max-lg:order-last sm:gap-7">
          {FALLAS.map(({ nombre, fondo, dibujo }) => (
            <Tarjeta as="li" key={nombre} fondo={fondo} className="relative flex flex-col items-center gap-3 px-3 pt-6 pb-4 sm:pt-8 sm:pb-6">
              <svg aria-hidden="true" viewBox="0 0 140 106" className="w-full max-w-28 sm:max-w-40">{dibujo}</svg>
              <span className="text-center text-lg leading-tight font-bold sm:text-2xl">{nombre}</span>
              <svg data-visto aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="#000" className="absolute -top-3 -right-3 size-11 sm:size-14">
                <circle cx="24" cy="24" r="21" fill="#66d9ef" strokeWidth="4" /><path d="m13 25 8 8 14-17" strokeWidth="5" />
              </svg>
            </Tarjeta>
          ))}
        </ul>
        <div>
          <p className="text-ud-cuerpo text-pretty">Reparamos portátiles y computadores de escritorio que no encienden, no cargan, tienen la pantalla rota o el teclado dañado.</p>
          <p className="mt-4 text-ud-cuerpo text-pretty">{REPARACION_TALLER}</p>
          <Boton href={REPARAR.href} className="mt-7">{REPARAR.boton}</Boton>
        </div>
      </div>
    </Seccion>
  );
}

function montarActualizacion(raiz) {
  gsap.from(raiz.querySelectorAll("[data-capa]"), { y: (_, el) => Number(el.dataset.capa), ease: "none", scrollTrigger: { trigger: raiz.querySelector("[data-despiece]"), start: "top 85%", end: "top 45%", scrub: 0.4 } });
}

const MEJORAS = [
  { titulo: "Disco SSD", texto: "Reduce el tiempo de encendido.", franja: "bg-cian" },
  { titulo: "Memoria RAM", texto: "Te deja trabajar con varios programas abiertos.", franja: "bg-chicle" },
];

export function Actualizacion() {
  const raiz = useRef(null);
  useEscena(raiz, montarActualizacion);
  return (
    <Seccion id="actualizacion" titulo="Más memoria y un disco más rápido">
      <div ref={raiz} className="mt-8 grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <div>
          <p className="text-2xl leading-snug font-semibold text-pretty">Muchas veces no necesitas otro computador.</p>
          <Tarjeta as="ul" className="mt-6 divide-y-3 divide-negro">
            {MEJORAS.map(({ titulo, texto, franja }) => (
              <li key={titulo} className="flex">
                <span aria-hidden="true" className={`w-5 shrink-0 border-r-3 border-negro sm:w-8 ${franja}`} />
                <div className="p-5 sm:p-6">
                  <Titulo nivel="h3">{titulo}</Titulo>
                  <p className="mt-1 text-lg leading-relaxed text-pretty">{texto}</p>
                </div>
              </li>
            ))}
          </Tarjeta>
          <p className="mt-7 max-w-[40rem] text-ud-cuerpo text-pretty">Primero confirmamos qué admite tu equipo y luego te cotizamos la pieza y la instalación.</p>
          <Boton href={ACTUALIZAR.href} className="mt-7">{ACTUALIZAR.boton}</Boton>
        </div>
        <Tarjeta grande className="p-5 sm:p-8"><Despiece /></Tarjeta>
      </div>
    </Seccion>
  );
}
