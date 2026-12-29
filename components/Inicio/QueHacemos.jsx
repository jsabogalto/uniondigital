"use client";

import { useRef } from "react";
import gsap from "gsap";
import Etiqueta from "@/components/ui/Etiqueta";
import Seccion from "@/components/ui/Seccion";
import Tarjeta from "@/components/ui/Tarjeta";
import Titulo from "@/components/ui/Titulo";
import { useEscena } from "@/lib/useEscena";
import { CompuGrande, CompuViajero } from "./Compu";
import Despiece from "./Despiece";

/* QueHacemos — tres frentes en tarjetas con franja de color y, debajo, las cifras en amarillo */

const FRENTES = [
  { titulo: "Reutilizar", texto: "Recogemos computadores y los reparamos.", franja: "bg-cian", temas: ["Recogida gratis", "Revisión", "Limpieza", "Reparación", "Repuestos"], etapa: 2 },
  { titulo: "Conectar", texto: "Los entregamos a niños, colegios y fundaciones.", franja: "bg-amarillo", temas: ["Bogotá", "Soacha", "Cundinamarca", "Cali"], etapa: 3 },
  { titulo: "Aprender", texto: "Enseñamos a usarlos, armarlos y aprovecharlos.", franja: "bg-chicle" },
];
const CIFRAS = [
  { valor: 72, texto: "computadores entregados", ancho: "sm:col-span-2" },
  { valor: 4, texto: "colegios beneficiados" },
  { valor: 3, texto: "toneladas de residuos electrónicos recicladas" },
];

function montar(raiz) {
  const $ = gsap.utils.selector(raiz);
  $("[data-cifra]").forEach((n) => {
    const cuenta = { v: 0 };
    gsap.to(cuenta, { v: Number(n.dataset.cifra), duration: 1.1, ease: "power2.out", onUpdate: () => (n.textContent = Math.round(cuenta.v)), scrollTrigger: { trigger: n, start: "top 85%", once: true } });
  });
  const asoma = $("[data-asoma]");
  gsap.from(asoma, { yPercent: 80, ease: "none", scrollTrigger: { trigger: asoma[0].parentElement, start: "top 95%", end: "top 50%", scrub: 0.4 } });
  gsap.from($("[data-capa]"), { y: (_, el) => Number(el.dataset.capa), ease: "none", scrollTrigger: { trigger: $("[data-despiece]")[0], start: "top 85%", end: "top 35%", scrub: 0.4 } });
  return () => $("[data-cifra]").forEach((n) => (n.textContent = n.dataset.cifra));
}

export default function QueHacemos() {
  const raiz = useRef(null);
  useEscena(raiz, montar);
  return (
    <Seccion id="que-hacemos" titulo="Qué hacemos">
      <div ref={raiz} className="mt-6 grid gap-6 lg:gap-8">
        <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
          {FRENTES.map(({ titulo, texto, franja, temas, etapa }) => (
            <Tarjeta as="article" key={titulo} className="flex flex-col">
              <div aria-hidden="true" className={`h-3 border-b-3 border-negro ${franja}`} />
              <div className="flex flex-1 flex-col p-5 sm:p-7">
                <Titulo nivel="h3" className="border-b-3 border-negro pb-4 text-[2rem]">{titulo}</Titulo>
                <p className="mt-4 text-ud-cuerpo text-pretty">{texto}</p>
                {temas ? (
                  <>
                    <ul className="mt-6 flex flex-wrap gap-3">{temas.map((t) => <Etiqueta as="li" key={t}>{t}</Etiqueta>)}</ul>
                    <CompuViajero etapa={etapa} className="mx-auto mt-auto w-44 pt-8 max-lg:hidden" />
                  </>
                ) : (
                  <div className="mt-5"><Despiece /></div>
                )}
              </div>
            </Tarjeta>
          ))}
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {CIFRAS.map(({ valor, texto, ancho = "" }) => (
            <Tarjeta key={valor} fondo="bg-amarillo" className={`relative flex min-h-56 flex-col justify-end overflow-clip p-5 sm:p-7 ${ancho}`}>
              {ancho && (
                <div aria-hidden="true" className="absolute right-3 bottom-0 h-[92%] w-[46%] overflow-clip sm:right-8">
                  <div data-asoma className="absolute inset-x-0 top-0"><CompuGrande className="w-full" /></div>
                </div>
              )}
              <p className="relative flex flex-col">
                <span data-cifra={valor} className="text-[5.5rem] leading-[0.95] font-bold tracking-[-0.04em] tabular-nums lg:text-[6.5rem]">{valor}</span>{" "}
                <span className={`mt-2 text-xl leading-snug font-bold ${ancho ? "max-w-[13ch]" : ""}`}>{texto}</span>
              </p>
            </Tarjeta>
          ))}
        </div>
      </div>
    </Seccion>
  );
}
