import BlogCategoria from "@/components/Blog/BlogCategoria";
import Efectos from "@/components/Inicio/Efectos";
import { Actualizacion, Reparacion } from "@/components/Mantenimiento/Arreglos";
import Causa from "@/components/Mantenimiento/Causa";
import HeroMantenimiento from "@/components/Mantenimiento/HeroMantenimiento";
import Limpieza from "@/components/Mantenimiento/Limpieza";
import Planes from "@/components/Mantenimiento/Planes";
import Proceso from "@/components/Mantenimiento/Proceso";
import Zonas, { Cierre, Preguntas } from "@/components/Mantenimiento/Zonas";
import { SITIO } from "@/lib/blog/config";
import { PRECIO, ZONAS } from "@/lib/mantenimiento";
import { RUTAS } from "@/lib/sitio";

/* Mantenimiento — la página que trabaja la búsqueda "mantenimiento de computadores a domicilio", con reparación como apoyo.
   Primero vende el servicio y después cuenta la causa. Textos, precio y zonas: lib/mantenimiento.js */
const url = SITIO + RUTAS.mantenimiento;
const title = "Mantenimiento de computadores a domicilio en Bogotá";
const description =
  "Mantenimiento de computadores a domicilio en Bogotá por $130.000. Reparación con cotización previa, memoria RAM y disco SSD. Con garantía. Agenda hoy.";
const imagen = { url: "/og/mantenimiento.png", width: 1200, height: 630, alt: "Mantenimiento de computadores a domicilio en Bogotá por $130.000" };

export const metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", locale: "es_CO", siteName: "Unión Digital", url, title, description, images: [imagen] },
};

const DATOS = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${url}#servicio`,
      name: "Mantenimiento de computadores a domicilio",
      serviceType: "Mantenimiento y reparación de computadores",
      url,
      description,
      areaServed: { "@type": "City", name: "Bogotá", containsPlace: ZONAS.map((name) => ({ "@type": "AdministrativeArea", name })) },
      provider: { "@id": `${SITIO}/#organizacion` },
      offers: { "@type": "Offer", price: String(PRECIO.valor), priceCurrency: "COP", url },
    },
    {
      "@type": "WebPage",
      "@id": `${url}#pagina`,
      url,
      name: title,
      description,
      inLanguage: "es-CO",
      isPartOf: { "@id": `${SITIO}/#sitio` },
      mainEntity: { "@id": `${url}#servicio` },
      primaryImageOfPage: { "@type": "ImageObject", url: SITIO + imagen.url, width: imagen.width, height: imagen.height },
      breadcrumb: { "@id": `${url}#ruta` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#ruta`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Unión Digital", item: `${SITIO}/` },
        { "@type": "ListItem", position: 2, name: "Mantenimiento de computadores a domicilio", item: url },
      ],
    },
  ],
};

export default function Mantenimiento() {
  return (
    <main className="tema-ud overflow-x-clip font-ud text-base leading-[1.6] text-negro">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(DATOS) }} />
      <HeroMantenimiento />
      <Planes />
      <Proceso />
      <Limpieza />
      <Reparacion />
      <Actualizacion />
      <Causa />
      <Zonas />
      <Preguntas />
      <BlogCategoria categoria="mantenimiento" titulo="Cuida tu computador" descripcion="Consejos prácticos para cuidar, limpiar y mejorar tu equipo." />
      <Cierre />
      <Efectos />
    </main>
  );
}
