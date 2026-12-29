"use client";

import { useEffect, useId, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* ─────────────────────────────────────────────────────────────────────────────
   PreguntasFrecuentes — acordeón con efecto de cortina: el espacio se abre y la
   respuesta sube desde abajo. Al abrir una pregunta se cierra la anterior.

   <PreguntasFrecuentes />                                     → donar computadores
   <PreguntasFrecuentes titulo="…" preguntas={[{ pregunta, respuesta, enlace }]} />

   enlace es opcional: { href: "/blog/…", texto: "…" }
   Usa <details>: las respuestas van en el HTML y abre aunque falle el JavaScript.
───────────────────────────────────────────────────────────────────────────── */

const DONAR = [
  {
    pregunta: "¿Dónde puedo donar computadores en Bogotá?",
    respuesta:
      "En Unión Digital. No tienes que llevarlos a ningún lado: llenas el formulario y vamos por ellos a tu casa u oficina en Bogotá o Soacha. Después los reparamos y los entregamos a estudiantes, colegios y fundaciones que los necesitan.",
    enlace: { href: "/donar-computadores#donar", texto: "Agendar la recolección" },
  },
  {
    pregunta: "¿Puedo donar un computador dañado o muy viejo?",
    respuesta:
      "Sí, lo recibimos funcione o no. Si tiene arreglo, lo reparamos y lo entregamos. Si no, aprovechamos las piezas que sirven y el resto se recicla de forma responsable. También recibimos monitores, teclados, cargadores y otros accesorios.",
    enlace: { href: "/blog/que-hacer-con-un-computador-que-ya-no-utilizas", texto: "Qué hacer con un computador que ya no usas" },
  },
  {
    pregunta: "¿Donar computadores tiene algún costo?",
    respuesta:
      "No. La recolección es gratis y nosotros nos encargamos del transporte. Tampoco tienes que empacar ni cargar nada: solo ten los equipos listos el día acordado.",
  },
  {
    pregunta: "¿Qué hago con mi información antes de donar el computador?",
    respuesta:
      "Guarda una copia de lo que quieras conservar, cierra tus cuentas y borra el equipo antes de entregarlo. Si no enciende y no puedes borrarlo, cuéntanos al agendar la recolección.",
    enlace: { href: "/blog/como-borrar-tus-datos-antes-de-donar-un-computador", texto: "Cómo borrar tus datos paso a paso" },
  },
  {
    pregunta: "¿Mi empresa puede donar computadores y recibir un certificado?",
    respuesta:
      "Sí. En el formulario elige «Donación empresarial» y dinos cuántos equipos son. Enviamos el certificado de donación entre 5 y 7 días hábiles después de recogerlos.",
    enlace: {
      href: "/blog/donacion-de-computadores-para-empresas-en-colombia-beneficios-y-requisitos",
      texto: "Beneficios y requisitos para empresas",
    },
  },
];

const partes = (item) => ({
  panel: item.querySelector("[data-panel]"),
  texto: item.querySelector("[data-texto]"),
  icono: item.querySelector("[data-icono]"),
});

/* Deja el acordeón sin estilos de la animación: abierto o cerrado, manda <details> */
function terminar(item, abierto) {
  const { panel, texto, icono } = partes(item);
  item.open = abierto;
  delete item.dataset.cerrando;
  gsap.set([panel, texto], { clearProps: "all" });
  gsap.set(icono, { rotation: abierto ? 45 : 0 });
  ScrollTrigger.refresh(); // la página cambió de alto: recalcula las animaciones de abajo
}

function animar(item, abrir) {
  const { panel, texto, icono } = partes(item);
  gsap.killTweensOf([panel, texto, icono]);

  if (abrir) {
    const desde = item.open ? panel.offsetHeight : 0; // si se estaba cerrando, sigue desde ahí
    item.open = true;
    delete item.dataset.cerrando;
    if (!desde) gsap.set(texto, { yPercent: 55, opacity: 0 });
    gsap
      .timeline({ onComplete: () => terminar(item, true) })
      .fromTo(panel, { height: desde }, { height: "auto", duration: 0.75, ease: "power3.inOut" }, 0)
      .to(texto, { yPercent: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, 0.15)
      .to(icono, { rotation: 45, duration: 0.55, ease: "power3.inOut" }, 0);
  } else {
    item.dataset.cerrando = "";
    gsap
      .timeline({ onComplete: () => terminar(item, false) })
      .to(texto, { yPercent: 35, opacity: 0, duration: 0.4, ease: "power2.in" }, 0)
      .to(panel, { height: 0, duration: 0.55, ease: "power3.inOut" }, 0)
      .to(icono, { rotation: 0, duration: 0.5, ease: "power3.inOut" }, 0);
  }
}

export default function PreguntasFrecuentes({
  titulo = "Preguntas frecuentes sobre donar computadores",
  preguntas = DONAR,
  className = "",
}) {
  const lista = useRef(null);
  const id = useId();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const raiz = lista.current;
    return () => gsap.killTweensOf(raiz.querySelectorAll("[data-panel], [data-texto], [data-icono]"));
  }, []);

  const alPulsar = (e) => {
    e.preventDefault(); // <details> abriría de golpe
    const item = e.currentTarget.parentElement;
    const abrir = !item.open || "cerrando" in item.dataset;
    const cambios = [[item, abrir]];
    if (abrir) {
      lista.current.querySelectorAll("details[open]").forEach((otro) => {
        if (otro !== item && !("cerrando" in otro.dataset)) cambios.push([otro, false]);
      });
    }
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cambios.forEach(([el, estado]) => (quieto ? terminar(el, estado) : animar(el, estado)));
  };

  if (!preguntas.length) return null;

  return (
    <section aria-labelledby={id} className={`section-y text-tinta ${className}`}>
      <div className="container-site">
        <h2 id={id} className="text-h2 text-balance">{titulo}</h2>

        <div ref={lista} className="mt-6 md:mt-9">
          {preguntas.map(({ pregunta, respuesta, enlace }, i) => (
            <div key={pregunta}>
              {i > 0 && <span aria-hidden="true" className="line-dashed" />}
              <details>
                <summary
                  onClick={alPulsar}
                  className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden"
                >
                  <h3 className="text-lead font-sans font-bold text-pretty">{pregunta}</h3>
                  <svg data-icono aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" className="size-4 shrink-0">
                    <path d="M10 2.4C9.8 7 10.2 13 10 17.6M2.4 10.1C7 9.8 13 10.2 17.6 9.9" />
                  </svg>
                </summary>
                <div data-panel className="overflow-hidden">
                  <div data-texto className="max-w-3xl pr-8 pb-7">
                    <p className="text-body text-pretty">{respuesta}</p>
                    {enlace && (
                      <Link href={enlace.href} className="link-accent mt-3 inline-block font-medium">{enlace.texto}</Link>
                    )}
                  </div>
                </div>
              </details>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}