"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import CajaDibujada from "@/components/CajaDibujada/CajaDibujada";
import DonateButton from "@/components/DonateButton/DonateButton";
import { STICKER_ICONS } from "@/components/Icons/Icons";
import RoughSticker from "@/components/RoughSticker/RoughSticker";

/* ─────────────────────────────────────────────────────────────────────────────
   ImpactStats — Cifras de impacto + dos tarjetas: donación de empresas y cómo medimos.
   Todo va dentro de una tarjeta azul de bordes redondos, con el ancho del sitio,
   y con las etiquetas de colores del Hero, el menú y el footer.
   Al entrar en pantalla: las tarjetas suben y los íconos aparecen como
   burbujas (crecen con rebote elástico de GSAP).
───────────────────────────────────────────────────────────────────────────── */

/* ── CO₂ evitado ──────────────────────────────────────────────────────────────
   Factor: 2,01 t de CO₂e evitadas (netas) por cada tonelada de residuos
   electrónicos reciclados. Fuente: Bond (2022), "The Carbon Footprint of WEEE",
   Lancaster University. Cámbialo si usan otra metodología. */
const CO2_T_PER_T = 2.01;

const fmt = (n) => new Intl.NumberFormat("es-CO").format(n);

/* ── Enlaces ───────────────────────────────────────────────────────────────── */
const DONAR = "/donar-computadores#donar";
const GUIA_EMPRESAS = "/blog/donacion-de-computadores-para-empresas-en-colombia-beneficios-y-requisitos";

/* Cuando la página termina de subir hasta el formulario, le avisa que abra la donación
   empresarial (ver FormularioDonacion). Si se abriera antes, frenaría el desplazamiento */
const abrirEmpresa = () => {
  const formulario = document.getElementById("donar");
  if (!formulario) return;
  let antes = null;
  const reloj = setInterval(() => {
    const y = Math.round(formulario.getBoundingClientRect().top);
    if (y === antes && Math.abs(y) < window.innerHeight / 2) {
      clearInterval(reloj);
      window.dispatchEvent(new Event("donar-empresa"));
    }
    antes = y;
  }, 120);
  setTimeout(() => clearInterval(reloj), 5000);
};

const EMPRESAS = [
  { icon: "house", texto: "Recogemos los equipos gratis en tu oficina." },
  { icon: "shield", texto: "Tu empresa recibe un certificado de donación." },
  { icon: "school", texto: "Llegan a niños y colegios que los necesitan." },
];

const MEDICION = [
  { icon: "laptop", texto: "Registramos cada computador que recibimos, reparamos y entregamos." },
  {
    icon: "cloud",
    texto: (
      <>
        Por cada tonelada reciclada se evitan 2,01 toneladas de CO<sub>2</sub>e, según un estudio de la Universidad de Lancaster.
      </>
    ),
  },
];

/* Etiqueta de color. Tiembla con el cursor encima */
function Etiqueta({ color, className = "text-xl", children }) {
  const ref = useRef(null);
  const entrar = (e) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(ref.current, { rotation: 0 }, { rotation: 3, duration: 0.17, repeat: -1, yoyo: true, ease: "steps(1)", overwrite: true });
  };
  const salir = () => gsap.to(ref.current, { rotation: 0, duration: 0.3, ease: "power2.out", overwrite: true });
  useEffect(() => () => gsap.killTweensOf(ref.current), []);

  return (
    <span
      ref={ref}
      onPointerEnter={entrar}
      onPointerLeave={salir}
      className={`block w-fit rounded-2xl rounded-bl-none px-2.5 py-1.5 font-titulo leading-tight font-normal whitespace-nowrap sm:px-3 ${color} ${className}`}
    >
      {children}
    </span>
  );
}

/* Tarjeta blanca con etiqueta, título, frases con ícono y botones abajo */
function Tarjeta({ etiqueta, color, titulo, puntos, children }) {
  return (
    <article className="flex flex-col items-start rounded-[1.1rem] bg-blanco p-5 sm:p-7 md:rounded-[1.9rem] lg:p-8">
      <Etiqueta color={color}>{etiqueta}</Etiqueta>
      <h3 className="mt-3 font-titulo text-3xl leading-tight text-balance">{titulo}</h3>
      <ul className="mt-5 grid gap-3">
        {puntos.map(({ icon, texto }) => (
          <li key={icon} className="flex items-center gap-3.5 text-lg leading-snug font-medium">
            <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${color}`}>
              <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" className="size-7">
                {STICKER_ICONS[icon].map((d) => <path key={d} d={d} />)}
              </svg>
            </span>
            <span>{texto}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-wrap gap-3 pt-6">{children}</div>
    </article>
  );
}

export default function ImpactStats({
  toneladas = 3,
  computadores = 72,
  colegios = 4,
  className = "",
}) {
  const rootRef = useRef(null);
  const co2Kg = Math.round(toneladas * CO2_T_PER_T * 1000);

  const STATS = [
    { id: "computadores", icon: "laptop", color: "bg-sol-200", bg: "var(--color-sol-200)", num: fmt(computadores), que: "Computadores", desc: "donados" },
    { id: "colegios", icon: "school", color: "bg-cielo-200", bg: "var(--color-cielo-200)", num: fmt(colegios), que: "Colegios", desc: "beneficiados" },
    { id: "toneladas", icon: "recycle", color: "bg-menta-200", bg: "var(--color-menta-200)", num: fmt(toneladas), que: "Toneladas", desc: "de residuos electrónicos reciclados" },
    { id: "co2", icon: "cloud", color: "bg-rosa-200", bg: "var(--color-rosa-200)", num: fmt(co2Kg), que: <>Kg de CO<sub>2</sub>e</>, desc: "evitados" },
  ];

  /* ── Animación: tarjetas que suben + íconos que aparecen como burbujas ── */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Se activa cuando el elemento se ve de verdad en la pantalla (una sola vez).
    // Funciona también dentro de DonarInfo, donde la sección sube con GSAP.
    const observadores = [];
    const alVerse = (el, animacion) => {
      const io = new IntersectionObserver(
        ([entrada]) => {
          if (!entrada.isIntersecting) return;
          animacion.play();
          io.disconnect();
        },
        { rootMargin: "0px 0px -15% 0px" }
      );
      io.observe(el);
      observadores.push(io);
    };

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Stickers del encabezado
        const encabezado = gsap.fromTo(
          "[data-pop-header]",
          { autoAlpha: 0, scale: 0, rotation: () => gsap.utils.random(-30, 30) },
          {
            autoAlpha: 1,
            scale: 1,
            rotation: (i) => (i === 0 ? -8 : 10),
            duration: 1.3,
            ease: "elastic.out(1, 0.45)",
            stagger: 0.15,
            transformOrigin: "50% 60%",
            paused: true,
          }
        );
        alVerse(root.querySelector("h2"), encabezado);

        // Tarjetas: suben; después los íconos "brotan" como burbujas
        const tl = gsap.timeline({ paused: true });
        tl.fromTo(
          "[data-card]",
          { autoAlpha: 0, y: 40 },
          { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.1 }
        ).fromTo(
          "[data-pop]",
          { autoAlpha: 0, scale: 0, rotation: () => gsap.utils.random(-25, 25) },
          {
            autoAlpha: 1,
            scale: 1,
            rotation: 0,
            duration: 1.2,
            ease: "elastic.out(1, 0.45)",
            stagger: 0.12,
            transformOrigin: "50% 60%",
          },
          "-=0.45"
        );
        alVerse(root.querySelector("[data-stats]"), tl);

        return () => observadores.forEach((io) => io.disconnect());
      });

      // Sin animaciones: todo visible de una vez
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-pop-header], [data-card], [data-pop]", { autoAlpha: 1 });
      });
    }, root);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="impacto"
      aria-labelledby="impacto-title"
      className={`pt-4 pb-10 md:pt-6 md:pb-14 ${className}`}
    >
      <div className="container-site">
        <div className="rounded-card bg-blue-100 p-3 pt-8 text-black sm:p-6 md:rounded-panel lg:p-10">
          {/* ── Encabezado ── */}
          <div className="flex items-center justify-between gap-10 px-2 sm:px-0">
            <div className="max-w-2xl">
              <h2
                id="impacto-title"
                className="text-h2 text-4xl"
              >
                Nuestro impacto
              </h2>
              <p className="text-lead mt-3 font-medium text-pretty">
                Somos un proyecto universitario. Cada computador que vuelve a encenderse es una nueva oportunidad de aprender.
              </p>
            </div>

            {/* Stickers decorativos: corazón + planta */}
            <div className="hidden shrink-0 items-start md:flex">
              <RoughSticker data-pop-header icon="heart" bg="var(--color-rosa-200)" seed={13} className="invisible size-22 lg:size-24" />
              <RoughSticker data-pop-header icon="plant" bg="var(--color-menta-200)" seed={17} className="invisible mt-6 -ml-3 size-22 lg:size-24" />
            </div>
          </div>

          {/* ── Cifras ── */}
          <ul data-stats className="mt-7 grid gap-3 min-[22rem]:grid-cols-2 md:mt-8 md:gap-5 lg:grid-cols-4">
            {STATS.map(({ id, icon, color, bg, num, que, desc }, i) => (
              <CajaDibujada
                key={id}
                as="li"
                data-card
                fill="#fff"
                stroke="#000"
                strokeWidth={2.2}
                radius={18}
                seed={30 + i * 9}
                className="group invisible flex flex-col items-center px-2 py-6 text-center md:py-7"
              >
                {/* El span hace el "saltito" en hover; el svg lo anima GSAP al entrar */}
                <span className="block transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110">
                  <RoughSticker data-pop icon={icon} bg={bg} seed={40 + i * 7} className="invisible size-20 md:size-24" />
                </span>
                <strong className="mt-3 font-titulo text-4xl leading-none font-normal md:text-5xl">
                  {num}
                </strong>
                <p className="mt-3 flex flex-col items-center text-lg leading-snug font-medium text-balance">
                  <Etiqueta color={color} className="mb-1.5 text-base sm:text-xl">{que}</Etiqueta>
                  {desc}
                </p>
              </CajaDibujada>
            ))}
          </ul>

          {/* ── Empresas | cómo medimos ── */}
          <div className="mt-3 grid gap-3 md:mt-5 md:grid-cols-2 md:gap-5">
            <Tarjeta etiqueta="Empresas" color="bg-cielo-200" titulo="Dona los equipos que tu empresa ya no usa" puntos={EMPRESAS}>
              <DonateButton href={DONAR} onClick={abrirEmpresa} label="Donar como empresa" size="sm" fill="#1a1a1a" color="#fff" seed={71} className="px-5! text-lg!" />
              <DonateButton href={GUIA_EMPRESAS} label="Ver beneficios" size="sm" seed={77} className="px-5! text-lg!" />
            </Tarjeta>

            <Tarjeta etiqueta="Cifras claras" color="bg-menta-200" titulo="Cómo medimos nuestro impacto" puntos={MEDICION}>
              <DonateButton href={DONAR} label="Dona tu computador" size="sm" seed={83} className="px-5! text-lg!" />
            </Tarjeta>
          </div>
        </div>
      </div>
    </section>
  );
}