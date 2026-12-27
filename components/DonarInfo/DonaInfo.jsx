"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import DonateButton from "@/components/DonateButton/DonateButton";
import ImpactStats from "@/components/ImpactStats/ImpactStats";
import { STICKER_ICONS } from "@/components/Icons/Icons";
import { PRESETS } from "@/lib/tokens";

/* ─────────────────────────────────────────────────────────────────────────────
   DonarInfo — Filas alternadas (texto | foto): etiqueta de color, título, dos o
   tres frases cortas con ícono, botón y foto redondeada con borde de línea cortada.
   Al llegar a cada fila, la foto brota como burbuja y las frases suben una por una.

   Todo llega por props (ver DONAR_INFO en lib/data.js):
     items[] = {
       id, tag: { label, icon }, title, puntos: [{ icon, texto }],
       image: { src, alt }, cta: { href, label }
     }
   Props de sección: items, bg (color de fondo), className

   Las filas van una debajo de otra. Solo la última se queda quieta
   en el centro de la pantalla mientras ImpactStats sube y la tapa.
   ImpactStats ya viene incluido: no hay que ponerlo aparte en la página.
     impacto={{ computadores: 72 }}  cambia sus cifras
     impacto={false}                 lo quita
───────────────────────────────────────────────────────────────────────────── */

/* Así queda la última fila cuando ImpactStats termina de taparla */
const ALEJAR = { scale: 0.94, y: -40, opacity: 0.25 };

/* Un color por fila, en orden: el de su etiqueta y el de sus íconos */
const COLORES = ["bg-rosa-200", "bg-cielo-200", "bg-menta-200", "bg-sol-200"];

/* Borde de la foto (400×300 = 4:3): rectángulo redondeado con el pulso de una línea hecha a mano.
   CORTES = largo de cada trazo y de cada espacio, en píxeles, disparejos como la línea punteada del sitio */
const BORDE =
  "M34 2.2C120 1.2 280 2.6 366 1.8C387 2 398 13 398.2 34C399 110 397.4 190 398.4 266C398 287 387 298 366 298.2C280 299 120 297.4 34 298.4C13 298 2 287 1.8 266C1 190 2.6 110 1.6 34C2 13 13 2 34 2.2Z";
const CORTES = "31 13 28 15 33 12 36 14 30 13 25 12 34 15";

/* Separador: forma rellena de grosor desigual, como la línea del Navbar */
const LINEA =
  "M0 4C60 3 130 2.4 190 3.2C240 4.4 300 4.6 350 3.8C440 3 520 4.4 610 4.6C700 3.4 790 3.6 880 3C960 3.4 1040 4.2 1110 3.2C1150 3 1180 3.6 1200 4.2L1200 5.6C1160 6.6 1100 6 1040 6.8C960 6.2 880 5.4 790 6.4C700 6 620 7.4 540 7C450 6.2 390 6 320 7C240 7.2 180 5.2 120 5.8C70 5.4 30 6.4 0 5.6Z";

function Separador() {
  return (
    <svg data-separador aria-hidden="true" viewBox="0 0 1200 10" preserveAspectRatio="none" fill="currentColor" className="block h-2.5 w-full">
      <path d={LINEA} />
    </svg>
  );
}

function Icono({ nombre, className }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>
      {STICKER_ICONS[nombre]?.map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

/* Etiqueta de color, la misma del Hero, el menú y el footer. Tiembla con el cursor encima */
function Etiqueta({ label, icon, color }) {
  const ref = useRef(null);
  const entrar = (e) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(ref.current, { rotation: 0 }, { rotation: 3, duration: 0.17, repeat: -1, yoyo: true, ease: "steps(1)", overwrite: true });
  };
  const salir = () => gsap.to(ref.current, { rotation: 0, duration: 0.3, ease: "power2.out", overwrite: true });
  useEffect(() => () => gsap.killTweensOf(ref.current), []);

  return (
    <p ref={ref} onPointerEnter={entrar} onPointerLeave={salir} className={`flex w-fit items-center gap-2 rounded-2xl rounded-bl-none px-3 py-1.5 font-titulo text-xl leading-tight ${color}`}>
      {icon && <Icono nombre={icon} className="size-6" />}
      {label}
    </p>
  );
}

/* Foto redondeada, con el borde de línea cortada separado para que se vea sobre cualquier imagen.
   invertida: refleja el borde para que no se repita en todas las filas */
function Foto({ src, alt, invertida }) {
  return (
    <div data-burbuja className="relative aspect-[4/3] w-full">
      <div className="absolute inset-2.5 overflow-hidden rounded-[1.5rem] bg-concreto md:inset-3 md:rounded-[1.75rem]">
        <Image src={src} alt={alt} fill sizes="(min-width: 1200px) 440px, (min-width: 768px) 38vw, 92vw" className="object-cover object-center" />
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 400 300"
        fill="none"
        className={`pointer-events-none absolute inset-0 size-full overflow-visible ${invertida ? "-scale-x-100" : ""}`}
      >
        <path d={BORDE} stroke="#1a1a1a" strokeWidth={3.4} strokeLinecap="round" strokeDasharray={CORTES} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

/* ── Animación ─────────────────────────────────────────────────────────────── */

/* position: sticky no funciona si algún contenedor recorta con overflow */
function admiteSticky(el) {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(p);
    if (/hidden|auto|scroll/.test(overflowX + overflowY)) return false;
  }
  return true;
}

export default function DonarInfo({ items = [], bg = "#ffffff", className = "", impacto = {} }) {
  const rootRef = useRef(null);
  const ultimaRef = useRef(null);
  const finalRef = useRef(null);
  const conImpacto = Boolean(impacto);

  // La primera vez que se ve cada fila: la foto brota como burbuja y las frases suben
  useEffect(() => {
    const mm = gsap.matchMedia(rootRef.current);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const fotos = gsap.utils.toArray("[data-burbuja]", rootRef.current);
      gsap.set(fotos, PRESETS.pop.from);
      // Se vigila la columna de cada foto, que no cambia de tamaño mientras ella crece
      const observador = new IntersectionObserver(
        (entradas) =>
          entradas.forEach(({ isIntersecting, target }) => {
            if (!isIntersecting) return;
            observador.unobserve(target);
            gsap.to(target.querySelector("[data-burbuja]"), { ...PRESETS.pop.to, clearProps: "transform", overwrite: true });
          }),
        { threshold: 0.3 }
      );
      fotos.forEach((foto) => observador.observe(foto.parentElement));

      const listas = gsap.utils.toArray("[data-puntos]", rootRef.current);
      listas.forEach((lista) => gsap.set(lista.children, { y: 24, autoAlpha: 0 }));
      const observadorPuntos = new IntersectionObserver(
        (entradas) =>
          entradas.forEach(({ isIntersecting, target }) => {
            if (!isIntersecting) return;
            observadorPuntos.unobserve(target);
            gsap.to(target.children, { y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out", stagger: 0.12, overwrite: true });
          }),
        { threshold: 0.2 }
      );
      listas.forEach((lista) => observadorPuntos.observe(lista));

      return () => {
        observador.disconnect();
        observadorPuntos.disconnect();
      };
    });
    return () => mm.revert();
  }, [items]);

  useEffect(() => {
    const ultima = ultimaRef.current;
    const final = finalRef.current;
    if (!ultima || !final) return;
    gsap.registerPlugin(ScrollTrigger);

    const nav = () => document.querySelector("header")?.offsetHeight ?? 0;
    // Dónde se detiene la última fila: centrada; si es más alta que la pantalla, al verse completa
    const tope = () => {
      const libre = window.innerHeight - nav() - ultima.offsetHeight;
      return libre >= 0 ? nav() + libre / 2 : window.innerHeight - ultima.offsetHeight;
    };

    const mm = gsap.matchMedia(rootRef.current);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Con sticky la fija el navegador, sin JavaScript: no tiembla
      const sticky = admiteSticky(ultima);
      const fijar = () => {
        ultima.style.position = "sticky";
        ultima.style.top = `${tope()}px`;
      };
      if (sticky) {
        fijar();
        ScrollTrigger.addEventListener("refreshInit", fijar); // al cambiar el tamaño de la ventana
      } else {
        ScrollTrigger.create({
          trigger: ultima,
          start: () => `top ${tope()}`,
          endTrigger: final,
          end: () => `top ${nav()}`,
          pin: true,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });
      }

      gsap.to(ultima.querySelector("article"), {
        ...ALEJAR,
        ease: "none",
        scrollTrigger: {
          trigger: final,
          start: () => `top ${tope() + ultima.offsetHeight}`, // justo cuando empieza a taparla
          end: () => `top ${nav()}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", fijar);
        ultima.style.position = "";
        ultima.style.top = "";
      };
    });

    return () => mm.revert();
  }, [items, conImpacto]);

  return (
    <section ref={rootRef} className={`relative isolate overflow-x-clip text-black ${className}`} style={{ background: bg }}>
      {items.map((item, i) => {
        const fotoIzquierda = i % 2 === 1; // alterna: foto a la derecha, a la izquierda...
        const titleId = `${item.id}-title`;
        const color = COLORES[i % COLORES.length];

        return (
          <div key={item.id} ref={i === items.length - 1 ? ultimaRef : undefined}>
            <div className="container-site">
              {i > 0 && <Separador />}

              <article
                id={item.id}
                aria-labelledby={titleId}
                className={`grid items-center gap-7 py-10 md:gap-x-12 md:py-12 lg:gap-x-20 ${
                  fotoIzquierda ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]" : "md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"
                }`}
              >
                {/* ── Foto: todo el ancho en celular, más pequeña en PC ── */}
                <div className={fotoIzquierda ? "" : "md:order-last"}>
                  <Foto src={item.image.src} alt={item.image.alt} invertida={fotoIzquierda} />
                </div>

                {/* ── Texto ── */}
                <div className="flex flex-col items-start">
                  {item.tag && <Etiqueta label={item.tag.label} icon={item.tag.icon} color={color} />}

                  <h2 id={titleId} className="text-h2 mt-3 text-4xl text-balance">
                    {item.title}
                  </h2>

                  {item.puntos && (
                    <ul data-puntos className="mt-5 grid gap-3">
                      {item.puntos.map(({ icon, texto }) => (
                        <li key={texto} className="flex items-center gap-3.5">
                          <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${color}`}>
                            <Icono nombre={icon} className="size-7" />
                          </span>
                          <span className="text-lg leading-snug font-medium text-pretty lg:text-xl lg:leading-snug">{texto}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {item.cta && <DonateButton href={item.cta.href} label={item.cta.label} size="sm" seed={30 + i * 3} className="mt-6 text-lg!" />}
                </div>
              </article>
            </div>
          </div>
        );
      })}

      {/* ImpactStats: con fondo propio y por encima, para tapar la última fila */}
      {impacto && (
        <div ref={finalRef} className="relative z-10" style={{ background: bg }}>
          <ImpactStats {...impacto} />
        </div>
      )}
    </section>
  );
}