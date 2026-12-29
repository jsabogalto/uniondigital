import Image from "next/image";
import Etiqueta from "@/components/ui/Etiqueta";
import Seccion from "@/components/ui/Seccion";
import Tarjeta from "@/components/ui/Tarjeta";
import Titulo from "@/components/ui/Titulo";

/* QueRecibimos — qué equipos sirven y qué pasa con los que no tienen arreglo. Logros — las cifras con su foto */
const RECIBIMOS = ["Portátiles", "Computadores de escritorio", "Pantallas", "Teclados", "Cargadores", "Partes"];
const DESTINOS = [
  { titulo: "Si funciona o tiene arreglo", texto: "Lo dejamos listo para estudiar y lo entregamos.", franja: "bg-cian" },
  { titulo: "Si no tiene arreglo", texto: "Usamos sus piezas para reparar otro.", franja: "bg-amarillo" },
  { titulo: "Lo que no se puede aprovechar", texto: "Va a gestores autorizados de residuos electrónicos.", franja: "bg-chicle" },
];
const CIFRAS = [
  { valor: 72, texto: "computadores entregados" },
  { valor: 4, texto: "colegios beneficiados" },
  { valor: 3, texto: "toneladas de residuos electrónicos recicladas" },
];

export default function QueRecibimos() {
  return (
    <Seccion id="que-recibimos" titulo="Portátiles y computadores, aunque estén dañados o viejos">
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
        <div>
          <p className="text-ud-cuerpo text-pretty">Funcione o no, nos sirve. Recibimos portátiles, computadores de escritorio, pantallas, teclados, cargadores y partes. No tienes que saber qué le pasa: eso lo revisamos nosotros.</p>
          <ul aria-label="Equipos que recibimos" className="mt-6 flex flex-wrap gap-3">{RECIBIMOS.map((r) => <Etiqueta as="li" key={r}>{r}</Etiqueta>)}</ul>
        </div>
        <Tarjeta as="ul" className="divide-y-3 divide-negro">
          {DESTINOS.map(({ titulo, texto, franja }) => (
            <li key={titulo} className="flex">
              <span aria-hidden="true" className={`w-5 shrink-0 border-r-3 border-negro sm:w-8 ${franja}`} />
              <div className="p-5 sm:p-6">
                <Titulo nivel="h3" className="leading-tight!">{titulo}</Titulo>
                <p className="mt-1.5 text-lg leading-relaxed text-pretty">{texto}</p>
              </div>
            </li>
          ))}
        </Tarjeta>
      </div>
    </Seccion>
  );
}

export function Logros() {
  return (
    <Seccion id="logros" titulo="Lo que hemos logrado juntos">
      <Tarjeta grande className="mt-8 grid lg:grid-cols-[1.25fr_1fr]">
        <div className="relative aspect-[5/3] border-b-3 border-negro lg:aspect-auto lg:min-h-[30rem] lg:border-r-3 lg:border-b-0">
          <Image src="/photos/donacioncomputadorescolegios.jpeg" alt="Estudiantes de un colegio usando un computador donado" fill sizes="(min-width: 1400px) 720px, (min-width: 1024px) 54vw, 94vw" className="object-cover" />
        </div>
        <ul className="grid divide-y-3 divide-negro bg-amarillo">
          {CIFRAS.map(({ valor, texto }) => (
            <li key={valor} className="flex items-center gap-5 px-5 py-4 sm:px-8">
              <strong className="w-[2ch] shrink-0 text-[4.5rem] leading-none font-bold tracking-[-0.04em] tabular-nums lg:text-[5.5rem]">{valor}</strong>
              <span className="text-xl leading-snug font-bold text-pretty">{texto}</span>
            </li>
          ))}
        </ul>
      </Tarjeta>
    </Seccion>
  );
}
