"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";

/**
 * CtaBanner — Recuadro de llamado a la acción con borde de línea cortada:
 * mouse · título + texto + uno o dos enlaces · destornillador.
 * En celular se ocultan los dibujos y los enlaces van uno debajo del otro.
 *
 * Props
 *  title         Título (obligatorio)
 *  subrayar      Parte del título que va subrayada, escrita igual que en title.
 *                Ej.: title="Repáralo con nosotros" subrayar="con nosotros"
 *  description   Texto o JSX debajo del título
 *  cta           { href, label } → enlace principal
 *  cta2          { href, label } → segundo enlace (opcional), unido por un garabato
 *  color         Color de fondo (por defecto, el de la página)
 *  dibujos       false → sin dibujos a los lados
 *  as            Etiqueta del título: "h2" (por defecto), "h1", "h3"...
 *  id, className Para anclas o ajustes puntuales
 */

/* Largo de cada trazo y de cada espacio del borde, en píxeles: los mismos de las fotos de DonarInfo */
const CORTES = "31 13 28 15 33 12 36 14 30 13 25 12 34 15";

/* Subrayado dibujado. Va como fondo del texto: si la frase ocupa dos renglones, la línea la sigue */
const SUBRAYADO = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 10" preserveAspectRatio="none"><path fill="#1a1a1a" d="M0 6.4C20 4.6 46 3.6 72 3.4C104 2.8 132 3 160 2.4L160 4.4C134 5.6 104 5.4 74 6C48 6.6 22 7.4 0.4 8.6Z"/></svg>'
)}")`;

const TRAZO = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" };

function Mouse() {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 150" strokeWidth={3} {...TRAZO} className="hidden h-36 w-auto shrink-0 md:block">
      {/* Conector y cable con dos rizos */}
      <path d="M8 13L13.5 3.5L20 7.2L14.6 16.8Z" />
      <path d="M12 3.2L14.2 0M17.4 6.4L19.6 3" />
      <path d="M11 15.4C6 23 6 31 15 32.4C24 33.6 31 35 30.6 44C30.2 52 20.6 51 21.6 43C22.8 34 35 32.6 41.4 29C48.6 24.8 48.4 15.4 42.6 16.2C36.4 17.2 38.6 28 43.4 35C49.6 44.4 48.6 53 40 57C32 60.6 27.4 64 27.6 73C27.7 79 28.4 84 29 90" />
      {/* Cuerpo */}
      <path d="M29 90C42 89 51 97 51.4 112C51.8 133 45 147 30 147.4C15 147.6 8.6 134 8.8 113C9 98 16 90.6 29 90Z" />
      <path d="M9.4 110C22 112 38 112 51 109.6M29 90C29.6 97 29.8 104 30 111.4" />
    </svg>
  );
}

function Destornillador() {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 150" strokeWidth={3} {...TRAZO} className="hidden h-36 w-auto shrink-0 rotate-[20deg] overflow-visible md:block">
      {/* Punta y vástago */}
      <path d="M25 3.4C28.4 2.6 32 2.6 35 3.4L34 15.6C31.4 16.4 28.4 16.4 26 15.6Z" />
      <path d="M26.6 16C27 34 26.6 50 26.8 66M33.6 16C33.2 34 33.8 50 33.4 66" />
      {/* Cuello y mango */}
      <path d="M21.6 66.4C27 65.4 33 65.4 38.6 66.4L40 76C33.4 77.2 26.6 77.2 20.2 76Z" />
      <path d="M20.2 76C13.4 84 13 92 16 100C18 108 14.4 118 14.8 130C15.2 141.6 21 147 30.2 147C39.6 147 45 141.4 45.4 130C45.8 118 42 108 44 100C47 92 46.6 84 40 76" />
      <path d="M25 92C24.4 106 24.2 120 24.8 133M35.2 92C35.8 106 36 120 35.4 133" />
    </svg>
  );
}

/* Borde de línea cortada: se adapta al tamaño del recuadro sin deformar los trazos */
function Borde() {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0.5 size-[calc(100%-4px)] overflow-visible">
      <rect width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth={3.4} strokeLinecap="round" strokeDasharray={CORTES} className="[rx:30px] md:[rx:40px]" />
    </svg>
  );
}

/* Título con una parte subrayada. La línea se dibuja al llegar a la pantalla */
function Titulo({ texto, subrayar }) {
  const ref = useRef(null);
  const inicio = subrayar && typeof texto === "string" ? texto.toLowerCase().indexOf(subrayar.toLowerCase()) : -1;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.set(el, { backgroundSize: "0% 0.26em" });
      const observador = new IntersectionObserver(
        ([entrada]) => {
          if (!entrada.isIntersecting) return;
          observador.disconnect();
          gsap.to(el, { backgroundSize: "100% 0.26em", duration: 1.1, delay: 0.2, ease: "power2.inOut" });
        },
        { threshold: 0.6 }
      );
      observador.observe(el);
      return () => observador.disconnect();
    });
    return () => mm.revert();
  }, [texto, subrayar]);

  if (inicio < 0) return texto;
  const fin = inicio + subrayar.length;
  return (
    <>
      {texto.slice(0, inicio)}
      <span ref={ref} className="bg-no-repeat pb-[0.16em]" style={{ backgroundImage: SUBRAYADO, backgroundPosition: "0 100%", backgroundSize: "100% 0.26em" }}>
        {texto.slice(inicio, fin)}
      </span>
      {texto.slice(fin)}
    </>
  );
}

/* Garabato que une los dos enlaces (en celular no se muestra) */
function Garabato() {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 22" strokeWidth={2} {...TRAZO} className="hidden h-5 w-16 shrink-0 sm:block">
      <path d="M2 15.6C9 16.6 17 15 20.6 9.6C23.2 5.4 18.8 2.4 17 6.4C15.4 10.6 19 16 25 15.4C31.6 14.8 36.6 10.4 38 6C39.2 1.8 34.4 1.6 34 6C33.6 12 40 16.4 47 16.6C52.6 16.8 57 17.4 62 18.6" />
    </svg>
  );
}

function Enlace({ href, label }) {
  return (
    <Link
      href={href}
      className="text-lead border-b-[3px] border-coral pb-1.5 leading-tight font-medium transition-colors duration-200 hover:border-tinta"
    >
      {label}
    </Link>
  );
}

export default function CtaBanner({
  title,
  subrayar,
  description,
  cta,
  cta2,
  color = "transparent",
  dibujos = true,
  as: Heading = "h2",
  id,
  className = "",
}) {
  const headingId = id ? `${id}-title` : undefined;

  return (
    <section id={id} aria-labelledby={headingId} className={`py-10 text-tinta md:py-14 ${className}`}>
      <div className="container-site">
        <div className="relative isolate flex items-center justify-between gap-6 px-6 py-10 md:px-10 md:py-12 lg:px-14">
          <Borde />
          {/* Fondo: separado del borde, como las fotos */}
          <div aria-hidden="true" className="absolute inset-2.5 -z-10 rounded-[1.35rem] md:inset-3 md:rounded-[1.75rem]" style={{ background: color }} />

          {dibujos && <Mouse />}

          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <Heading id={headingId} className="text-h2 text-balance text-4xl">
              <Titulo texto={title} subrayar={subrayar} />
            </Heading>

            {description && <div className="text-lead mt-3 text-pretty">{description}</div>}

            {(cta || cta2) && (
              <div className="mt-6 flex flex-col items-center gap-x-2 gap-y-5 sm:flex-row sm:flex-wrap sm:justify-center">
                {cta && <Enlace {...cta} />}
                {cta && cta2 && <Garabato />}
                {cta2 && <Enlace {...cta2} />}
              </div>
            )}
          </div>

          {dibujos && <Destornillador />}
        </div>
      </div>
    </section>
  );
}