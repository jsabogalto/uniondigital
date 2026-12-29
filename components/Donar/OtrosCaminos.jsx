import Link from "next/link";
import Boton from "@/components/ui/Boton";
import Tarjeta from "@/components/ui/Tarjeta";
import Titulo from "@/components/ui/Titulo";
import { RUTAS } from "@/lib/sitio";

/* OtrosCaminos — la empresa que renueva equipos y quien prefiere reparar el suyo */
const H2 = "text-[1.9rem]! leading-tight! sm:text-[2.25rem]!";

export default function OtrosCaminos() {
  return (
    <div className="contenedor-ud grid gap-8 py-8 lg:grid-cols-[1.35fr_1fr] lg:py-12">
      <Tarjeta as="section" grande id="empresas" aria-labelledby="titulo-empresas" fondo="bg-cian" className="flex flex-col items-start p-5 sm:p-8 lg:p-10">
        <Titulo id="titulo-empresas" className={H2}>¿Tu empresa va a renovar sus equipos?</Titulo>
        <p className="mt-4 mb-7 max-w-[36rem] text-ud-cuerpo text-pretty">Recogemos lotes completos, entregamos certificado de donación y te contamos a dónde llegaron. Somos una entidad del Régimen Tributario Especial.</p>
        <Boton href="#donar-empresa" variante="secundario" className="mt-auto">Donar como empresa</Boton>
      </Tarjeta>
      <Tarjeta as="section" grande id="reparar" aria-labelledby="titulo-reparar" className="flex flex-col items-start p-5 sm:p-8 lg:p-10">
        <Titulo id="titulo-reparar" className={H2}>¿No quieres donarlo? Repáralo con nosotros</Titulo>
        <p className="mt-4 mb-7 text-ud-cuerpo text-pretty">
          Hacemos <Link href={RUTAS.mantenimiento} className="font-semibold text-enlace underline decoration-2 underline-offset-4">mantenimiento de computadores a domicilio</Link> en Bogotá desde $130.000. Lo que pagas ayuda a reparar los equipos que entregamos a los niños.
        </p>
        <Boton href={RUTAS.mantenimiento} variante="secundario" className="mt-auto text-left">Ver el servicio de mantenimiento</Boton>
      </Tarjeta>
    </div>
  );
}

/* Cierre — la última invitación a donar */
export function Cierre() {
  return (
    <section aria-labelledby="titulo-cierre" className="contenedor-ud py-8 lg:py-12">
      <Tarjeta grande fondo="bg-amarillo" className="flex flex-col items-start gap-7 p-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-14">
        <Titulo id="titulo-cierre" className="max-w-[20ch] sm:text-ud-hero">Hay un niño esperando el computador que tienes guardado</Titulo>
        <Boton href="#donar" className="shrink-0">Agendar la recolección gratis</Boton>
      </Tarjeta>
    </section>
  );
}
