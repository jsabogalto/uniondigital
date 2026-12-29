"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CompuViajero } from "@/components/Inicio/Compu";
import Boton, { Flecha } from "@/components/ui/Boton";
import Seccion from "@/components/ui/Seccion";
import Tarjeta from "@/components/ui/Tarjeta";
import Titulo from "@/components/ui/Titulo";
import { PREGUNTAS, diagnosticar, opcionesDe, pasarADonacion, pasarAMantenimiento, responder, respuestaDe, rutaDe } from "@/lib/diagnostico";
import { RUTAS } from "@/lib/sitio";
import { MOTION } from "@/lib/tokens";

/* Diagnostico — preguntas de a una sobre cómo funciona el computador; cada respuesta decide la siguiente
   y queda anotada en la hoja. Al final recomienda donarlo o hacerle mantenimiento y abre ese formulario ya empezado.
   Preguntas, reglas y textos del resultado: lib/diagnostico.js */

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const ENLACE = "font-semibold text-enlace underline decoration-2 underline-offset-4";
const OPCION = "flex min-h-14 w-full items-center justify-between gap-3 border-3 border-negro px-4 py-2.5 text-left text-lg leading-tight font-semibold";

/* Lo respondido hasta ahora */
function Hoja({ respuestas, ruta, actual, className = "" }) {
  return (
    <dl className={`divide-y-3 divide-negro border-3 border-negro bg-lienzo ${className}`}>
      {ruta.map((id, i) => {
        const texto = i < actual ? respuestaDe(id, respuestas) : "";
        return (
          <div key={id} className={`grid min-h-12 grid-cols-[7.5rem_minmax(0,1fr)] transition-colors duration-200 ${i === actual ? "bg-amarillo" : ""}`}>
            <dt className="flex items-center border-r-3 border-negro px-3 py-2 font-tecnica text-[0.9rem] font-bold">{PREGUNTAS[id].corta}</dt>
            <dd className="flex items-center px-3 py-2 leading-tight font-semibold">{texto || (i === actual ? "Respondiendo…" : <span className="sr-only">Pendiente</span>)}</dd>
          </div>
        );
      })}
    </dl>
  );
}

function Resultado({ respuestas, tituloRef, onReiniciar, onAtras }) {
  const { destino, titulo, texto, servicio, boton, avisos } = diagnosticar(respuestas);
  const donar = destino === "donar";
  const irADonar = { href: "#donar", onClick: () => pasarADonacion(respuestas) };
  const irAServicio = { href: RUTAS.mantenimiento, onClick: () => pasarAMantenimiento(respuestas, servicio) };
  return (
    <>
      <div className="flex items-end justify-between gap-4">
        <p className="border-3 border-negro bg-lienzo px-3 py-1.5 font-tecnica text-[0.9rem] font-bold shadow-dura-3">Tu resultado</p>
        <CompuViajero etapa={donar ? 3 : 2} className="w-28 sm:w-36" />
      </div>
      <Titulo nivel="h3" ref={tituloRef} tabIndex={-1} className="mt-4 text-[2rem]! leading-tight! outline-none">{titulo}</Titulo>
      <p className="mt-3 text-ud-cuerpo text-pretty">{texto}</p>
      {avisos.map((a) => <p key={a} className="mt-4 border-3 border-negro bg-chicle px-4 py-3 leading-snug font-bold text-pretty">{a}</p>)}
      <Hoja respuestas={respuestas} ruta={rutaDe(respuestas)} actual={99} className="mt-5 lg:hidden" />

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
        {donar ? <Boton {...irADonar} className="max-sm:w-full">Donar este computador</Boton> : <Boton {...irAServicio} className="max-sm:w-full">{boton}</Boton>}
        {donar
          ? <Link href={RUTAS.mantenimiento} className={ENLACE}>Prefiero repararlo</Link>
          : <Link {...irADonar} className={ENLACE}>Prefiero donarlo</Link>}
      </div>
      <p className="mt-5 leading-relaxed text-pretty">
        {donar ? (
          <>Lo recogemos gratis en Bogotá y Soacha. Antes de entregarlo, <Link href="/blog/como-borrar-tus-datos-antes-de-donar-un-computador" className={ENLACE}>guarda una copia y borra tus datos</Link>.</>
        ) : (
          "Es un servicio pagado, a domicilio en Bogotá. Lo que pagas ayuda a reparar los equipos que entregamos a los niños."
        )}
      </p>
      <div className="mt-6 flex flex-wrap gap-4 border-t-3 border-negro pt-5">
        <Boton type="button" chico variante="secundario" onClick={onAtras}>Atrás</Boton>
        <Boton type="button" chico variante="secundario" onClick={onReiniciar}>Revisar otro computador</Boton>
      </div>
    </>
  );
}

export default function Diagnostico() {
  const [respuestas, setRespuestas] = useState({});
  const [indice, setIndice] = useState(0);
  const [error, setError] = useState(false);

  const cajaRef = useRef(null);
  const vistaRef = useRef(null);
  const tituloRef = useRef(null);
  const sentidoRef = useRef(1); // hacia dónde se mueve la transición
  const vistoRef = useRef(0);

  const ruta = rutaDe(respuestas);
  const id = ruta[indice];
  const pregunta = PREGUNTAS[id];
  const marcadas = respuestas.senales ?? [];

  const ir = (n) => {
    sentidoRef.current = n > indice ? 1 : -1;
    setError(false);
    setIndice(n);
  };
  const elegir = (valor) => {
    setRespuestas((r) => responder(r, id, valor));
    ir(indice + 1);
  };
  const marcar = (valor) => {
    setError(false);
    setRespuestas((r) => {
      const antes = r.senales ?? [];
      if (antes.includes(valor)) return { ...r, senales: antes.filter((v) => v !== valor) };
      return { ...r, senales: valor === "ninguna" ? [valor] : [...antes.filter((v) => v !== "ninguna"), valor] };
    });
  };

  /* Entre preguntas: el foco pasa al título (teclado y lectores de pantalla) y la pregunta entra de lado */
  useIsoLayoutEffect(() => {
    if (vistoRef.current === indice) return;
    vistoRef.current = indice;
    tituloRef.current?.focus({ preventScroll: true });
    const nav = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (cajaRef.current.getBoundingClientRect().top < nav) cajaRef.current.scrollIntoView({ block: "start" });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const entrada = gsap.fromTo(vistaRef.current, { x: 36 * sentidoRef.current, opacity: 0 }, { x: 0, opacity: 1, duration: MOTION.dur.base, ease: MOTION.ease.out, clearProps: "transform,opacity" });
    return () => entrada.revert();
  }, [indice]);

  /* Si la caja cambia de alto, recalcula las animaciones de abajo */
  useEffect(() => {
    let espera;
    let alto = cajaRef.current.offsetHeight;
    const ro = new ResizeObserver(([{ target }]) => {
      if (target.offsetHeight === alto) return;
      alto = target.offsetHeight;
      clearTimeout(espera);
      espera = setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(cajaRef.current);
    return () => {
      clearTimeout(espera);
      ro.disconnect();
    };
  }, []);

  return (
    <Seccion id="diagnostico" titulo="Diagnóstico gratis de tu computador">
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
        <div>
          <p className="text-2xl leading-snug font-semibold text-pretty">¿No sabes si donar tu computador o hacerle mantenimiento?</p>
          <p className="mt-4 text-ud-cuerpo text-pretty">Revisemos juntos su estado. Responde unas preguntas sobre cómo funciona y te decimos qué le conviene. No pedimos tus datos.</p>
          <div className="mt-8 max-lg:hidden">
            <p className="w-fit border-3 border-b-0 border-negro bg-cian px-3 py-1.5 font-tecnica text-[0.9rem] font-bold">Hoja de diagnóstico</p>
            <Hoja respuestas={respuestas} ruta={ruta} actual={indice} className="shadow-dura-6" />
          </div>
        </div>

        <div ref={cajaRef} role="region" aria-label="Preguntas del diagnóstico" className="min-w-0 scroll-mt-8">
          <Tarjeta grande className="flex min-h-[32rem] flex-col overflow-x-clip p-5 sm:p-8">
            <div ref={vistaRef} className="flex flex-1 flex-col">
              {pregunta ? (
                <>
                  <p className="font-tecnica text-[0.9rem] font-bold">Pregunta {indice + 1} de {ruta.length}</p>
                  <div aria-hidden="true" className="mt-2 flex h-4 divide-x-3 divide-negro border-3 border-negro">
                    {ruta.map((p, i) => <span key={p} className={`flex-1 ${i < indice ? "bg-cian" : i === indice ? "bg-amarillo" : ""}`} />)}
                  </div>
                  <Titulo nivel="h3" ref={tituloRef} tabIndex={-1} id="diag-pregunta" className="mt-5 text-[1.75rem]! leading-tight! outline-none sm:text-[2rem]!">{pregunta.titulo}</Titulo>
                  {pregunta.ayuda && <p id="diag-ayuda" className="mt-2 text-lg leading-snug">{pregunta.ayuda}</p>}

                  <div role="group" aria-labelledby="diag-pregunta" aria-describedby={pregunta.ayuda ? "diag-ayuda" : undefined} className="mt-6 grid gap-3.5">
                    {opcionesDe(id, respuestas).map((o) =>
                      pregunta.varias ? (
                        <label key={o.id} className={`relative transition-[box-shadow,translate] duration-150 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-enlace ${OPCION} ${marcadas.includes(o.id) ? "translate-0.75 bg-cian" : "bg-lienzo shadow-dura-3 hover:bg-amarillo"}`}>
                          <input type="checkbox" name="senales" checked={marcadas.includes(o.id)} onChange={() => marcar(o.id)} className="absolute inset-0 size-full opacity-0" />
                          {o.texto}
                          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="#000" strokeWidth="3.5" className="size-6 shrink-0 border-3 border-negro bg-lienzo">{marcadas.includes(o.id) && <path d="m3 10 5 5 9-11" />}</svg>
                        </label>
                      ) : (
                        <button key={o.id} type="button" onClick={() => elegir(o.id)} aria-current={respuestas[id] === o.id ? "true" : undefined} className={`oprimible shadow-dura-3 hover:bg-amarillo ${OPCION} ${respuestas[id] === o.id ? "bg-cian" : "bg-lienzo"}`}>
                          <span>
                            {o.texto}
                            {o.ayuda && <span className="mt-1 block text-base font-normal">{o.ayuda}</span>}
                          </span>
                          <Flecha />
                        </button>
                      )
                    )}
                  </div>
                  {error && <p role="alert" className="mt-4 w-fit border-3 border-negro bg-chicle px-3 py-1 font-bold">Marca al menos una opción.</p>}

                  {indice > 0 && (
                    <div className="mt-auto flex items-center justify-between gap-3 pt-8">
                      <Boton type="button" variante="secundario" onClick={() => ir(indice - 1)}>Atrás</Boton>
                      {pregunta.varias && <Boton type="button" onClick={() => (marcadas.length ? ir(indice + 1) : setError(true))}>Siguiente</Boton>}
                    </div>
                  )}
                </>
              ) : (
                <Resultado
                  respuestas={respuestas}
                  tituloRef={tituloRef}
                  onAtras={() => ir(indice - 1)}
                  onReiniciar={() => {
                    setRespuestas({});
                    ir(0);
                  }}
                />
              )}
            </div>
          </Tarjeta>
          <p className="mt-6 text-pretty">Es una orientación según tus respuestas. El estado real se confirma cuando un técnico revisa el equipo.</p>
        </div>
      </div>
    </Seccion>
  );
}
