"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RoughBox from "@/components/RoughBox/RoughBox";
import { STICKER_ICONS } from "@/components/Icons/Icons";
import { roughLines } from "@/lib/rough";

/* ─────────────────────────────────────────────────────────────────────────────
   ComoDonar — "¿Cómo donar un computador?" + 5 razones (texto | foto) y un
   recuadro dibujado a mano con el servicio de mantenimiento y reparación.
   Estilo inspirado en "Repair it yourself" de therestartproject.org.
───────────────────────────────────────────────────────────────────────────── */

const RAZONES = [
  {
    titulo: "Impulsas la educación de un niño o un colegio",
    texto: "Tu equipo se convierte en una herramienta de estudio para estudiantes que hoy no tienen acceso a la tecnología.",
  },
  {
    titulo: "Liberas espacio en tu casa u oficina",
    texto: "Ese computador que ocupa un cajón o una bodega sale de ahí sin que tengas que moverte: lo recogemos a domicilio.",
  },
  {
    titulo: "Le das un nuevo propósito",
    texto: "En lugar de terminar como basura electrónica, tu computador vuelve a encenderse para enseñar y conectar.",
  },
  {
    titulo: "Recibes un certificado de donación",
    texto: "Te lo entregamos en 5 a 7 días hábiles. Si donas como empresa, te permite acceder a beneficios tributarios.",
  },
  {
    titulo: "Fortaleces a nuestra comunidad",
    texto: "Cada equipo donado lleva herramientas digitales a familias y colegios de Bogotá, Soacha y zonas rurales.",
  },
];

/* Línea punteada dibujada a mano (rayitas disparejas): separador de la lista */
function DashedLine({ className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`block h-1.5 w-full bg-current [mask:url(/lines/linea-punteada.png)_left_center/auto_100%_repeat-x] ${className}`}
    />
  );
}

/* Íconos de línea SIN mancha de fondo (mouse y llave), dibujados con Rough.js */
const MOUSE = roughLines(STICKER_ICONS.mouse, 111, 2.6, 1);
const REPAIR = roughLines(STICKER_ICONS.repair, 121, 2.6, 1);

function LineIcon({ lines, className = "", ...props }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" className={`overflow-visible ${className}`} {...props}>
      {lines.map((d, i) => (
        <path key={i} d={d} stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

/* Garabato pequeño entre los dos enlaces (como el de Restart) */
const SQUIGGLE = roughLines(
  ["M2 9C8 9 10 3 13 3C16 3 15 10 12 10C9 10 11 3 15 3C18 3 17 10 14 10C11 10 13 4 17 4C20 4 19 10 16 10C14 10 17 7 30 7"],
  131,
  2,
  0.6,
  { disableMultiStroke: true }
);

const LINK =
  "text-lg leading-tight underline decoration-[#e0505a] decoration-[3px] underline-offset-[10px] transition-colors hover:decoration-black md:text-xl";

export default function ComoDonar({
  image = { src: "/photos/donaciondecomputadoressamuel.webp", alt: "Estudiantes usando computadores donados" },
  ctaHref = "/donar",
  mantenimiento = { href: "/servicios#mantenimiento", label: "Agenda un mantenimiento" },
  reparacion = { href: "/servicios#reparacion", label: "Cotiza una reparación" },
  className = "",
}) {
  const rootRef = useRef(null);

  /* Burbuja GSAP: los íconos del recuadro crecen con rebote al aparecer */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-pop]",
          { autoAlpha: 0, scale: 0, rotation: (i) => (i === 0 ? -35 : 35) },
          {
            autoAlpha: 1,
            scale: 1,
            rotation: (i) => (i === 0 ? -6 : 8),
            duration: 1.3,
            ease: "elastic.out(1, 0.45)",
            stagger: 0.15,
            transformOrigin: "50% 60%",
            scrollTrigger: { trigger: "[data-servicio]", start: "top 85%", once: true },
          }
        );
      });
      mm.add("(prefers-reduced-motion: reduce)", () => gsap.set("[data-pop]", { autoAlpha: 1 }));
    }, root);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section ref={rootRef} aria-labelledby="como-donar-title" className={className}>
      <div className="mx-auto w-full max-w-7xl px-5 py-14 text-black md:px-8 md:py-20">
        {/* ── Parte 1: texto y razones | foto ── */}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <h2
              id="como-donar-title"
              className="text-[2.2rem] leading-[1.05] font-black tracking-[-1px] md:text-[2.8rem]"
            >
              ¿Cómo donar un computador?
            </h2>
            <p className="mt-4 text-lg leading-relaxed md:text-xl">
              Donar computadores con nosotros es fácil y gratis: agendas la
              recolección, pasamos por tu equipo a domicilio en Bogotá o Soacha y,
              en 5 a 7 días hábiles, recibes tu certificado de donación. Nosotros
              lo revisamos, lo reparamos y lo entregamos a quien más lo necesita.
            </p>

            <h3 className="mt-10 text-xl font-bold md:text-2xl">5 razones para donar tu computador</h3>

            <ol className="mt-4">
              {RAZONES.map(({ titulo, texto }, i) => (
                <li key={titulo}>
                  {i > 0 && <DashedLine />}
                  <div className="grid grid-cols-[2.75rem_1fr] gap-x-4 py-5">
                    <span className="text-3xl leading-none font-black">{i + 1}</span>
                    <div>
                      <p className="text-lg leading-snug font-bold md:text-xl">{titulo}</p>
                      <p className="mt-1 text-base leading-relaxed md:text-lg">{texto}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <p className="mt-4 text-lg leading-relaxed md:text-xl">
              ¿Listo para empezar?{" "}
              <Link href={ctaHref} className="font-semibold underline underline-offset-4">
                Agenda la recolección de tu computador
              </Link>{" "}
              y nosotros hacemos el resto.
            </p>
          </div>

          {/* Foto con el mismo marco dibujado del Hero (arriba en celular) */}
          <div className="order-first lg:order-last">
            <RoughBox
              fill="none"
              stroke="#000"
              strokeWidth={2.5}
              roughness={1.4}
              radius={36}
              seed={141}
              className="aspect-square p-2 lg:sticky lg:top-28"
            >
              <div className="relative size-full overflow-hidden rounded-[2.4rem_1.2rem_2.4rem_1.2rem]">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover object-center"
                />
              </div>
            </RoughBox>
          </div>
        </div>

        {/* ── Parte 2: recuadro de mantenimiento y reparación ── */}
        <RoughBox
          data-servicio
          fill="#fff"
          stroke="#000"
          strokeWidth={2.5}
          roughness={1.5}
          radius={10}
          seed={151}
          className="mt-16 grid items-center gap-6 px-6 py-10 md:mt-20 md:grid-cols-[6rem_1fr_6rem] md:px-8 lg:px-12"
        >
          {/* Mouse (izquierda) — sin mancha circular */}
          <LineIcon data-pop lines={MOUSE} className="invisible hidden w-20 justify-self-start md:block lg:w-24" />

          <div className="flex flex-col items-center text-center">
            <h2 className="text-[1.8rem] leading-tight font-black tracking-[-0.5px] md:text-[2.2rem]">
              ¿No vas a donar? También reparamos tu equipo
            </h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed">
              Si no necesitas donar tu computador, contamos con servicio de
              mantenimiento y reparación profesional. Cada servicio
              impulsa nuestra labor y nos ayuda a donar más computadores a los
              colegios que los necesitan.
            </p>

            <div className="mt-6 flex flex-col items-center gap-5 sm:flex-row sm:gap-3">
              <Link href={mantenimiento.href} className={LINK}>
                {mantenimiento.label}
              </Link>
              <svg aria-hidden="true" viewBox="0 0 32 12" fill="none" className="hidden h-3 w-9 sm:block">
                {SQUIGGLE.map((d, i) => (
                  <path key={i} d={d} stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
                ))}
              </svg>
              <Link href={reparacion.href} className={LINK}>
                {reparacion.label}
              </Link>
            </div>
          </div>

          {/* Llave / herramienta (derecha) — sin mancha circular */}
          <LineIcon data-pop lines={REPAIR} className="invisible hidden w-20 justify-self-end md:block lg:w-24" />
        </RoughBox>
      </div>
    </section>
  );
}