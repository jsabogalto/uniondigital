"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import Seccion from "@/components/ui/Seccion";
import Titulo from "@/components/ui/Titulo";
import { useEscena } from "@/lib/useEscena";
import { CompuViajero } from "@/components/Inicio/Compu";

/* ─────────────────────────────────────────────────────────────────────────────
   ComoDonar — los pasos para donar, contados como un recorrido: a un lado las cinco paradas y al otro un mapa que se queda quieto (sticky).
   Al bajar, el computador avanza por la ruta y cambia en cada parada: guardado, en caja,
   reparado, de regalo y con birrete. En celular el mapa va arriba y la ruta es horizontal.
───────────────────────────────────────────────────────────────────────────── */

const PARADAS = [
  { titulo: "Cuéntanos qué tienes", texto: "Llena el formulario con el tipo de equipo, unas fotos y tu dirección." },
  { titulo: "Lo recogemos gratis", texto: "Acordamos el día y vamos a tu casa u oficina en Bogotá o Soacha." },
  { titulo: "Lo reparamos", texto: "Lo revisamos, lo limpiamos y lo dejamos listo para estudiar." },
  { titulo: "Lo entregamos", texto: "Llega a un niño, un colegio o una fundación. Tú recibes el certificado entre 5 y 7 días hábiles después de la recolección." },
  { titulo: "Un computador es el comienzo", texto: "Quien lo recibe entiende la tecnología, la cuida y se la enseña a otros." },
];

/* Lugar de cada parada en el mapa, en % del ancho y del alto */
const RUTAS = {
  alto: [[25, 14], [73, 31], [28, 50], [74, 68], [36, 86]],
  ancho: [[12, 66], [31, 34], [50, 66], [69, 34], [88, 62]],
};
const ULTIMA = PARADAS.length - 1;

function Mapa({ forma, etapa, className = "", children }) {
  const puntos = RUTAS[forma];
  const linea = (stroke, strokeWidth, extra) => <polyline points={puntos.join(" ")} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" vectorEffect="non-scaling-stroke" {...extra} />;
  const svg = { viewBox: "0 0 100 100", preserveAspectRatio: "none", className: "absolute inset-0 size-full" };
  return (
    <div data-mapa={forma} className={`relative overflow-clip bg-cian ${className}`}>
      {children}
      <svg {...svg}>{linea("#000", 20)}{linea("#fff", 13)}</svg>
      <div data-avance className="absolute inset-0 motion-reduce:hidden"><svg {...svg}>{linea("#ff6b9d", 13)}</svg></div>
      {puntos.map(([x, y], i) => (
        <span key={x + y} style={{ left: `${x}%`, top: `${y}%` }} className={`absolute flex size-9 -translate-1/2 items-center justify-center border-3 border-negro font-tecnica text-base font-bold lg:size-14 lg:text-xl ${i <= etapa ? "bg-amarillo" : "bg-lienzo"}`}>{i + 1}</span>
      ))}
      <div data-viajero style={{ left: `${puntos[0][0]}%`, top: `${puntos[0][1]}%` }} className="absolute size-0 motion-reduce:hidden">
        <div data-salta className="absolute flex size-18 -translate-1/2 items-center justify-center border-3 border-negro bg-lienzo p-1.5 shadow-dura-4 lg:size-36 lg:p-3.5 lg:shadow-dura-6">
          <CompuViajero etapa={etapa} className="w-full" />
        </div>
      </div>
    </div>
  );
}

function montar(raiz, { setEtapa }) {
  const forma = window.matchMedia("(min-width: 1024px)").matches ? "alto" : "ancho";
  const mapa = raiz.querySelector(`[data-mapa=${forma}]`);
  const [viajero, avance, salta] = ["viajero", "avance", "salta"].map((n) => mapa.querySelector(`[data-${n}]`));
  const paradas = raiz.querySelectorAll("[data-parada]");
  const puntos = RUTAS[forma];
  const recorte = ([x, y]) => (forma === "alto" ? `inset(0% 0% ${100 - y}% 0%)` : `inset(0% ${100 - x}% 0% 0%)`);
  let actual = 0;

  const tl = gsap.timeline({
    defaults: { ease: "none", duration: 1 },
    scrollTrigger: {
      trigger: paradas[0],
      start: "center 62%",
      endTrigger: paradas[ULTIMA],
      end: "center 62%",
      scrub: 0.3,
    },
    onUpdate() {
      const i = Math.round(this.progress() * ULTIMA);
      if (i === actual) return;
      actual = i;
      setEtapa(i);
      gsap.fromTo(salta, { scale: 1.25, rotation: i % 2 ? 14 : -14 }, { scale: 1, rotation: 0, duration: 0.45, ease: "back.out(2.5)", overwrite: true });
    },
  });
  gsap.set(avance, { clipPath: recorte(puntos[0]) });
  puntos.slice(1).forEach((p, i) => {
    tl.to(viajero, { left: `${p[0]}%`, top: `${p[1]}%` }, i).to(avance, { clipPath: recorte(p) }, i);
  });
}

export default function ComoDonar() {
  const raiz = useRef(null);
  const [etapa, setEtapa] = useState(0);
  useEscena(raiz, montar, { setEtapa });

  return (
    <Seccion id="como-donar" titulo="Cómo donar tu computador" centrada>
      <div ref={raiz} className="mt-8 border-3 border-negro bg-lienzo shadow-dura-6 lg:mt-10 lg:grid lg:grid-cols-[1fr_1.25fr] lg:shadow-dura-8">
        <div aria-hidden="true" className="sticky top-[calc(var(--nav-hueco)-0.75rem)] z-10 border-b-3 border-negro lg:static lg:order-2 lg:border-b-0 lg:border-l-3 lg:bg-cian">
          <Mapa forma="ancho" etapa={etapa} className="h-44 lg:hidden" />
          <Mapa forma="alto" etapa={etapa} className="hidden h-[calc(100svh-var(--nav-hueco)-1.5rem)] max-h-[44rem] min-h-[30rem] lg:sticky! lg:top-[calc(var(--nav-hueco)+0.75rem)] lg:block">
            {/* Brújula, montañas y árboles */}
            <svg viewBox="0 0 100 100" stroke="#000" strokeWidth="3.5" strokeLinejoin="round" className="absolute top-[4%] right-[5%] w-24">
              <circle cx="50" cy="50" r="42" fill="#fff" /><path d="M50 16 61 50H39z" fill="#ff6b9d" /><path d="M50 84 39 50h22z" fill="#000" />
            </svg>
            <svg viewBox="0 0 200 90" stroke="#000" strokeWidth="3.5" strokeLinejoin="round" className="absolute top-[29%] left-[5%] w-40">
              <path d="M4 86 52 14l46 72z" fill="#d0d0d0" /><path d="M36 38 52 14l16 25-9 6-8-6-8 6z" fill="#fff" /><path d="M78 86l42-58 42 58z" fill="#fff" />
            </svg>
            <svg viewBox="0 0 160 90" stroke="#000" strokeWidth="3.5" strokeLinejoin="round" className="absolute right-[7%] bottom-[5%] w-36">
              <path d="M28 66h8v20h-8zM80 58h8v28h-8zM130 68h8v18h-8z" fill="#fff" /><path d="M32 18 54 68H10zM84 4l26 56H58zM134 26l20 44h-40z" fill="#ffd93d" />
            </svg>
          </Mapa>
        </div>
        <ol className="divide-y-3 divide-negro">
          {PARADAS.map(({ titulo, texto }, i) => (
            <li key={titulo} data-parada className="flex min-h-[14rem] gap-4 p-5 sm:gap-6 sm:p-8 lg:min-h-[max(15rem,34svh)] lg:items-center">
              <span aria-hidden="true" className={`flex size-11 shrink-0 items-center justify-center border-3 border-negro font-tecnica text-lg font-bold shadow-dura-3 transition-colors duration-200 lg:size-14 lg:text-xl ${i === etapa ? "bg-chicle" : "bg-lienzo"}`}>{i + 1}</span>
              <div>
                <Titulo nivel="h3" className="lg:text-[2rem]">{titulo}</Titulo>
                <p className="mt-2 text-lg leading-relaxed text-pretty">{texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Seccion>
  );
}
