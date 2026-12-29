"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CompuViajero } from "@/components/Inicio/Compu";
import { saltar } from "@/lib/saltar";
import { useEscena } from "@/lib/useEscena";

/* ─────────────────────────────────────────────────────────────────────────────
   Lectura — acompaña el artículo mientras se lee. El computador del recorrido avanza por la ruta
   y cambia en el camino: guardado, en caja, reparado, de regalo y, al terminar, con birrete.
   Computador: va al lado, quieto (sticky), con el índice; se marca la sección que se está leyendo.
   Celular: el índice va antes del texto y la ruta es una franja delgada bajo el menú.
   En el texto, los subtítulos se subrayan y las fotos, citas y tablas saltan de su sombra al llegar a ellos.

   secciones: [{ id, texto }]. children: el artículo, que llega ya escrito desde el servidor.
───────────────────────────────────────────────────────────────────────────── */
const ULTIMA = 4;

function montar(raiz, { setEtapa, setActiva }) {
  const $ = gsap.utils.selector(raiz);
  const texto = raiz.querySelector(".contenido-blog");
  let actual = 0;

  gsap.timeline({
    defaults: { ease: "none", duration: 1 },
    scrollTrigger: { trigger: texto, start: "top 60%", end: "bottom 85%", scrub: 0.3 },
    onUpdate() {
      const i = Math.floor(this.progress() * ULTIMA + 0.02);
      if (i === actual) return;
      actual = i;
      setEtapa(i);
      gsap.fromTo($("[data-salta]"), { scale: 1.3, rotation: i % 2 ? 14 : -14 }, { scale: 1, rotation: 0, duration: 0.45, ease: "back.out(2.5)", overwrite: true });
    },
  })
    .fromTo($("[data-avance]"), { scaleX: 0 }, { scaleX: 1 }, 0)
    .fromTo($("[data-viajero]"), { xPercent: 0 }, { xPercent: 100 }, 0);

  // Índice: la sección activa es la última cuyo título ya pasó
  const enlaces = $("[data-seccion]");
  const panel = $("[data-panel]")[0];
  const activar = (i) => {
    setActiva(i);
    const li = enlaces[i];
    if (li && panel.scrollHeight > panel.clientHeight) panel.scrollTo({ top: li.offsetTop - panel.clientHeight / 2, behavior: "smooth" });
  };
  enlaces.forEach((li, i) => {
    const titulo = document.getElementById(li.dataset.seccion);
    if (titulo) ScrollTrigger.create({ trigger: titulo, start: "top 45%", onEnter: () => activar(i), onLeaveBack: () => activar(i - 1) });
  });

  texto.querySelectorAll("h2").forEach((h) => gsap.from(h, { backgroundSize: "0% 0.32em", duration: 0.7, ease: "power2.out", scrollTrigger: { trigger: h, start: "top 80%", once: true } }));
  // En celular, cada fila de la tabla es una ficha: salta la fila, no la tabla
  const fichas = window.matchMedia("(max-width: 40rem)").matches;
  saltar(texto.querySelectorAll(`img, blockquote, pre, ${fichas ? ".tabla:not(.tabla-fichas), .tabla-fichas tbody tr" : ".tabla"}`));
}

export default function Lectura({ secciones = [], minutos, children }) {
  const raiz = useRef(null);
  const [etapa, setEtapa] = useState(0);
  const [activa, setActiva] = useState(-1);
  useEscena(raiz, montar, { setEtapa, setActiva });
  const viajero = <CompuViajero etapa={etapa} className="w-full" />;

  return (
    <div ref={raiz} className="contenedor-ud lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[20rem_minmax(0,1fr)] xl:gap-12">
      {/* Celular: franja bajo el menú. Es opaca para que el texto pase por detrás sin mezclarse con el dibujo */}
      <div aria-hidden="true" className="pointer-events-none sticky top-[calc(var(--nav-hueco)-0.75rem)] z-90 -mx-4 mb-6 h-10 border-b-3 border-negro bg-lienzo px-7 motion-reduce:hidden lg:hidden">
        <div className="absolute inset-x-4 top-1/2 h-2.5 -translate-y-1/2 border-2 border-negro bg-lienzo"><div data-avance className="size-full origin-left bg-chicle" /></div>
        <div data-viajero className="relative h-full">
          <div className="absolute top-1/2 left-0 size-8 -translate-1/2"><div data-salta className="flex size-full items-center bg-lienzo">{viajero}</div></div>
        </div>
      </div>

      <aside className="max-lg:mb-8">
        <div data-panel className="relative border-3 border-negro bg-lienzo shadow-dura-6 lg:sticky lg:top-[calc(var(--nav-hueco)+0.75rem)] lg:max-h-[calc(100svh-var(--nav-hueco)-2.25rem)] lg:overflow-y-auto">
          <div aria-hidden="true" className="relative h-28 border-b-3 border-negro bg-cian px-10 motion-reduce:hidden max-lg:hidden">
            <div className="absolute inset-x-8 top-1/2 h-4 -translate-y-1/2 border-3 border-negro bg-lienzo"><div data-avance className="size-full origin-left bg-chicle" /></div>
            <div data-viajero className="relative h-full">
              <div className="absolute top-1/2 left-0 size-18 -translate-1/2">
                <div data-salta className="flex size-full items-center border-3 border-negro bg-lienzo p-1.5 shadow-dura-3">{viajero}</div>
              </div>
            </div>
          </div>
          {secciones.length ? (
            <nav aria-labelledby="titulo-indice">
              <p id="titulo-indice" className="border-b-3 border-negro bg-amarillo px-4 py-2.5 text-lg font-bold">En esta página</p>
              <ol className="divide-y-2 divide-negro">
                {secciones.map(({ id, texto }, i) => (
                  <li key={id} data-seccion={id}>
                    <a href={`#${id}`} aria-current={i === activa ? "true" : undefined} className="flex gap-3 px-4 py-2.5 leading-snug font-medium outline-offset-[-4px]! transition-colors duration-200 hover:bg-amarillo lg:aria-[current=true]:bg-chicle lg:aria-[current=true]:font-bold">
                      <span aria-hidden="true" className="font-tecnica font-bold">{i + 1}</span>
                      <span>{texto}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : (
            <p className="px-4 py-3 text-center text-lg font-bold max-lg:hidden">{minutos} min de lectura</p>
          )}
        </div>
      </aside>

      <div className="min-w-0">{children}</div>
    </div>
  );
}
