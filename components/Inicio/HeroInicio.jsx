import Boton from "@/components/ui/Boton";
import Etiqueta from "@/components/ui/Etiqueta";
import Titulo, { Marca } from "@/components/ui/Titulo";
import { SOCIAL_ICONS } from "@/lib/data";
import { REDES, RUTAS } from "@/lib/sitio";
import Portada from "./Portada";

/* HeroInicio — saludo a la izquierda, retrato a la derecha y debajo lo que recibimos */
const RECIBIMOS = ["Portátiles", "De escritorio", "Pantallas", "Teclados", "Memorias", "Discos", "Cargadores"];
const icono = (label) => SOCIAL_ICONS.find((s) => s.label === label)?.svg;

export default function HeroInicio() {
  return (
    <section aria-labelledby="titulo-inicio" className="pt-8 lg:pt-10">
      <div className="contenedor-ud">
        <div className="grid items-center gap-16 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
          <div>
            <p className="text-2xl font-semibold">¡Hola! Somos Unión Digital.</p>
            <Titulo nivel="h1" talla="hero" id="titulo-inicio" className="mt-3 max-w-[13ch] lg:max-w-[20ch]">
              Tecnología que pasa <Marca>de mano en mano</Marca>
            </Titulo>
            <p className="mt-5 max-w-[34rem] text-ud-cuerpo text-pretty">
              Unimos a quien tiene un computador guardado con el niño que lo necesita para aprender.
            </p>

            <ul className="mt-6 flex gap-3.5">
              {REDES.map(({ href, label }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="oprimible flex size-[50px] items-center justify-center rounded-[6px] border-3 border-negro bg-lienzo shadow-dura-3 [&_svg]:size-7"
                    dangerouslySetInnerHTML={{ __html: icono(label) }}
                  />
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
              <Boton href={RUTAS.donar}>Donar un computador</Boton>
              <p className="flex items-end gap-1 font-nota text-[1.75rem] leading-none font-bold">
                <svg aria-hidden="true" viewBox="0 0 64 40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-9 w-14">
                  <path d="M60 30C46 38 24 34 8 14M6 28 7 12l15 4" />
                </svg>
                ¿tienes uno guardado?
              </p>
            </div>
          </div>
          <Portada />
        </div>
        <ul aria-label="Equipos y partes que recibimos" className="mt-16 flex flex-wrap justify-center gap-3 lg:gap-4">
          {RECIBIMOS.map((r) => <Etiqueta as="li" key={r} className="rounded-[6px]">{r}</Etiqueta>)}
        </ul>
      </div>
      <div aria-hidden="true" className="onda mt-12 lg:mt-14" />
    </section>
  );
}
