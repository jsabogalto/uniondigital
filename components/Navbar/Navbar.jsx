"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import DonateButton from "@/components/DonateButton/DonateButton";
import { STICKER_ICONS } from "@/components/Icons/Icons";

/* ─────────────────────────────────────────────────────────────────────────────
   Navbar — sin fondo: solo flotan el logo tipo sticker, WhatsApp y el menú.
   Las teclas redondas se hunden y se vuelven negras, como DonateButton.

   Computador: el menú se abre al pasar el cursor. La caja crece desde el centro
   del ícono hacia la izquierda y hacia abajo, y sus opciones aparecen mientras crece.
   Celular: se abre al tocar y baja como una cortina.
───────────────────────────────────────────────────────────────────────────── */

/* Tu número con el 57 adelante y sin espacios, p. ej. "573001234567" */
const WHATSAPP = "573135410348";
const MENSAJE = "Hola, Unión Digital. Quiero más información.";

const MENU = [
  {
    href: "/mantenimiento-de-computadores-a-domicilio",
    titulo: "Reparación responsable",
    descripcion: "Arreglamos tu computador a domicilio en Bogotá.",
    imagen: "/photos/donaciondecomputadoresenelcoleciosanmateo.jpeg",
    color: "bg-sol-200",
  },
  {
    href: "/",
    titulo: "Donación de computadores",
    descripcion: "Le damos una segunda vida al equipo que ya no usas.",
    imagen: "/photos/donacioncomputadorescolegios.jpeg",
    color: "bg-rosa-200",
  },
];

/* Formulario de donación de la página de inicio */
const DONAR = { href: "/#donar", label: "Donar un computador" };

/* Contorno blanco del logo: sigue la forma del dibujo. Las dos últimas sombras lo despegan del fondo */
const STICKER =
  "drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(1px 1px 0 #fff) drop-shadow(-1px -1px 0 #fff) drop-shadow(0 0.5px 0.5px rgb(26 26 26 / 0.45)) drop-shadow(0 3px 3px rgb(26 26 26 / 0.22))";

const PC = "(min-width: 768px)";
const conMovimiento = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── Tecla redonda ────────────────────────────────────────────────
   Reposa sobre su base. Al pasar el cursor, al tocarla o mientras el menú está
   abierto (aria-expanded) se hunde y se vuelve negra. */
function Tecla({ as: Tag = "button", cara = "bg-blanco", children, ...props }) {
  return (
    <Tag {...props} data-cursor="click" className="group relative z-10 mr-1 mb-1.5 block size-12 shrink-0 rounded-full select-none md:size-15">
      <span aria-hidden="true" className="absolute inset-0 translate-x-1 translate-y-1.5 rounded-full border-[2.4px] border-tinta bg-blanco" />
      <span
        className={`absolute inset-0 flex items-center justify-center rounded-full border-[2.4px] border-tinta text-tinta transition-[translate,background-color,color] duration-250 ease-press group-hover:translate-x-1 group-hover:translate-y-1.5 group-hover:bg-tinta group-hover:text-blanco group-active:translate-x-1 group-active:translate-y-1.5 group-active:bg-tinta group-active:text-blanco group-active:duration-75 group-aria-expanded:translate-x-1 group-aria-expanded:translate-y-1.5 group-aria-expanded:bg-tinta group-aria-expanded:text-blanco ${cara}`}
      >
        {children}
      </span>
    </Tag>
  );
}

/* Opción del menú: foto pequeña, título en su etiqueta y descripción.
   Con el cursor encima, la etiqueta tiembla y la foto se inclina dentro de su marco */
function Opcion({ href, titulo, descripcion, imagen, color, activo, onClick }) {
  const etiquetaRef = useRef(null);
  const fotoRef = useRef(null);

  const entrar = (e) => {
    if (e.pointerType !== "mouse" || !conMovimiento()) return;
    gsap.fromTo(etiquetaRef.current, { rotation: 0 }, { rotation: 3, duration: 0.17, repeat: -1, yoyo: true, ease: "steps(1)", overwrite: true });
    gsap.to(fotoRef.current, { rotation: 10, scale: 1.2, duration: 0.35, ease: "power2.out", overwrite: true });
  };
  const salir = () => {
    gsap.to(etiquetaRef.current, { rotation: 0, duration: 0.3, ease: "power2.out", overwrite: true });
    gsap.to(fotoRef.current, { rotation: 0, scale: 1, duration: 0.35, ease: "power2.out", overwrite: true });
  };
  useEffect(() => () => gsap.killTweensOf([etiquetaRef.current, fotoRef.current]), []);

  return (
    <Link href={href} onClick={onClick} onPointerEnter={entrar} onPointerLeave={salir} aria-current={activo ? "page" : undefined} className="group flex items-center gap-4">
      <span className="block size-22 shrink-0 overflow-hidden rounded-[1rem] border-2 border-tinta bg-concreto md:size-24">
        <span ref={fotoRef} className="relative block size-full">
          <Image src={imagen} alt="" fill sizes="110px" className="object-cover" />
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span ref={etiquetaRef} className={`inline-block rounded-2xl rounded-bl-none px-3 py-1.5 font-titulo text-xl leading-tight md:text-lg ${color}`}>{titulo}</span>
        <span className="mt-2 block text-base leading-snug font-medium text-pretty">{descripcion}</span>
      </span>
      <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" className="size-6 shrink-0 transition-transform duration-300 ease-pop group-hover:translate-x-1 max-[22rem]:hidden">
        <path d="M5 16.6C11 15.6 19 16.4 26.6 15.8" />
        <path d="M18.4 7.6C20.6 11 23.4 13.8 27 15.8C23.6 17.8 20.4 20.8 18.6 24.6" />
      </svg>
    </Link>
  );
}

const RAYA = "absolute h-[2.8px] w-6 rounded-full bg-current transition-[transform,opacity] duration-300 ease-soft md:w-7";

export default function Navbar() {
  const [abierto, setAbierto] = useState(false);
  const pathname = usePathname();
  const menuId = useId();

  const zonaRef = useRef(null); // WhatsApp + menú: al salir de aquí, el menú se cierra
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
    espera.current = setTimeout(() => setAbierto(false), 160);
  };
  const alPulsar = () => {
    // Con cursor ya se abrió al pasar por encima: el clic no debe cerrarlo
    const conCursor = puntero.current === "mouse" && window.matchMedia(PC).matches;
    puntero.current = "";
    setAbierto((v) => conCursor || !v);
  };

  // Cerrar al cambiar de ruta
  useEffect(() => {
    setAbierto(false);
  }, [pathname]);

  // Mientras está abierto: Escape o un toque afuera lo cierran. En celular la página no se mueve
  useEffect(() => {
    if (!abierto) return;
    const pc = window.matchMedia(PC);
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      cerrar();
      botonRef.current?.focus();
    };
    const afuera = (e) => !zonaRef.current.contains(e.target) && cerrar();
    const root = document.documentElement;
    const overflowPrevio = root.style.overflow;

    if (!pc.matches) root.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", afuera);
    pc.addEventListener("change", cerrar); // celular y computador se abren distinto

    return () => {
      root.style.overflow = overflowPrevio;
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", afuera);
      pc.removeEventListener("change", cerrar);
    };
  }, [abierto]);

  /* ── Abrir y cerrar. Si cambia a mitad de camino, sigue desde donde va ── */
  useEffect(() => {
    if (!abierto && !animacion.current) return; // primera carga: ya está cerrado
    const panel = panelRef.current;
    const boton = botonRef.current;
    const pc = window.matchMedia(PC).matches;
    const opciones = panel.querySelectorAll("[data-opcion]");
    const enCurso = animacion.current?.isActive();
    animacion.current?.kill();
    const tl = gsap.timeline();
    animacion.current = tl;

    if (abierto) {
      if (!enCurso) {
        gsap.set(panel, { clearProps: "all" });
        gsap.set(
          panel,
          pc
            ? {
                // Crece desde el centro del ícono del menú
                transformOrigin: `${boton.offsetLeft + boton.offsetWidth / 2 - panel.offsetLeft}px ${boton.offsetTop + boton.offsetHeight / 2 - panel.offsetTop}px`,
                scale: 0,
                opacity: 0,
              }
            : { clipPath: "inset(0% 0% 100% 0%)" }
        );
        gsap.set(opciones, { y: pc ? 14 : 30, opacity: 0 });
      }
      tl.set(panel, { visibility: "visible" });
      if (pc) tl.to(panel, { scale: 1, opacity: 1, duration: 0.85, ease: "expo.out" }, 0);
      else tl.to(panel, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.65, ease: "power3.inOut" }, 0);
      tl.to(opciones, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out", stagger: 0.07 }, pc ? 0.16 : 0.25);
    } else {
      tl.to(opciones, { y: 10, opacity: 0, duration: 0.18, ease: "power2.in" }, 0);
      if (pc) tl.to(panel, { scale: 0, opacity: 0, duration: 0.38, ease: "expo.in" }, 0.05);
      else tl.to(panel, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.45, ease: "power3.inOut" }, 0);
      tl.set(panel, { visibility: "hidden" });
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
    <>
      {/* Sombra: oscurece la página mientras el menú está abierto */}
      <div aria-hidden="true" className={`fixed inset-0 z-40 bg-tinta/40 transition-opacity duration-400 ease-soft ${abierto ? "opacity-100" : "pointer-events-none opacity-0"}`} />

      {/* La barra no tiene fondo y deja pasar los clics a la página: solo responden el logo y las teclas */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 text-tinta">
        {/* Alto = --nav-h (4.5rem celular · 5.5rem PC), definido en globals.css. En PC baja 1.25rem
            para que la caja del menú no quede pegada al borde de la pantalla */}
        <div className="container-site flex h-(--nav-h) items-center justify-between gap-6 md:mt-5">
          <Link href="/" onClick={cerrar} aria-label="Unión Digital, ir al inicio" className="group pointer-events-auto relative z-10 shrink-0">
            <Image
              src="/logo/uniondigital-final.svg"
              alt="Unión Digital – Fundación Reciclando Unidos"
              width={180}
              height={64}
              priority
              style={{ filter: STICKER }}
              className="h-10 w-auto transition-transform duration-300 ease-pop group-hover:scale-105 md:h-14"
            />
          </Link>

          <div ref={zonaRef} onPointerLeave={alSalir} className="pointer-events-auto flex items-center gap-2 md:relative md:gap-3">
            <Tecla as="a" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MENSAJE)}`} target="_blank" rel="noopener noreferrer" aria-label="Escríbenos por WhatsApp" cara="bg-menta-200">
              <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" className="size-7 md:size-8">
                {STICKER_ICONS.whatsapp.map((d) => <path key={d} d={d} />)}
              </svg>
            </Tecla>

            <Tecla
              ref={botonRef}
              type="button"
              onPointerEnter={alEntrar}
              onPointerDown={(e) => (puntero.current = e.pointerType)}
              onClick={alPulsar}
              aria-expanded={abierto}
              aria-controls={menuId}
              aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
            >
              <span className={`${RAYA} ${abierto ? "rotate-45" : "-translate-y-2"}`} />
              <span className={`${RAYA} ${abierto ? "opacity-0" : ""}`} />
              <span className={`${RAYA} ${abierto ? "-rotate-45" : "translate-y-2"}`} />
            </Tecla>

            {/* ── Menú: queda detrás del logo y de las teclas ── */}
            <nav
              ref={panelRef}
              id={menuId}
              aria-label="Principal"
              inert={!abierto}
              onPointerEnter={alEntrar}
              className="invisible absolute inset-x-0 top-0 rounded-b-[2rem] border-b-[2.4px] border-tinta bg-papel pt-(--nav-h) md:inset-x-auto md:-top-2.5 md:-right-2 md:w-[27.5rem] md:rounded-[2rem] md:border-[2.4px] md:bg-blanco md:pt-0"
            >
              <p data-opcion className="hidden h-22 items-center pl-6 font-titulo text-2xl md:flex">¿Qué quieres hacer?</p>
              <div className="container-site grid gap-4 pt-2 pb-5 md:px-6 md:pt-1 md:pb-6">
                <ul className="grid gap-4 sm:max-md:grid-cols-2 sm:max-md:gap-6">
                  {MENU.map((opcion, i) => (
                    <li key={opcion.href} data-opcion>
                      {i > 0 && <span aria-hidden="true" className="line-dashed mb-4 sm:max-md:hidden" />}
                      <Opcion {...opcion} activo={esActual(opcion.href)} onClick={cerrar} />
                    </li>
                  ))}
                </ul>
                <div data-opcion className="pt-1">
                  <DonateButton href={DONAR.href} label={DONAR.label} onClick={cerrar} fill="#1a1a1a" color="#fff" className="w-[calc(100%-6px)]" />
                </div>
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Espaciador: evita que el inicio de cada página quede debajo del logo */}
      <div aria-hidden="true" className="h-(--nav-h) md:h-[calc(var(--nav-h)+1.25rem)]" />
    </>
  );
}1