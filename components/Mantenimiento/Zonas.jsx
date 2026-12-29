import Link from "next/link";
import Acordeon from "@/components/ui/Acordeon";
import Boton from "@/components/ui/Boton";
import Seccion from "@/components/ui/Seccion";
import Tarjeta from "@/components/ui/Tarjeta";
import Titulo from "@/components/ui/Titulo";
import { PREGUNTAS, WHATSAPP_COTIZAR, ZONAS } from "@/lib/mantenimiento";

/* Zonas — a dónde va el técnico. Preguntas — las dudas antes de agendar. Cierre — la última invitación */
const COLORES = ["bg-cian", "bg-lienzo", "bg-amarillo", "bg-lienzo", "bg-chicle", "bg-lienzo"];

export default function Zonas() {
  return (
    <Seccion id="zonas" titulo="¿A qué zonas de Bogotá vamos?">
      <p className="mt-6 max-w-[44rem] text-ud-cuerpo text-pretty">Visitamos casas y oficinas en Bogotá, en estas y las demás localidades de la zona urbana.</p>
      <ul aria-label="Localidades de Bogotá" className="mt-8 flex flex-wrap gap-4 lg:gap-5">
        {ZONAS.map((z, i) => <Tarjeta as="li" key={z} fondo={COLORES[i % COLORES.length]} className="px-4 py-2.5 text-[1.35rem] leading-tight font-bold sm:px-7 sm:py-4 sm:text-[2rem]">{z}</Tarjeta>)}
      </ul>
      <p className="mt-8 text-lg text-pretty">
        ¿Estás en Soacha? <Link href={WHATSAPP_COTIZAR} target="_blank" rel="noopener noreferrer" className="font-semibold text-enlace underline decoration-2 underline-offset-4">Consúltanos por WhatsApp</Link>.
      </p>
    </Seccion>
  );
}

export function Preguntas() {
  return <Seccion id="preguntas" titulo="Preguntas frecuentes"><Acordeon preguntas={PREGUNTAS} /></Seccion>;
}

export function Cierre() {
  return (
    <section aria-labelledby="titulo-cierre" className="contenedor-ud py-8 lg:py-12">
      <Tarjeta grande fondo="bg-amarillo" className="flex flex-col items-start gap-7 p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-14">
        <Titulo id="titulo-cierre" className="max-w-[22ch] text-[2.1rem]! leading-tight! sm:text-ud-hero!">Cuéntanos qué le pasa a tu computador y vamos hasta tu puerta</Titulo>
        <Boton href="#solicitar" className="shrink-0">Agendar mi visita</Boton>
      </Tarjeta>
    </section>
  );
}
