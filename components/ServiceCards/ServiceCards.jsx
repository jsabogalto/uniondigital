"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CajaDibujada from "@/components/CajaDibujada/CajaDibujada";
import { STICKER_ICONS } from "@/components/Icons/Icons";
import { CARDS_DATA } from "@/lib/data";
import { COLORS } from "@/lib/tokens";

/* ─────────────────────────────────────────────────────────────────────────────
   ServiceCards — cartas de servicios con los estilos base del sitio.

   PC (≥ 1024px): la sección se fija con las cartas apiladas y el mazo se abre en
                  abanico con el scroll.
                  Al pasar el mouse, la carta se endereza y las vecinas se apartan.
   Celular y tableta: las cartas se apilan una sobre otra (position: sticky).
   Con "reducir movimiento": abanico abierto, sin animaciones.

   Datos en lib/data.js → CARDS_DATA[] = { color, sticker, title, services[] }
   Opcional: icon = clave de STICKER_ICONS, para usar otro dibujo.
───────────────────────────────────────────────────────────────────────────── */

/* Scroll que toma cada parte, en alturas de pantalla: menos = más rápido */
const APERTURA = 0.9; // el mazo se abre en abanico
const PAUSA = 0.3; // descanso con el abanico abierto antes de seguir

const ANCHO = 22; // ancho de cada carta en PC, en % del contenedor
const GIROS_PC = [3, -4, 3, -5, 4];
const GIROS_MOVIL = [-2, 2, -3, 2.5, -1.5];

/* Los colores de CARDS_DATA, pasados a la paleta pastel del sitio */
const FONDOS = {
  green: COLORS.menta[200],
  darkblue: COLORS.cielo[200],
  orange: COLORS.sol[200],
  maroon: COLORS.rosa[200],
  pink: "#f0befa",
};

/* Dibujos de una sola línea (64×64) para los stickers que no están en Icons.jsx */
const DIBUJOS = {
  ...STICKER_ICONS,
  camera: [
    "M8 20C12 19.6 16 19.8 20 19.6L25 12H39L44 19.6C48 19.8 52 19.6 56 20C57.4 20.2 58 21 58 22.4L57.6 49C57.6 50.6 57 51.2 55.4 51.2L8.6 51.6C7 51.6 6.4 50.8 6.4 49.4L6 22.4C6 21 6.6 20.2 8 20Z",
    "M32 25C38 25 42.4 29.4 42.4 35C42.4 40.8 38 45 32 45C26 45 21.6 40.8 21.6 35C21.6 29.4 26 25 32 25Z",
  ],
  phone: [
    "M22 5C29 4.4 36 4.4 42 5C44 5.2 45 6.2 45 8L45.4 56C45.4 58 44.4 59 42.6 59L21.6 59.4C19.8 59.4 18.8 58.4 18.8 56.6L18.6 8C18.6 6.2 20 5.2 22 5Z",
    "M28 11H36M30.6 53H33.4",
  ],
  smiley: [
    "M32 6C47 5.8 58.2 17 58 32C58.2 47 47 58.2 32 58C17 58.2 5.8 47 6 32C5.8 17 17 5.8 32 6Z",
    "M23 23.5V28M41 23.5V28",
    "M19 37C22 44.5 27 47.6 32 47.6C37 47.6 42 44.5 45 37",
  ],
  hand: [
    "M20 35V14.5C20 9.5 27 9.5 27 14.5V29M27 29V9.5C27 4.5 34 4.5 34 9.5V29M34 29V12.5C34 7.5 41 7.5 41 12.5V31M41 31V19.5C41 14.5 48 14.5 48 19.5V41C48 52 41 59 32 59C24 59 20 55 16.5 48.5L9 36.5C6.4 32 12 28.4 15 32L20 38.5",
  ],
};

const MANCHA = "M50 5C75.5 4.4 95.3 24.6 95 50C95.3 75.4 75.6 95.4 50 95C24.4 95.4 4.6 75.5 5 50C4.7 24.5 24.5 5.3 50 5Z";
const SUBRAYADO = "M0 6.4C20 4.6 46 3.6 72 3.4C104 2.8 132 3 160 2.4L160 4.4C134 5.6 104 5.4 74 6C48 6.6 22 7.4 0.4 8.6Z";
const DIVISOR = "M0 3C36 2.2 70 3.4 104 2.6C138 2 170 3 200 2.4L200 4C168 4.8 136 4 102 4.6C68 5.4 34 4.4 0 5Z";
const CHULO = "M3 9.5L6.8 13.4L13.6 4";

function Sticker({ nombre }) {
  const paths = DIBUJOS[nombre] ?? DIBUJOS.heart;
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute -top-10 right-5 size-20 rotate-6 overflow-visible lg:right-10">
      <path d={MANCHA} fill={COLORS.blanco} stroke={COLORS.tinta} strokeWidth={3} />
      <g transform="translate(20 20) scale(0.94)" fill="none" stroke={COLORS.tinta} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
        {paths.map((d, i) => <path key={i} d={d} />)}
      </g>
    </svg>
  );
}

export default function ServiceCards() {
  const rootRef = useRef(null);
  const escenaRef = useRef(null);
  const mazoRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    const mm = gsap.matchMedia(root);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        "[data-subrayado]",
        { clipPath: "inset(0% 100% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power2.inOut", scrollTrigger: { trigger: root, start: "top 65%", once: true } }
      );
    });
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => abrirAbanico(escenaRef.current, mazoRef.current));
    mm.add("(min-width: 1024px) and (hover: hover)", () => apartarVecinas(mazoRef.current));
    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => hundirTapadas(mazoRef.current));

    return () => mm.revert();
  }, []);

  const n = CARDS_DATA.length;
  const solape = n > 1 ? (n * ANCHO - 100) / (n - 1) : 0; // % que cada carta monta sobre la anterior

  return (
    <section ref={rootRef} aria-labelledby="servicios-titulo" className="relative overflow-x-clip text-tinta">
      {/* Contenedor estable para React: GSAP mete aquí dentro su pin-spacer */}
      <div>
        <div ref={escenaRef} className="container-site py-16 lg:flex lg:min-h-[calc(100svh-var(--nav-h))] lg:flex-col lg:justify-center lg:py-4">
          <h2 id="servicios-titulo" className="text-h2 text-center text-4xl">
            Escríbenos para donar computadores{" "}
            <span className="relative inline-block">
              y mucho más
              <svg data-subrayado aria-hidden="true" viewBox="0 0 160 10" preserveAspectRatio="none" fill="currentColor" className="absolute top-[92%] left-0 h-2.5 w-full">
                <path d={SUBRAYADO} />
              </svg>
            </span>
          </h2>
          <p className="text-lead mx-auto mt-3 max-w-3xl text-center lg:mt-2 lg:max-w-none text-pretty">
            Recogemos gratis en Bogotá y Soacha el equipo que ya no usas, funcione o no. Lo reparamos y lo entregamos a niños, jóvenes y colegios.
          </p>

          <ul
            id="cards-wrapper"
            ref={mazoRef}
            className="mx-auto mt-20 flex w-full max-w-[21rem] flex-col gap-24 pb-10 lg:mt-[clamp(3.5rem,10svh,6rem)] lg:max-w-none lg:pb-4 lg:flex-row lg:gap-0"
          >
            {CARDS_DATA.map((card, i) => (
              <li
                key={card.color}
                data-card
                style={{
                  "--ancho": `${ANCHO}%`,
                  "--solape": i ? `${-solape}%` : "0%",
                  "--tope": `calc(var(--nav-h) + 3.75rem + ${i * 0.5}rem)`,
                  "--giro": `${GIROS_MOVIL[i % GIROS_MOVIL.length]}deg`,
                  "--giro-pc": `${GIROS_PC[i % GIROS_PC.length]}deg`,
                  zIndex: i + 1,
                }}
                className="sticky top-(--tope) lg:relative lg:top-auto lg:ml-(--solape) lg:w-(--ancho) lg:shrink-0"
              >
                {/* Tres capas para que no choquen: li = scroll, data-hover = mouse, caja = giro */}
                <div data-hover className="h-full">
                  <CajaDibujada
                    fill={FONDOS[card.color] ?? COLORS.blanco}
                    strokeWidth={2.4}
                    radius={24}
                    seed={51 + i * 9}
                    className="flex h-full min-h-[23rem] rotate-(--giro) flex-col px-6 pt-14 pb-8 lg:rotate-(--giro-pc) lg:pr-8 lg:pl-4 xl:pr-11 xl:pl-5"
                  >
                    <Sticker nombre={card.icon ?? card.sticker} />
                    <h3 className="text-h3 text-balance text-2xl">{card.title}</h3>
                    <svg aria-hidden="true" viewBox="0 0 200 6" preserveAspectRatio="none" fill="currentColor" className="my-4 block h-1.5 w-full shrink-0">
                      <path d={DIVISOR} />
                    </svg>
                    <ul className="grid gap-2.5">
                      {card.services.map((servicio) => (
                        <li key={servicio} className="text-body flex items-start gap-2.5 leading-snug font-medium">
                          <svg aria-hidden="true" viewBox="0 0 16 18" fill="none" className="mt-0.5 h-4.5 w-4 shrink-0">
                            <path d={CHULO} stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          {servicio}
                        </li>
                      ))}
                    </ul>
                  </CajaDibujada>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ── PC: el mazo apilado se abre en abanico con el scroll ──────────────────── */
function abrirAbanico(escena, mazo) {
  const cartas = gsap.utils.toArray("[data-card]", mazo);
  if (cartas.length < 2) return;

  // Alto real de --nav-h en píxeles, sin depender de qué <header> haya en la página
  const nav = () => {
    const regla = document.createElement("div");
    regla.style.cssText = "position:absolute;visibility:hidden;height:var(--nav-h)";
    escena.append(regla);
    const alto = regla.offsetHeight;
    regla.remove();
    return alto;
  };
  const cabe = () => escena.offsetHeight <= window.innerHeight - nav() + 2;

  const mitad = (cartas.length - 1) / 2;
  const alCentro = (i, carta) => mazo.offsetWidth / 2 - (carta.offsetLeft - mazo.offsetLeft + carta.offsetWidth / 2);
  const enMazo = { x: alCentro, y: (i) => (cartas.length - 1 - i) * -5, rotation: (i) => (i - mitad) * 2.5 };

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: escena,
      // En pantallas bajas se fija al llegar al final de la sección: así las cartas se ven completas
      start: () => (cabe() ? `top ${nav()}` : "bottom bottom"),
      end: () => `+=${window.innerHeight * (APERTURA + PAUSA)}`,
      pin: true,
      anticipatePin: 1,
      scrub: 0.3,
      invalidateOnRefresh: true,
    },
  });

  tl.fromTo(cartas, enMazo, { x: 0, y: 0, rotation: 0, duration: APERTURA, ease: "power1.inOut" })
    .to({}, { duration: PAUSA }); // descanso con el abanico abierto

  // Las fuentes cambian el alto de la página: al cargar, se recalculan las posiciones
  let activo = true;
  document.fonts?.ready.then(() => activo && ScrollTrigger.refresh());
  return () => void (activo = false);
}

/* ── PC: la carta bajo el mouse se endereza y las vecinas le abren espacio ─── */
function apartarVecinas(mazo) {
  const cartas = gsap.utils.toArray("[data-card]", mazo);
  const capas = cartas.map((c) => c.querySelector("[data-hover]"));
  const calma = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mover = { duration: calma ? 0 : 0.7, ease: "elastic.out(1, 0.7)", overwrite: true };

  const entrar = (activa) => {
    cartas.forEach((carta, i) => {
      gsap.set(carta, { zIndex: i === activa ? cartas.length + 1 : i + 1 });
      const lejos = Math.abs(i - activa);
      gsap.to(
        capas[i],
        i === activa
          ? { x: 0, y: -14, scale: 1.05, rotation: -GIROS_PC[i % GIROS_PC.length], ...mover }
          : { x: (Math.sign(i - activa) * 44) / lejos, y: 0, scale: 1, rotation: 0, ...mover }
      );
    });
  };
  const salir = () => {
    cartas.forEach((carta, i) => gsap.set(carta, { zIndex: i + 1 }));
    gsap.to(capas, { x: 0, y: 0, scale: 1, rotation: 0, ...mover });
  };

  // El evento va en el li, que no se mueve con el hover: así la carta no tiembla en el borde
  const alEntrar = cartas.map((_, i) => () => entrar(i));
  cartas.forEach((c, i) => c.addEventListener("mouseenter", alEntrar[i]));
  mazo.addEventListener("mouseleave", salir);
  return () => {
    cartas.forEach((c, i) => c.removeEventListener("mouseenter", alEntrar[i]));
    mazo.removeEventListener("mouseleave", salir);
  };
}

/* ── Celular: la carta tapada se encoge un poco, como al fondo del mazo ────── */
function hundirTapadas(mazo) {
  const cartas = gsap.utils.toArray("[data-card]", mazo);
  cartas.slice(0, -1).forEach((carta, i) => {
    gsap.to(carta.querySelector("[data-hover]"), {
      scale: 0.94,
      ease: "none",
      scrollTrigger: { trigger: cartas[i + 1], start: "top bottom", end: "top 20%", scrub: true },
    });
  });
}