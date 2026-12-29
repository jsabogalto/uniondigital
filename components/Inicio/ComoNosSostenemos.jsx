import Boton from "@/components/ui/Boton";
import Seccion from "@/components/ui/Seccion";
import Tarjeta from "@/components/ui/Tarjeta";
import Titulo from "@/components/ui/Titulo";
import { RUTAS } from "@/lib/sitio";
import { CompuViajero } from "./Compu";

/* ComoNosSostenemos — las dos fuentes de la fundación y a dónde van a parar */
const TRAZO = { stroke: "#000", strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" };

const FUENTES = [
  {
    titulo: "Equipos donados",
    texto: "Personas y empresas nos entregan los computadores que ya no usan. De ahí salen los equipos y también los repuestos.",
    href: RUTAS.donar,
    enlace: "Donar un computador",
    dibujo: <CompuViajero etapa={1} className="h-20 shrink-0 sm:h-24" />,
  },
  {
    titulo: "Servicio técnico",
    texto: "Hacemos mantenimiento y reparación a hogares y oficinas de Bogotá. Lo que pagan los clientes ayuda a cubrir los arreglos.",
    href: RUTAS.mantenimiento,
    enlace: "Mantenimiento de computadores a domicilio",
    dibujo: (
      <svg aria-hidden="true" viewBox="0 0 140 122" className="h-20 shrink-0 sm:h-24">
        <path {...TRAZO} fill="none" strokeWidth="5" d="M48 36V18h44v18" />
        <path {...TRAZO} fill="#ff6b9d" d="M12 36h116v76H12z" />
        <path {...TRAZO} fill="#fff" d="M12 62h116v14H12z" />
        <path {...TRAZO} fill="#66d9ef" d="M56 56h28v28H56z" />
        <path {...TRAZO} d="M70 64v12M64 70h12" />
      </svg>
    ),
  },
];

export default function ComoNosSostenemos() {
  return (
    <Seccion id="como-nos-sostenemos" titulo="Cómo nos sostenemos">
      <p className="mx-auto mt-8 max-w-[40rem] text-ud-cuerpo text-pretty sm:text-center">No dependemos solo de donaciones. Un servicio técnico propio ayuda a pagar la reparación de los equipos que entregamos.</p>

      <div className="mx-auto mt-8 grid max-w-[66rem] gap-12 lg:mt-10 lg:grid-cols-2 lg:gap-10">
        {FUENTES.map((f) => (
          <article key={f.titulo} className="flex flex-col items-center">
            <Tarjeta fondo="bg-amarillo" className="flex w-full items-center justify-center gap-4 px-4 py-5 sm:gap-6">
              {f.dibujo}
              <Titulo nivel="h3" className="text-[1.75rem] leading-tight sm:text-[2rem]">{f.titulo}</Titulo>
            </Tarjeta>
            <p className="mt-6 mb-6 max-w-[30rem] text-ud-cuerpo text-pretty">{f.texto}</p>
            <Boton href={f.href} variante="secundario" className="mt-auto text-left">{f.enlace}</Boton>
          </article>
        ))}
      </div>

      <p className="mt-10 flex items-center justify-center gap-3 font-nota text-[2rem] leading-none font-bold">
        las dos terminan en
        <svg aria-hidden="true" viewBox="0 0 40 60" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="h-14 w-9"><path d="M8 4c22 6 24 28 12 50M8 44l11 12 13-9" /></svg>
      </p>

      <Tarjeta grande className="mx-auto mt-5 flex max-w-[52rem] flex-col items-start gap-x-10 gap-y-5 p-5 sm:flex-row sm:items-center sm:p-8">
        <CompuViajero etapa={4} className="w-32 shrink-0 sm:w-40" />
        <div>
          <Titulo nivel="h3" className="text-[2rem] leading-tight">Un computador listo para estudiar</Titulo>
          <p className="mt-2 text-ud-cuerpo text-pretty">Llega sin costo a un niño, un colegio o una fundación que lo necesita.</p>
        </div>
      </Tarjeta>
    </Seccion>
  );
}
