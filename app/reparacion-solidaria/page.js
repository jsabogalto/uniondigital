import HeroReparacion from "@/components/Reparacion/HeroReparacion";
import CtaBanner from "@/components/CtaBanner/CtaBanner";
import { SITIO } from "@/lib/blog/config";

const url = `${SITIO}/reparacion-solidaria`;
const title = "Reparación de computadores en Bogotá a domicilio | Unión Digital";
const description =
  "Mantenimiento y reparación de computadores en Bogotá a domicilio. Todas las marcas, más memoria RAM, discos sólidos y garantía. Solicita tu visita en línea.";

export const metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", locale: "es_CO", siteName: "Unión Digital", url, title, description },
};

/* Datos para Google: qué servicio es, quién lo presta y dónde */
const servicio = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Mantenimiento y reparación de computadores a domicilio",
  serviceType: "Reparación de computadores",
  url,
  description,
  areaServed: { "@type": "City", name: "Bogotá" },
  provider: { "@type": "NGO", name: "Unión Digital", legalName: "Fundación Ambiental Reciclando Unidos", url: SITIO },
};

export default function ReparacionSolidariaPage() {
  return (
    <>
      <div className="pt-2">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(servicio) }} />
      <HeroReparacion />
      <CtaBanner
          id="reparacion"
          title="¿Necesitas reparar tu computador? Repáralo con nosotros"
          subrayar="Repáralo con nosotros"
          description="Hacemos mantenimiento y reparación a domicilio en Bogotá. Cada servicio nos ayuda a entregar más computadores a niños y colegios."
          cta={{
            href: "/reparacion-solidaria",
            label: "Reparar mi computador",
          }}
          cta2={{ href: "/#donar", label: "Prefiero donarlo" }}
        />
      </div>

    </>
  );
}
