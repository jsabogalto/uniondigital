"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import Boton, { Flecha } from "@/components/ui/Boton";
import { STICKER_ICONS } from "@/components/Icons/Icons";
import Logo from "@/components/Logo/Logo";
import { FUNDACION, PAGINAS, RUTAS, SECCIONES, enlaceWhatsApp } from "@/lib/sitio";

/* ─────────────────────────────────────────────────────────────────────────────
   NavBarra — barra amarilla que acompaña al bajar (sticky), en todo el sitio.
   Igual en celular y computador: WhatsApp a la izquierda, logo en el centro, menú a la derecha.
   Donar y las secciones del inicio van solo dentro del menú.
   Conserva la lógica del menú original: cada página con su foto, su nombre y su descripción.

   Computador: el menú se abre al pasar el cursor y crece desde el botón.
   Celular: se abre al tocar y baja como una cortina; la página no se mueve.
───────────────────────────────────────────────────────────────────────────── */

const PC = "(min-width: 1024px)";
const conMovimiento = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const BOTON = "oprimible flex size-12 items-center justify-center gap-2.5 border-3 border-negro bg-lienzo font-semibold shadow-dura-3 lg:w-auto lg:px-4";

/* Página del menú. Con el cursor encima, la foto se inclina dentro de su marco */
function Opcion({ href, label, descripcion, imagen, color, activo, onClick }) {
  return (
    <Link href={href} onClick={onClick} aria-current={activo ? "page" : undefined} className="group flex h-full items-center gap-4 p-3 outline-offset-[-6px]! hover:bg-amarillo aria-[current=page]:bg-[#f0f0f0] sm:p-4 lg:hover:bg-amarillo">
      <span className="relative block size-20 shrink-0 overflow-clip border-3 border-negro bg-cemento sm:size-24">
        <Image src={imagen} alt="" fill sizes="110px" className="object-cover transition-transform duration-200 ease-out group-hover:scale-125 group-hover:rotate-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`inline-block border-3 border-negro px-2.5 py-0.5 text-lg leading-snug font-bold transition-transform duration-200 ease-out group-hover:-rotate-2 ${color}`}>{label}</span>
        <span className="mt-2 block text-base leading-snug text-pretty">{descripcion}</span>
      </span>
      <Flecha className="transition-transform duration-200 ease-out group-hover:translate-x-1 max-sm:hidden" />
    </Link>
  );
}

export default function NavBarra() {
  const [abierto, setAbierto] = useState(false);
  const pathname = usePathname();

  const zonaRef = useRef(null); // botones + menú: al salir de aquí, el menú se cierra
  const panelRef = useRef(null);
  const botonRef = useRef(null);
  const animacion = useRef(null);
  const espera = useRef(0);
  const puntero = useRef(""); // "mouse", "touch" o "" si se usó el teclado

  const cerrar = () => {
    clearTimeout(espera.current);
    setAbierto(false);
  };
  const esActual = (href) => pathname === href || (href !== "/" && pathname?.startsWith(`${href}/`));

  /* ── Cursor (solo computador) ── */
  const alEntrar = (e) => {
    if (e.pointerType !== "mouse" || !window.matchMedia(PC).matches) return;
    clearTimeout(espera.current);
    setAbierto(true);
  };
  const alSalir = (e) => {
    if (e.pointerType !== "mouse" || !window.matchMedia(PC).matches) return;
    // Un instante de margen, por si el cursor se sale sin querer
    clearTimeout(espera.current);
    espera.current = setTimeout(() => setAbierto(false), 200);
  };
  const alPulsar = () => {
    // Con cursor ya se abrió al pasar por encima: el clic no debe cerrarlo
    const conCursor = puntero.current === "mouse" && window.matchMedia(PC).matches;
    puntero.current = "";
    setAbierto((v) => conCursor || !v);
  };

  // Mientras está abierto: Escape o un toque afuera lo cierran. En celular la página no se mueve
  useEffect(() => {
    if (!abierto) return;
    const pc = window.matchMedia(PC);
    const cierra = () => setAbierto(false);
    const tecla = (e) => {
      if (e.key !== "Escape") return;
      cierra();
      botonRef.current?.focus();
    };
    const afuera = (e) => !zonaRef.current.contains(e.target) && cierra();
    const root = document.documentElement;
    const overflowPrevio = root.style.overflow;

    if (!pc.matches) root.style.overflow = "hidden";
    window.addEventListener("keydown", tecla);
    document.addEventListener("pointerdown", afuera);
    pc.addEventListener("change", cierra);
    return () => {
      root.style.overflow = overflowPrevio;
      window.removeEventListener("keydown", tecla);
      document.removeEventListener("pointerdown", afuera);
      pc.removeEventListener("change", cierra);
    };
  }, [abierto]);

  /* ── Abrir y cerrar. Si cambia a mitad de camino, sigue desde donde va ── */
  useEffect(() => {
    if (!abierto && !animacion.current) return; // primera carga: ya está cerrado
    const panel = panelRef.current;
    const pc = window.matchMedia(PC).matches;
    const opciones = panel.querySelectorAll("[data-opcion]");
    const enCurso = animacion.current?.isActive();
    animacion.current?.kill();
    const tl = gsap.timeline();
    animacion.current = tl;
    const cerrado = pc ? { scale: 0, rotation: 6 } : { clipPath: "inset(0% -12px 100% -4px)" };
    const listo = pc ? { scale: 1, rotation: 0 } : { clipPath: "inset(0% -12px -12px -4px)" };

    if (abierto) {
      if (!enCurso) {
        gsap.set(panel, { clearProps: "all" });
        gsap.set(panel, { ...cerrado, transformOrigin: "calc(100% - 3.5rem) 0%" });
        gsap.set(opciones, { x: 24 });
      }
      tl.set(panel, { visibility: "visible" })
        .to(panel, { ...listo, duration: pc ? 0.4 : 0.35, ease: pc ? "back.out(1.4)" : "power3.out" }, 0)
        .to(opciones, { x: 0, duration: 0.35, ease: "power3.out", stagger: 0.05 }, 0.05);
    } else {
      tl.to(panel, { ...cerrado, duration: 0.22, ease: "power2.in" }).set(panel, { visibility: "hidden" });
    }
    if (!conMovimiento()) tl.progress(1);
  }, [abierto]);

  useEffect(
    () => () => {
      animacion.current?.kill();
      clearTimeout(espera.current);
    },
    []
  );

  return (
    <header className="tema-ud pointer-events-none sticky top-0 z-100 h-(--nav-hueco) shrink-0 pt-2 pr-3.5 pl-2 font-ud text-negro lg:pt-4 lg:pr-7 lg:pl-5">
      <div className="pointer-events-auto relative mx-auto grid h-16 max-w-[87.5rem] grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-3 border-4 border-negro bg-amarillo px-2 shadow-dura-6 lg:h-[4.75rem] lg:px-3 lg:shadow-dura-8">
        <a
          href={enlaceWhatsApp("Hola, Unión Digital. Quiero más información.")}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escríbenos por WhatsApp"
          className={`${BOTON} justify-self-start`}
        >
          <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" className="size-7">
            {STICKER_ICONS.whatsapp.map((d) => <path key={d} d={d} />)}
          </svg>
          <span className="hidden lg:inline">WhatsApp</span>
        </a>

        <Link href={RUTAS.inicio} onClick={cerrar} aria-label={`${FUNDACION.marca}, ir al inicio`} className="group flex h-12 min-w-0 items-center">
          <Logo className="h-auto w-80 max-w-56 sm:max-w-64 lg:max-w-80" />
        </Link>

        <div ref={zonaRef} onPointerLeave={alSalir} className="justify-self-end">
          <button
            ref={botonRef}
            type="button"
            onPointerEnter={alEntrar}
            onPointerDown={(e) => (puntero.current = e.pointerType)}
            onClick={alPulsar}
            aria-expanded={abierto}
            aria-controls="menu-paginas"
            aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
            className={`${BOTON} aria-expanded:translate-[3px] aria-expanded:bg-cian aria-expanded:shadow-none`}
          >
            <span aria-hidden="true" className="relative flex size-6 items-center justify-center">
              <span className={`absolute h-[3px] w-5 bg-negro transition-transform duration-200 ${abierto ? "rotate-45" : "-translate-y-[7px]"}`} />
              <span className={`absolute h-[3px] w-5 bg-negro transition-transform duration-200 ${abierto ? "scale-x-0" : ""}`} />
              <span className={`absolute h-[3px] w-5 bg-negro transition-transform duration-200 ${abierto ? "-rotate-45" : "translate-y-[7px]"}`} />
            </span>
            <span className="hidden lg:inline">Menú</span>
          </button>

          {/* El borde transparente de arriba une el menú con la barra: el cursor no lo cierra al cruzar */}
          <nav
            ref={panelRef}
            id="menu-paginas"
            aria-label="Páginas"
            inert={!abierto}
            onPointerEnter={alEntrar}
            className="invisible absolute -right-1 -left-1 top-full pt-4 lg:left-auto lg:w-[34rem] lg:pt-5"
          >
            <div className="flex max-h-[calc(100svh-6.5rem)] flex-col border-4 border-negro bg-lienzo shadow-dura-6 lg:max-h-[calc(100svh-9rem)] lg:shadow-dura-8">
              <div className="min-h-0 overflow-y-auto overscroll-contain" data-lenis-prevent>
                <ul className="divide-y-3 divide-negro">
                  {PAGINAS.map((p) => (
                    <li key={p.href} className="overflow-clip"><div data-opcion><Opcion {...p} activo={esActual(p.href)} onClick={cerrar} /></div></li>
                  ))}
                </ul>
                <ul className="grid grid-cols-2 gap-x-4 border-t-3 border-negro px-3 py-2 sm:px-4">
                  {SECCIONES.map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href} onClick={cerrar} className="flex min-h-11 items-center leading-tight font-semibold underline decoration-2 underline-offset-4 outline-offset-[-3px]! hover:text-enlace">{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
              {/* Fuera de la lista que se desliza: Donar siempre queda a la vista */}
              <div className="shrink-0 border-t-3 border-negro bg-amarillo p-3 sm:p-4">
                <Boton href={RUTAS.formularioDonar} chico onClick={cerrar} className="w-full">Donar</Boton>
              </div>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
