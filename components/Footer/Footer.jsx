"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import DonateButton from "@/components/DonateButton/DonateButton";
import RoughSticker from "@/components/RoughSticker/RoughSticker";
import { STICKER_ICONS } from "@/components/Icons/Icons";
import { SOCIAL_ICONS } from "@/lib/data";

/* ─────────────────────────────────────────────────────────────────────────────
   Footer — línea dibujada · cuatro columnas · línea dibujada · logo grande con stickers.
   Mismo ancho, letras, teclas y colores que el resto del sitio.
───────────────────────────────────────────────────────────────────────────── */

/* Tu número con el 57 adelante y sin espacios, el mismo del Navbar */
const WHATSAPP = "573135410348";
const MENSAJE = "Hola, Unión Digital. Quiero ser voluntario.";

const FUNDACION = {
  nombre: "Fundación Ambiental Reciclando Unidos",
  nit: "901.930.206",
  resolucion: "2025032558639302738",
  correo: "hola@uniondigital.org",
  mapa: "https://maps.app.goo.gl/Lmuhe6dmFCXEAD8X9",
};

const STICKERS = [
  { icon: "heart", bg: "var(--color-rosa-200)", seed: 5, giro: -8 },
  { icon: "recycle", bg: "var(--color-menta-200)", seed: 8, giro: 6 },
  { icon: "laptop", bg: "var(--color-sol-200)", seed: 11, giro: -5 },
];

const conMovimiento = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── Línea dibujada ───────────────────────────────────────────────
   Es una forma rellena: por eso el grosor cambia. Cada punto es [x, y del centro, grosor]. */
function trazo(puntos) {
  const lado = (pts) =>
    pts
      .slice(1, -1)
      .map(([x, y], i) => {
        const [nx, ny] = pts[i + 2];
        return `Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
      })
      .join("") + `L${pts.at(-1).join(" ")}`;
  const arriba = puntos.map(([x, y, g]) => [x, y - g / 2]);
  const abajo = puntos.map(([x, y, g]) => [x, y + g / 2]).reverse();
  return `M${arriba[0].join(" ")}${lado(arriba)}L${abajo[0].join(" ")}${lado(abajo)}Z`;
}

const LINEA = trazo([
  [0, 6, 2], [28, 4.8, 3.2], [95, 4.2, 3.6], [150, 6, 3], [215, 5.6, 2.2], [285, 4.6, 3.4],
  [350, 5.6, 2.8], [430, 6, 3.6], [500, 7, 2.6], [575, 6, 3.4], [640, 5, 2.4], [720, 4.8, 3.6],
  [800, 5.6, 2.8], [870, 4.6, 3.4], [945, 5.4, 2.2], [1010, 6.4, 3.4], [1090, 5.6, 3], [1150, 6.6, 3.6], [1200, 5, 2],
]);

function LineaDibujada({ className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1200 10" preserveAspectRatio="none" fill="currentColor" className={`block h-2.5 w-full ${className}`}>
      <path d={LINEA} />
    </svg>
  );
}

/* Columna con su etiqueta de color. La etiqueta tiembla con el cursor encima, como en el menú */
function Columna({ titulo, color, children }) {
  const ref = useRef(null);
  const entrar = (e) => {
    if (e.pointerType !== "mouse" || !conMovimiento()) return;
    gsap.fromTo(ref.current, { rotation: 0 }, { rotation: 3, duration: 0.17, repeat: -1, yoyo: true, ease: "steps(1)", overwrite: true });
  };
  const salir = () => gsap.to(ref.current, { rotation: 0, duration: 0.3, ease: "power2.out", overwrite: true });
  useEffect(() => () => gsap.killTweensOf(ref.current), []);

  return (
    <div data-columna>
      <h2 ref={ref} onPointerEnter={entrar} onPointerLeave={salir} className={`w-fit rounded-2xl rounded-bl-none px-3 py-1.5 font-titulo text-xl leading-tight ${color}`}>
        {titulo}
      </h2>
      <div className="mt-4 text-lg leading-snug font-medium">{children}</div>
    </div>
  );
}

/* Enlace con el subrayado de dos trazos, que se vuelve a dibujar al pasar el cursor */
function EnlaceMapa() {
  const ref = useRef(null);
  const dibujar = () => {
    if (!conMovimiento()) return;
    gsap.fromTo(ref.current.children, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out", stagger: 0.1, overwrite: true });
  };
  const linea = { pathLength: 1, strokeDasharray: 1, stroke: "currentColor", strokeLinecap: "round", strokeWidth: 2 };
  return (
    <a href={FUNDACION.mapa} target="_blank" rel="noopener noreferrer" onPointerEnter={dibujar} className="relative mt-3 inline-block pt-1 pb-3 font-bold">
      Ver en Google Maps
      <svg ref={ref} aria-hidden="true" viewBox="0 0 169 10" fill="none" className="absolute bottom-0 left-0 h-auto w-full">
        <path d="M1 6.5661C56.3941 3.06082 112.187 1.20095 168 0.999878" {...linea} />
        <path d="M32.1313 8.63371C68.2147 6.92799 104.462 6.13378 140.695 6.25107" {...linea} />
      </svg>
    </a>
  );
}

/* Red social en una tecla redonda, igual a las del Navbar */
function TeclaRed({ href, label, svg }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} data-cursor="click" className="group relative mr-1 mb-1.5 block size-12 shrink-0 rounded-full select-none">
      <span aria-hidden="true" className="absolute inset-0 translate-x-1 translate-y-1.5 rounded-full border-[2.4px] border-tinta bg-blanco" />
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center rounded-full border-[2.4px] border-tinta bg-blanco fill-current text-tinta transition-[translate,background-color,color] duration-250 ease-press group-hover:translate-x-1 group-hover:translate-y-1.5 group-hover:bg-tinta group-hover:text-blanco group-active:translate-x-1 group-active:translate-y-1.5 group-active:bg-tinta group-active:text-blanco group-active:duration-75 [&_[fill]:not([fill=none])]:fill-current [&_[stroke]:not([stroke=none])]:stroke-current [&_svg]:size-6"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </a>
  );
}

export default function Footer() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      /* ── Entrada: las columnas suben y los stickers brotan al llegar a ellos ── */
      const columnas = root.querySelectorAll("[data-columna]");
      const dibujos = root.querySelectorAll("[data-dibujo]");
      gsap.set(columnas, { y: 28, autoAlpha: 0 });
      gsap.set(dibujos, { scale: 0, transformOrigin: "50% 60%" });

      const observador = new IntersectionObserver(
        (entradas) =>
          entradas.forEach(({ isIntersecting, target }) => {
            if (!isIntersecting) return;
            observador.unobserve(target);
            if (target.hasAttribute("data-stickers")) gsap.to(dibujos, { scale: 1, duration: 1.2, ease: "elastic.out(1, 0.45)", stagger: 0.12 });
            else gsap.to(target.children, { y: 0, autoAlpha: 1, duration: 0.7, ease: "power3.out", stagger: 0.08 });
          }),
        { threshold: 0.1 }
      );
      root.querySelectorAll("[data-columnas], [data-stickers]").forEach((el) => observador.observe(el));
      return () => observador.disconnect();
    });

    /* ── El cursor empuja los stickers cuando pasa rápido cerca de ellos ── */
    mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
      const stickers = gsap.utils.toArray(root.querySelectorAll("[data-sticker]"));
      const limitar = gsap.utils.clamp(-40, 40);
      const RADIO = 180;
      let antes = null;

      const mover = (e) => {
        const [dx, dy] = antes ? [e.clientX - antes[0], e.clientY - antes[1]] : [0, 0];
        antes = [e.clientX, e.clientY];
        if (Math.hypot(dx, dy) < 3) return;
        stickers.forEach((sticker) => {
          const r = sticker.getBoundingClientRect();
          const distancia = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
          if (distancia > RADIO) return;
          const fuerza = 3 * (1 - distancia / RADIO);
          const x = limitar(dx * fuerza);
          gsap
            .timeline({ defaults: { overwrite: "auto" } })
            .to(sticker, { x, y: limitar(dy * fuerza), rotation: x * 0.25, duration: 0.18, ease: "power3.out" })
            .to(sticker, { x: 0, y: 0, rotation: 0, duration: 1.1, ease: "elastic.out(1, 0.35)" });
        });
      };
      const salir = () => (antes = null);
      root.addEventListener("pointermove", mover);
      root.addEventListener("pointerleave", salir);
      return () => {
        root.removeEventListener("pointermove", mover);
        root.removeEventListener("pointerleave", salir);
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <footer ref={rootRef} className="overflow-x-clip bg-papel text-tinta">
      <div className="container-site pb-8 md:pb-10">
        <LineaDibujada />

        <div data-columnas className="grid gap-x-8 gap-y-9 pt-10 pb-9 sm:grid-cols-2 md:pt-12 lg:grid-cols-[1.12fr_0.85fr_1.05fr_1.12fr] lg:pb-10">
          <Columna titulo="¿Buscas voluntariado?" color="bg-sol-200">
            <p className="text-pretty">Cuéntanos que quieres ayudar y te respondemos.</p>
            <DonateButton
              href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MENSAJE)}`}
              target="_blank"
              rel="noopener noreferrer"
              size="sm"
              fill="var(--color-menta-200)"
              className="mt-4 px-4!"
              contentClassName="flex items-center gap-2 whitespace-nowrap"
            >
              <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={4.8} strokeLinecap="round" strokeLinejoin="round" className="size-6 shrink-0">
                {STICKER_ICONS.whatsapp.map((d) => <path key={d} d={d} />)}
              </svg>
              Escríbenos por WhatsApp
            </DonateButton>
          </Columna>

          <Columna titulo="Ubicación" color="bg-cielo-200">
            <address className="not-italic">
              Cl. 28b #7D 04
              <br />
              Soacha, Cundinamarca
            </address>
            <EnlaceMapa />
          </Columna>

          <Columna titulo="Información legal" color="bg-rosa-200">
            <p>
              {FUNDACION.nombre}
              <br />
              NIT {FUNDACION.nit}
            </p>
            <p className="mt-3 text-base">
              Régimen Tributario Especial.
              <br />
              Resolución DIAN: <span className="whitespace-nowrap">{FUNDACION.resolucion}</span>
            </p>
          </Columna>

          <Columna titulo="Contacto" color="bg-menta-200">
            <a href={`mailto:${FUNDACION.correo}`} className="font-bold break-words underline decoration-coral decoration-[3px] underline-offset-[6px] transition-colors duration-200 hover:decoration-tinta">
              {FUNDACION.correo}
            </a>
            <p className="mt-3 text-base text-pretty">
              Para donar,{" "}
              <Link href="/#donar" className="font-bold underline underline-offset-4">
                llena el formulario
              </Link>{" "}
              y nos comunicaremos contigo.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {SOCIAL_ICONS.map((red) => <TeclaRed key={red.label} {...red} />)}
            </div>
          </Columna>
        </div>

        {/* La misma línea al revés, para que no se vean idénticas */}
        <LineaDibujada className="-scale-x-100" />

        <div className="grid items-center gap-7 pt-8 md:grid-cols-[1.6fr_1fr] md:gap-12 md:pt-10 lg:gap-16">
          <Logo />
          <div className="flex flex-col-reverse gap-5 sm:max-md:flex-row-reverse sm:max-md:items-center sm:max-md:gap-8 md:flex-col">
            <div data-stickers className="flex shrink-0 gap-2">
              {STICKERS.map(({ giro, ...sticker }) => (
                <span key={sticker.icon} data-sticker className="block">
                  <span className="block" style={{ rotate: `${giro}deg` }}>
                    <RoughSticker data-dibujo {...sticker} className="block size-18 lg:size-20" />
                  </span>
                </span>
              ))}
            </div>
            <p className="text-lead text-pretty">
              Unión Digital es una propuesta de la fundación: reparamos computadores en desuso y los entregamos a
              estudiantes y colegios que los necesitan.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ── Logo grande: un solo trazo, toma el color del texto ───────── */
function Logo() {
  return (
    <svg role="img" aria-label="Unión Digital" viewBox="0 0 600 205" fill="currentColor" className="block h-auto w-full">
      <path d={LOGO} />
    </svg>
  );
}

const LOGO =
  "M 135.94,202.64 C 125.67,199.87 120,194.05 120,186.3 c 0,-11.73 9.88,-16.5 23.21,-11.2 6.82,2.71 14.12,2.78 17.64,0.17 C 164.52,172.56 168,167.19 168,164.24 c 0,-2.44 -0.07,-2.46 -5.75,-1.6 -3.16,0.48 -9.45,0.81 -13.97,0.74 -6.75,-0.1 -9.22,-0.6 -13.73,-2.81 -20.65,-10.1 -18.67,-40.28 3.38,-51.53 9.6,-4.9 25.6,-6.4 36.27,-3.4 10.43,2.93 18.06,11.85 20.68,24.16 0.62,2.91 1.12,9.8 1.12,15.29 0,25.12 -9.05,44.33 -24.86,52.75 -10.57,5.64 -24.86,7.58 -35.2,4.79 z m 28.11,-64.18 C 169.96,132.79 167.01,126 158.65,126 c -9.71,0 -16.06,10.59 -8.96,14.94 3.28,2.01 11.07,0.66 14.36,-2.49 z M 400.5,188.32 c -9.57,-2.15 -14.52,-6.08 -17.42,-13.84 -3.2,-8.55 -6.32,-32.03 -6.46,-48.5 -0.11,-13.65 0.03,-14.81 2.38,-19.38 C 382.04,100.68 386.5,98 393.28,98 c 10.78,0 14.66,5.56 14.69,21.03 0.01,5.24 -0.46,13.34 -1.05,18 -1.37,10.83 -0.5,18.19 2.56,21.76 2.26,2.62 2.65,2.71 11.01,2.42 13.99,-0.48 19.5,2.71 19.5,11.29 0,7.98 -5.93,13.41 -16.92,15.5 -5.3,1 -18.71,1.2 -22.58,0.33 z m -196.07,-4.83 c -4.26,-4.52 -4.77,-8.05 -4.24,-29.25 0.37,-14.83 0.67,-17.22 2.63,-20.97 2.89,-5.54 6.41,-7.76 12.31,-7.76 9.4,0 13.88,7.7 14.65,25.18 C 230.82,174.23 224.85,187 212.79,187 c -4.48,0 -5.43,-0.4 -8.36,-3.51 z m 52.03,1.69 c -4.83,-2.27 -8.8,-6.74 -10.59,-11.91 -1.46,-4.22 -1.76,-18.13 -0.61,-28.78 0.42,-3.85 0.37,-7.6 -0.1,-8.32 -0.47,-0.73 -2.84,-1.77 -5.26,-2.31 -8.07,-1.81 -11.51,-7.65 -8.39,-14.24 1.77,-3.74 7.16,-6.62 12.36,-6.62 3.35,0 5.66,-2.33 6.57,-6.6 0.36,-1.7 2.21,-4.6 4.1,-6.44 2.93,-2.84 4.31,-3.4 9.27,-3.76 5.08,-0.37 6.19,-0.11 8.67,2.02 2.03,1.75 3.01,3.7 3.43,6.86 L 276.5,109.5 l 7,0.56 c 10.17,0.82 13.5,3.2 13.5,9.65 0,6.13 -5.24,9.93 -15.13,10.96 -3.89,0.41 -6.84,1.3 -7.96,2.42 -3.81,3.81 -5.25,17.41 -2.42,22.88 1.21,2.34 2.51,3.09 6.97,4.01 6.46,1.34 9.25,3.37 10.44,7.59 0.96,3.42 -0.63,9.36 -3.29,12.31 -5.52,6.1 -21.32,8.98 -29.15,5.3 z M 56,183.73 C 51.52,181.36 51.48,181.35 46.5,183.13 40.3,185.34 29.1,185.52 22.43,183.52 15.51,181.43 8.29,175.55 4.6,169 1.71,163.87 1.5,162.83 1.5,153.5 1.5,144.59 1.8,142.88 4.28,137.84 11.2,123.74 29,116.02 44.75,120.29 l 5.25,1.42 v -8.4 C 50,100 53.69,95.39 63.67,96.22 71.13,96.84 75.27,100.88 78.29,110.49 80.25,116.72 80.5,119.68 80.5,137 c 0,20.82 -1.43,31.01 -5.43,38.87 -2.03,3.99 -7.31,9.12 -9.39,9.15 -0.65,0.01 -2.07,0.26 -3.18,0.55 -1.12,0.3 -3.98,-0.51 -6.5,-1.84 z m -13.71,-22.09 c 4.52,-1.91 6.8,-4.83 7.43,-9.51 0.47,-3.52 0.16,-4.41 -2.51,-7.08 C 44.78,142.62 43.3,142 39.98,142 c -5.22,0 -9.5,2.46 -11.47,6.61 -2.05,4.33 -1.91,6.62 0.62,9.84 3.54,4.49 7.68,5.5 13.14,3.19 z m 314.98,22.88 c -1.96,-0.85 -4.42,-3.31 -6.21,-6.21 -4.89,-7.89 -4.52,-7.77 -10.38,-3.34 -7.62,5.75 -14.04,8.29 -22.16,8.78 -6.19,0.37 -7.64,0.09 -12.49,-2.41 -10.65,-5.48 -15.58,-15.89 -14.8,-31.23 0.35,-6.89 1,-9.69 3.25,-14.1 4.11,-8.05 7.87,-12.38 14.72,-16.95 9.09,-6.07 17.72,-8.36 29.67,-7.88 8.44,0.34 10.36,0.76 14.49,3.18 8.43,4.94 10.87,9.57 17.23,32.66 2.04,7.42 4.43,16.06 5.29,19.19 1.5,5.39 1.48,5.93 -0.41,10.48 -3.38,8.15 -10.45,11.21 -18.18,7.85 z m -25.67,-30.45 c 5.65,-3.24 8.3,-6.59 9.09,-11.49 0.44,-2.73 0.06,-3.63 -2.31,-5.5 -3.39,-2.67 -6.61,-2.3 -13.09,1.5 C 320.31,141.49 315,148.2 315,151.58 c 0,6.06 8.21,7.29 16.59,2.48 z M 91.61,182.91 c -5,-3.93 -5.86,-7.08 -5.75,-21.1 0.22,-27.78 4.26,-37.19 15.96,-37.19 10.52,0 14.48,6.61 14.37,23.96 -0.11,18.02 -4.4,31.41 -11.18,34.92 -4.21,2.18 -10.22,1.91 -13.4,-0.58 z M 501.97,178.58 C 479.69,173.9 460.41,160.22 450.74,142.21 440.47,123.11 440.24,95.78 450.2,78 c 8.9,-15.9 24.67,-29 34.89,-29 4.61,0 9.47,3.75 10.41,8.03 1.18,5.38 -0.44,8.82 -7.93,16.83 -8.15,8.72 -11.88,15.66 -13.69,25.46 -3.12,16.94 6.04,35.04 21.77,43.02 9.08,4.6 15.6,5.92 27.31,5.52 10.24,-0.35 11.1,-0.55 19.19,-4.56 16.09,-7.97 24.83,-20.17 25.65,-35.8 0.75,-14.24 -4.66,-26.71 -16.16,-37.29 -4.01,-3.69 -6.26,-9.6 -5.22,-13.73 0.38,-1.5 1.97,-4.01 3.55,-5.59 C 552.33,48.51 553.7,48 557.61,48 c 7.05,0 12.86,3.29 21.92,12.42 14.13,14.22 20.39,31.11 19.13,51.58 -0.65,10.64 -2.47,17.65 -6.84,26.5 -8.83,17.85 -26.15,31.47 -48.37,38.04 -11.06,3.27 -30.97,4.24 -41.49,2.04 z M 94.36,117.95 c -3.69,-2.37 -5.73,-6.7 -5.54,-11.78 0.35,-9.3 11.56,-14.94 20.9,-10.51 6.71,3.18 9.04,10.58 5.46,17.27 -3.59,6.69 -14.2,9.25 -20.81,5.02 z M 204.9,117.74 c -7.55,-5.03 -8.63,-13.79 -2.53,-20.45 2.72,-2.97 4.1,-3.63 8.43,-4.05 6.18,-0.59 10.3,0.89 13.72,4.96 3.03,3.6 3.36,10.47 0.73,14.98 -3.77,6.46 -14.04,8.75 -20.35,4.55 z m 308,-8 c -6.49,-4.33 -6.72,-5.63 -7.08,-41.24 -0.3,-29.65 -0.18,-32.28 1.55,-35.77 C 510.3,26.83 514.36,24.5 521.68,24.5 c 7.13,0 10.74,2.01 13.57,7.57 1.56,3.05 1.75,6.94 1.75,35.52 0,31.46 -0.04,32.18 -2.27,36.39 -4.13,7.8 -14.6,10.56 -21.83,5.75 z M 65,92.97 C 41.95,90.51 32.8,80.95 30.05,56.41 27.82,36.48 35.14,25.8 50.06,27.23 c 10.54,1.01 14.06,6.37 14.93,22.68 0.34,6.38 1.16,12.58 1.82,13.79 3.14,5.71 10.06,6.96 15.1,2.73 4.14,-3.48 5.46,-8.91 4.78,-19.63 -0.65,-10.27 0.35,-14.63 4.42,-19.26 7.09,-8.07 20.64,-6.74 25.41,2.5 3.7,7.16 3.94,26.1 0.48,38.14 C 111.98,85.66 90.86,95.73 65,92.97 Z m 197.87,-3.48 C 255.78,87.22 248.86,82.09 246.01,77 c -2.17,-3.88 -2.51,-5.74 -2.5,-13.5 0.01,-7.78 0.37,-9.68 2.65,-14 5.57,-10.56 15.08,-17.18 28.87,-20.1 23.99,-5.08 43.94,8.62 44.26,30.39 0.19,12.94 -7.25,22.95 -21.03,28.29 -7.5,2.9 -28.15,3.73 -35.38,1.41 z m 22.85,-22.16 c 3.88,-1.84 7.27,-6.56 7.28,-10.13 0,-1.26 -1.1,-3.4 -2.45,-4.75 -4.65,-4.65 -17.34,-2.45 -20.56,3.57 -1.37,2.56 -1.23,7.28 0.26,9.16 3.23,4.05 9.6,4.93 15.47,2.15 z m 48.62,21.58 c -3.97,-1.16 -8.32,-6.21 -8.38,-9.74 -0.6,-31.35 -0.4,-46.07 0.67,-48.85 1.53,-4 4.49,-5.94 11.22,-7.39 5.97,-1.28 13.29,-0.03 16.43,2.81 1.63,1.47 2.24,1.45 7.5,-0.22 23.33,-7.4 39.77,2.23 43.3,25.37 1.83,12 -0.23,25.92 -4.72,31.85 C 397.11,87.04 393.11,89 387.57,89 c -3.6,0 -5.21,-0.6 -7.8,-2.92 L 376.5,83.16 376.8,70.51 c 0.18,-7.41 -0.15,-14.04 -0.8,-16 -1.52,-4.61 -5.25,-6.87 -10.22,-6.21 -7.49,1 -10.42,6.12 -12.29,21.46 -0.88,7.21 -1.88,11.28 -3.2,13.05 -4.19,5.61 -10.02,7.84 -15.96,6.1 z M 133.09,87.72 c -6.78,-2.42 -7.55,-4.76 -7.91,-23.86 -0.5,-26.88 1.5,-34.1 10.76,-38.83 10.67,-5.45 33.11,-4.69 45.18,1.53 C 194.43,33.41 200,44.65 200,64.64 c 0,10.87 -0.85,14.48 -4.25,18.12 -4.57,4.88 -14.63,4.82 -19.57,-0.13 -2.23,-2.23 -2.59,-3.66 -3.26,-13.07 -0.83,-11.63 -2.62,-16.62 -7.16,-19.94 -2.17,-1.58 -3.31,-1.81 -5.4,-1.06 -4.81,1.71 -6.56,5.42 -7.43,15.69 -0.96,11.34 -1.61,14.31 -4.06,18.39 -2.88,4.8 -10.07,7.12 -15.77,5.08 z M 219,87.35 c -5.92,-2.36 -10.07,-10.72 -12.05,-24.27 -2.94,-20.09 2.72,-29.23 17.24,-27.83 9.09,0.87 13.17,6.2 14.82,19.34 1.82,14.5 -0.86,25.98 -7.14,30.67 -2.66,1.99 -10.1,3.2 -12.86,2.09 z m -8.67,-58.41 c -6.22,-3.08 -8.69,-9.23 -6.27,-15.62 4.59,-12.12 24.51,-15.42 30.97,-5.13 2.54,4.05 2.25,11.18 -0.62,15.15 -2.65,3.66 -10.93,7.66 -15.86,7.66 -2.23,-0 -5.93,-0.93 -8.22,-2.06 z m 61.7,-4.91 C 267.96,19.96 272.02,12.72 282.42,5.5 c 5.11,-3.54 6.42,-4 11.56,-4 C 301.27,1.5 304,3.56 304,9.05 c 0,3.06 -0.67,4.33 -3.7,6.99 -4.98,4.37 -15.5,9.17 -21.32,9.73 -3.92,0.38 -5.12,0.08 -6.95,-1.75 z";