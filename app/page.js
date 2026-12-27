import Hero from "@/components/Hero/Hero";
import HorizontalWords from "@/components/HorizontalWords/HorizontalWords";
import DonarInfo from "@/components/DonarInfo/DonaInfo";
import ServiceCards from "@/components/ServiceCards/ServiceCards";
import { DONAR_INFO } from "@/lib/data";
import CtaBanner from "@/components/CtaBanner/CtaBanner";
import BlogCategoria from "@/components/Blog/BlogCategoria";
import PreguntasFrecuentes from "@/components/PreguntasFrecuentes/PreguntasFrecuentes";
import Testimonios from "@/components/Testiomonios/Testimonios";

export default function Home() {
  return (
    <>
      <div className="">
        <Hero />
        <HorizontalWords />
        <Testimonios />
        {/* <FlickCards /> */}

        <DonarInfo items={DONAR_INFO} bg="#ffffff" />
        {/* <ComoDonar /> */}
        <ServiceCards />
        <CtaBanner
          id="reparacion"
          title="¿No vas a donar tu computador? Repáralo con nosotros"
          subrayar="Repáralo con nosotros"
          description="Hacemos mantenimiento y reparación a domicilio en Bogotá. Cada servicio nos ayuda a entregar más computadores a niños y colegios."
          cta={{
            href: "/reparacion-solidaria",
            label: "Reparar mi computador",
          }}
          cta2={{ href: "/#donar", label: "Prefiero donarlo" }}
        />
        <BlogCategoria
          titulo="Comunidad"
          descripcion="Historias, guías y respuestas para darle una segunda vida a tu computador."
        />
      </div>
      {/* <PreguntasFrecuentes
  titulo="Preguntas frecuentes"
  preguntas={[
    { pregunta: "¿Qué marcas de computadores reparan?", respuesta: "Trabajamos con todas las marcas." },
    { pregunta: "¿El servicio tiene garantía?", respuesta: "Sí. …", enlace: { href: "/reparacion-solidaria", texto: "Ver el servicio" } },
  ]}
/> */}
      {/* <CursorBubble/> */}
    </>
  );
}
