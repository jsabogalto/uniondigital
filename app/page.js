import ComoNosSostenemos from "@/components/Inicio/ComoNosSostenemos";
import Efectos from "@/components/Inicio/Efectos";
import HeroInicio from "@/components/Inicio/HeroInicio";
import QueHacemos from "@/components/Inicio/QueHacemos";
import QuienesSomos from "@/components/Inicio/QuienesSomos";
import { SITIO } from "@/lib/blog/config";

/* Inicio — la marca: qué es la fundación, qué hace y cómo se sostiene.
   La búsqueda "donar computadores" la trabaja /donar-computadores: aquí no se repite, para que no compitan. */
const titulo = "Unión Digital: tecnología que pasa de mano en mano";
const descripcion =
  "Conoce Unión Digital, el programa que repara computadores y enseña tecnología a niños de Bogotá, Soacha y Cundinamarca. Esta es nuestra historia.";
const portada = { url: "/og/inicio.png", width: 1200, height: 630, alt: "Unión Digital: tecnología que pasa de mano en mano" };

export const metadata = {
  title: { absolute: titulo },
  description: descripcion,
  alternates: { canonical: `${SITIO}/` },
  openGraph: { type: "website", locale: "es_CO", siteName: "Unión Digital", url: `${SITIO}/`, title: titulo, description: descripcion, images: [portada] },
};

const PAGINA = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${SITIO}/#pagina`,
  url: `${SITIO}/`,
  name: titulo,
  description: descripcion,
  inLanguage: "es-CO",
  isPartOf: { "@id": `${SITIO}/#sitio` },
  mainEntity: { "@id": `${SITIO}/#organizacion` },
};

export default function Inicio() {
  return (
    <main className="tema-ud overflow-x-clip font-ud text-base leading-[1.6] text-negro">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PAGINA) }} />
      <HeroInicio />
      <QuienesSomos />
      <QueHacemos />
      <ComoNosSostenemos />
      <Efectos />
    </main>
  );
}
