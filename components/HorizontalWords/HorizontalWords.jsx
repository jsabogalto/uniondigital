"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RoughSticker from "@/components/RoughSticker/RoughSticker";

gsap.registerPlugin(ScrollTrigger);

/* Ritmo del desplazamiento
   INICIO  dónde está la primera letra cuando la sección empieza a asomarse
   LLEGADA dónde está cuando la sección ocupa toda la pantalla
           (0 = borde izquierdo, 0.5 = mitad, 1 = borde derecho)
   PIN     píxeles de scroll que la sección queda fija: menos = más rápido */
const INICIO = 0.75;
const LLEGADA = 0.25;
const PIN = 1800;
const MARGEN = 0.25; // el px-[25vw] de la pista

const TITLE = "dale una segunda vida a tu computador";

/* Stickers dibujados a mano (RoughSticker + íconos de components/Icons/Icons.jsx).
   La posición usa [transform:...] (y no -translate-x-1/2, etc.) porque GSAP anima
   scale/rotation/yPercent sobre ese mismo elemento: así conserva la posición inicial. */
const STICKERS = [
  {
    // Reciclaje: mancha redonda verde con el ícono en blanco
    icon: "recycle",
    bg: "#29725f",
    iconColor: "#fff",
    seed: 81,
    className: "left-[22.5%] w-[6.5em] [transform:translate(-50%,-110%)]",
  },
  {
    // Planta: mancha azul
    icon: "plant",
    bg: "#82a0ff",
    iconColor: "#000",
    seed: 87,
    className: "left-1/2 w-[7.5em] [transform:translate(-50%,10%)]",
  },
  {
    // Corazón: mancha rosada
    icon: "heart",
    bg: "#f8808a",
    iconColor: "#000",
    seed: 93,
    className: "left-[79%] w-[7.5em] [transform:translate(-50%,-100%)]",
  },
];

export default function HorizontalWords() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const container = sectionRef.current;
      const track = container.querySelector("[data-hw-track]");
      const letters = container.querySelectorAll("[data-hw-letter]");
      const stickers = container.querySelectorAll("[data-hw-sticker]");
      const arrows = container.querySelectorAll("[data-hw-arrow] path");

      // --- Entrada + pin ---
      const entranceDistance = window.innerHeight;
      const pinnedDistance = PIN;

      const scrollTween = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top bottom",
          end: () => `+=${entranceDistance + pinnedDistance}`,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      scrollTween
        .fromTo(
          track,
          { x: () => window.innerWidth * (INICIO - MARGEN) },
          { x: () => window.innerWidth * (LLEGADA - MARGEN), ease: "none", duration: entranceDistance }
        )
        .to(track, {
          x: () => -(track.scrollWidth - window.innerWidth * 0.5),
          ease: "none",
          duration: pinnedDistance,
        });

      ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: () => `+=${pinnedDistance}`,
        pin: true,
        pinSpacing: true,
        invalidateOnRefresh: true,
      });

      // Rebote de cada letra
      letters.forEach((letter) => {
        gsap.from(letter, {
          yPercent: (Math.random() - 0.5) * 500,
          rotation: (Math.random() - 0.5) * 60,
          ease: "elastic.out(1.2, 1)",
          scrollTrigger: {
            trigger: letter,
            containerAnimation: scrollTween,
            start: "left 90%",
            end: "left 50%",
            scrub: 0.5,
          },
        });
      });

      // Rebote de stickers
      stickers.forEach((sticker) => {
        gsap.from(sticker, {
          scale: 0,
          yPercent: (Math.random() - 0.5) * 400,
          rotation: (Math.random() - 0.5) * 60,
          ease: "elastic.out(1.2, 1)",
          scrollTrigger: {
            trigger: sticker,
            containerAnimation: scrollTween,
            start: "left 90%",
            end: "left 50%",
            scrub: 0.5,
          },
        });
      });

      // Flechas que se dibujan
      arrows.forEach((path) => {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 1,
          scrollTrigger: {
            trigger: path.parentElement,
            containerAnimation: scrollTween,
            start: "left 90%",
            end: "left 50%",
            scrub: 0.5,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const words = TITLE.split(" ");

  return (
    /* Contenedor estable para React: GSAP mete aquí dentro su pin-spacer */
    <div>
    <section
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden text-black"
    >
      {/* Pista que se desplaza en horizontal (GSAP anima su "x") */}
      <div
        data-hw-track
        className="absolute top-[45%] flex items-center px-[25vw] whitespace-nowrap [transform:translateY(-50%)]"
      >
        <div className="relative w-full">
          {/* Flecha inicial */}
          <svg
            data-hw-arrow
            aria-hidden="true"
            viewBox="0 0 386 127"
            fill="none"
            className="absolute bottom-full left-1/2 w-[23.75em] -translate-x-[160%] -translate-y-[35%]"
          >
            <path
              d="M2 123C9 35.9999 84.5 17 124 25.9999C217.764 47.3635 207 115 177.5 123C105.777 142.45 110.737 1.99991 232.5 2C310.5 2.00006 366.5 79 376 118L356.5 105.5"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 123C9 35.9999 84.5 17 124 25.9999C217.764 47.3635 207 115 177.5 123C105.777 142.45 110.737 1.99991 232.5 2C310.5 2.00006 366.5 79 376 118L384 97"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Stickers */}
          {STICKERS.map(({ icon, bg, iconColor, seed, className }) => (
            <span
              key={icon}
              aria-hidden="true"
              data-hw-sticker
              className={`absolute top-1/2 z-10 block aspect-square ${className}`}
            >
              <RoughSticker icon={icon} bg={bg} iconColor={iconColor} seed={seed} className="size-full" />
            </span>
          ))}

          {/* Flecha final */}
          <svg
            data-hw-arrow
            aria-hidden="true"
            viewBox="0 0 140 127"
            fill="none"
            className="absolute top-1/2 left-full w-[8.4375em] translate-x-1/2"
          >
            <path
              d="M2.03125 2.42188C100.469 2.42188 130.156 52.4219 118.437 125.078L99.6875 107.891"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2.03125 2.42188C100.469 2.42188 130.156 52.4219 118.438 125.078L137.969 110.234"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Título: cada letra es un span para animarla por separado */}
          <h2
            aria-label={TITLE}
            className="relative z-[2] m-0 text-[9vw] leading-none text-black font-bold whitespace-nowrap lowercase"
          >
            {words.map((word, w) => (
              <span key={w} aria-hidden="true">
                {[...word].map((char, c) => (
                  <span key={c} data-hw-letter className="relative inline-block">
                    {char}
                  </span>
                ))}
                {w < words.length - 1 && " "}
              </span>
            ))}
          </h2>
        </div>
      </div>

      {/* Texto inferior (fijo, centrado) */}
      <div className="absolute top-1/2 left-1/2 z-20 flex w-max -translate-x-1/2 translate-y-[9em] flex-col items-center text-center max-md:w-full max-md:px-6">
        <p className="m-0 max-w-[40em] text-[1.8rem] leading-[1.4] font-[450] max-md:max-w-full max-md:text-xl max-md:leading-[1.2] max-md:wrap-break-word max-md:whitespace-normal">
          La basura electrónica crece <em>y</em> la brecha digital también.
          <br />
          Damos nueva vida a computadores dañados o en desuso para que
          <br />
          niños de Bogotá y Soacha aprendan tecnología y cuiden el planeta.
        </p>
      </div>
    </section>
    </div>
  );
}