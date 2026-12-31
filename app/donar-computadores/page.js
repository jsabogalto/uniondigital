import BlogCategoria from "@/components/Blog/BlogCategoria";
import ComoDonar from "@/components/Donar/ComoDonar";
import Diagnostico from "@/components/Donar/Diagnostico";
import HeroDonar from "@/components/Donar/HeroDonar";
import Historias from "@/components/Donar/Historias";
import Mensaje from "@/components/Donar/Mensaje";
import OtrosCaminos, { Cierre } from "@/components/Donar/OtrosCaminos";
import PorQueDonar from "@/components/Donar/PorQueDonar";
import Preguntas from "@/components/Donar/Preguntas";
import QueHacemosConTuEquipo from "@/components/Donar/QueHacemosConTuEquipo";
import QueRecibimos, { Logros } from "@/components/Donar/QueRecibimos";
import Efectos from "@/components/Inicio/Efectos";
import EmpresasAColegios from "@/components/Donar/EmpresasAColegios";
import { SITIO } from "@/lib/blog/config";

/* Donar computadores — la página que trabaja la búsqueda "donar computadores".
   Primero todo lo de donar; al final, el formulario para aliados, voluntarios y colegios. */
const url = `${SITIO}/donar-computadores`;
const title = "Donar computadores para niños en Bogotá | Unión Digital";
const description =
  "Dona el computador que ya no usas. Lo recogemos gratis en Bogotá y Soacha, lo reparamos y lo entregamos a niños y colegios. Recibe tu certificado.";
const foto = { url: "/photos/donacioncomputadorescolegios.jpeg", width: 2048, height: 1220, alt: "Estudiantes de un colegio usando un computador donado" };

export const metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", locale: "es_CO", siteName: "Unión Digital", url, title, description, images: [foto] },
};

const DATOS = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${url}#pagina`,
      url,
      name: title,
      description,
      inLanguage: "es-CO",
      isPartOf: { "@id": `${SITIO}/#sitio` },
      about: { "@id": `${SITIO}/#organizacion` },
      primaryImageOfPage: { "@type": "ImageObject", url: SITIO + foto.url, width: foto.width, height: foto.height },
      breadcrumb: { "@id": `${url}#ruta` },
      potentialAction: { "@type": "DonateAction", name: "Donar un computador", target: `${url}#donar`, recipient: { "@id": `${SITIO}/#organizacion` } },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#ruta`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Unión Digital", item: `${SITIO}/` },
        { "@type": "ListItem", position: 2, name: "Donar computadores", item: url },
      ],
    },
  ],
};

export default function DonarComputadores() {
  return (
    <main className="tema-ud overflow-x-clip font-ud text-base leading-[1.6] text-negro">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(DATOS) }} />
      <HeroDonar />
      <Historias />
      <EmpresasAColegios/>
      <PorQueDonar />
      <ComoDonar />
      <QueRecibimos />
      <Diagnostico />
      <QueHacemosConTuEquipo />
      <Logros />
      <OtrosCaminos />
      <Preguntas />
      <BlogCategoria
        titulo="Comunidad"
        descripcion="Historias, guías y respuestas para darle una segunda vida a tu computador."
      />
      <Cierre />
      <Mensaje />
      <Efectos />
    </main>
  );
}
