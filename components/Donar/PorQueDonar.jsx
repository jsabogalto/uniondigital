import Link from "next/link";
import { CompuViajero } from "@/components/Inicio/Compu";
import Seccion from "@/components/ui/Seccion";
import Tarjeta from "@/components/ui/Tarjeta";
import Titulo from "@/components/ui/Titulo";
import { FUNDACION } from "@/lib/sitio";

/* PorQueDonar — dos preguntas en una sección: por qué donar (guardado o donado) y por qué con Unión Digital */
const DESTINOS = [
  { titulo: "Si lo dejas guardado", texto: "Ocupa espacio, se vuelve viejo y puede terminar en la basura.", etapa: 0, fondo: "bg-cemento" },
  { titulo: "Si lo donas", texto: "Un estudiante hace sus tareas, investiga y aprende qué hay dentro de un computador.", etapa: 4, fondo: "bg-cian" },
];

const RAZONES = [
  { titulo: "No pagas ni te desplazas", texto: "Vamos gratis a tu casa u oficina en Bogotá y Soacha.", href: "#donar", enlace: "Agendar la recolección" },
  { titulo: "Ves a quién le llega", texto: "Lina, José y los estudiantes del Colegio Manuela Beltrán lo cuentan en video.", href: "#historias", enlace: "Ver las historias" },
  { titulo: "No solo entregamos, también enseñamos", texto: "Los estudiantes aprenden a usar los equipos, a cuidarlos y a aprovecharlos.", href: "#que-hacemos-con-tu-computador", enlace: "Ver qué hacemos con los equipos" },
  { titulo: "Recibes un certificado de una fundación registrada", texto: `Somos un programa de la ${FUNDACION.nombre}, NIT ${FUNDACION.nit}, del Régimen Tributario Especial.`, href: "/#quienes-somos", enlace: "Conocer la fundación" },
];

export default function PorQueDonar() {
  return (
    <Seccion id="por-que-donar" titulo="¿Por qué donar tu computador a Unión Digital?">
      <Tarjeta grande as="ul" className="mt-8 grid divide-y-3 divide-negro md:grid-cols-2 md:divide-x-3 md:divide-y-0">
        {DESTINOS.map(({ titulo, texto, etapa, fondo }) => (
          <li key={titulo} className={`flex items-center gap-5 p-5 sm:gap-8 sm:p-8 ${fondo}`}>
            <CompuViajero etapa={etapa} className="w-24 shrink-0 sm:w-32 lg:w-40" />
            <div>
              <Titulo nivel="h3" className="leading-tight! lg:text-[2rem]!">{titulo}</Titulo>
              <p className="mt-2 text-lg leading-relaxed text-pretty">{texto}</p>
            </div>
          </li>
        ))}
      </Tarjeta>

      <Titulo nivel="h3" className="mt-12 text-[2rem]! leading-tight!">Cuatro razones para hacerlo con nosotros</Titulo>
      <ol className="mt-6 grid gap-x-14 md:grid-cols-2">
        {RAZONES.map(({ titulo, texto, href, enlace }, i) => (
          <li key={titulo} className="flex gap-4 border-t-3 border-negro py-6 sm:gap-5">
            <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center border-3 border-negro bg-amarillo font-tecnica text-lg font-bold shadow-dura-3">{i + 1}</span>
            <div>
              <h4 className="font-ud text-xl leading-snug font-bold text-balance sm:text-2xl">{titulo}</h4>
              <p className="mt-1.5 text-lg leading-relaxed text-pretty">{texto}</p>
              <Link href={href} className="mt-2 inline-block font-semibold text-enlace underline decoration-2 underline-offset-4">{enlace}</Link>
            </div>
          </li>
        ))}
      </ol>
    </Seccion>
  );
}
