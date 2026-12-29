import Link from "next/link";
import Boton from "@/components/ui/Boton";
import Etiqueta from "@/components/ui/Etiqueta";
import Titulo, { Marca } from "@/components/ui/Titulo";
import { ENLACES_SERVICIO, PRECIO, WHATSAPP_COTIZAR } from "@/lib/mantenimiento";
import { RUTAS } from "@/lib/sitio";
import FormularioServicio from "./FormularioServicio";

/* HeroMantenimiento — el servicio y su precio a la izquierda, la solicitud a la derecha */
const CONFIANZA = ["Precio claro antes de empezar", "Todas las marcas", "Garantía"];

export default function HeroMantenimiento() {
  return (
    <section aria-labelledby="titulo-mantenimiento" className="pt-8 lg:pt-10">
      <div className="contenedor-ud grid items-start gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div className="lg:sticky lg:top-[calc(var(--nav-hueco)+1.5rem)]">
          <Titulo nivel="h1" talla="hero" id="titulo-mantenimiento" className="max-sm:text-[2.2rem]">
            Mantenimiento y reparación de computadores a domicilio en Bogotá
          </Titulo>
          <p className="mt-5 max-w-[30rem] text-2xl leading-snug font-semibold text-pretty">
            Tu computador como debe ser, <Marca>sin salir de casa</Marca>.
          </p>
          <p className="mt-4 max-w-[34rem] text-ud-cuerpo text-pretty">
            Un técnico va a tu casa u oficina, revisa tu equipo y lo deja funcionando bien. Mantenimiento por <strong>{PRECIO.texto}</strong>, todas las marcas y con garantía.
          </p>
          <div className="mt-7 flex flex-wrap gap-4">
            <Boton href="#solicitar" className="lg:hidden">Agendar mi visita</Boton>
            <Boton href={WHATSAPP_COTIZAR} target="_blank" rel="noopener noreferrer" variante="secundario" className="text-left">Pedir una cotización por WhatsApp</Boton>
          </div>
          <p className="mt-6 text-lg text-pretty">
            ¿No sabes qué le pasa? <Link href={`${RUTAS.donar}#diagnostico`} className="font-semibold text-enlace underline decoration-2 underline-offset-4">Haz el diagnóstico gratis</Link>
          </p>
          <ul className="mt-8 flex flex-wrap gap-3">
            {CONFIANZA.map((c) => <Etiqueta as="li" key={c} className="rounded-[6px]">{c}</Etiqueta>)}
          </ul>
        </div>

        <div id="solicitar" role="region" aria-labelledby="solicitar-titulo" className="relative scroll-mt-8 border-3 border-negro bg-lienzo p-5 shadow-dura-8 sm:p-8">
          {Object.keys(ENLACES_SERVICIO).map((ancla) => <span key={ancla} id={ancla.slice(1)} className="absolute top-0 scroll-mt-8" />)}
          <span aria-hidden="true" className="cinta -top-4 right-8 rotate-[8deg] [--cinta:var(--color-cian)]" />
          <FormularioServicio tituloId="solicitar-titulo" />
        </div>
      </div>
      <div aria-hidden="true" className="onda mt-14 lg:mt-16" />
    </section>
  );
}
