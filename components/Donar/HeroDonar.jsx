import Link from "next/link";
import FormularioDonacion from "@/components/FormularioDonacion/FormularioDonacion";
import Boton from "@/components/ui/Boton";
import Etiqueta from "@/components/ui/Etiqueta";
import Titulo, { Marca } from "@/components/ui/Titulo";

/* HeroDonar — la promesa a la izquierda y el formulario a la derecha. En PC el texto acompaña mientras se llena */
const CONFIANZA = ["Recolección gratis", "Funcione o no", "Certificado de donación"];

export default function HeroDonar() {
  return (
    <section aria-labelledby="titulo-donar" className="pt-8 lg:pt-10">
      <div className="contenedor-ud grid items-start gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div className="lg:sticky lg:top-[calc(var(--nav-hueco)+1.5rem)]">
          <Titulo nivel="h1" talla="hero" id="titulo-donar">
            Donar computadores para niños en Bogotá
          </Titulo>
          <p className="mt-5 max-w-[30rem] text-2xl leading-snug font-semibold text-pretty">
            El computador que ya no usas puede ser <Marca>el primero de un niño</Marca>.
          </p>
          <p className="mt-4 max-w-[34rem] text-ud-cuerpo text-pretty">
            Lo recogemos gratis en tu casa u oficina en Bogotá y Soacha. Lo reparamos y lo entregamos a un estudiante o a un colegio que lo necesita.
          </p>
          <div className="mt-7 flex flex-wrap gap-4">
            <Boton href="#donar" className="lg:hidden">Donar mi computador</Boton>
            <Boton href="#historias" variante="secundario">Ver a quién le llegó</Boton>
          </div>
          <p className="mt-6 text-lg text-pretty">
            ¿Dudas entre donarlo y repararlo? <Link href="#diagnostico" className="font-semibold text-enlace underline decoration-2 underline-offset-4">Haz el diagnóstico gratis</Link>
          </p>
          <ul className="mt-8 flex flex-wrap gap-3">
            {CONFIANZA.map((c) => <Etiqueta as="li" key={c} className="rounded-[6px]">{c}</Etiqueta>)}
          </ul>
        </div>

        <div id="donar" role="region" aria-labelledby="donar-titulo" className="relative scroll-mt-8 border-3 border-negro bg-lienzo p-5 shadow-dura-8 sm:p-8">
          <span id="donar-empresa" className="absolute top-0 scroll-mt-8" />
          <span aria-hidden="true" className="cinta -top-4 right-8 rotate-[8deg]" />
          <FormularioDonacion tituloId="donar-titulo" />
        </div>
      </div>
      <div aria-hidden="true" className="onda mt-14 lg:mt-16" />
    </section>
  );
}
