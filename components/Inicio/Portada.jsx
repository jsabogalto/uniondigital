import Image from "next/image";
import Etiqueta from "@/components/ui/Etiqueta";

/* Portada — la foto recortada sobre su marco amarillo: los pies se apoyan en el borde y la cabeza sobresale.
   Es la imagen principal de la página: preload la pide primero y Next la entrega liviana y al tamaño de cada pantalla.
   Para cambiarla, usa un PNG o WebP con fondo transparente, recortado al ras de la figura. */
const FOTO = {
  src: "/photos/donarcomputadoresuniondigital.png",
  alt: "Estudiante con uniforme de colegio sostiene la pantalla de un computador",
};

export default function Portada() {
  return (
    <div className="relative mx-auto mt-6 w-[calc(100%-1.5rem)] max-w-[27rem] lg:mt-4">
      <div className="aspect-square border-3 border-negro bg-amarillo shadow-dura-8" />
      <span aria-hidden="true" className="cinta -top-3 right-6 rotate-[14deg] [--cinta:var(--color-cian)]" />
      <div className="absolute inset-x-[3px] -top-[7%] bottom-[3px] z-2">
        <Image src={FOTO.src} alt={FOTO.alt} fill preload fetchPriority="high" sizes="(min-width: 480px) 432px, 90vw" className="object-contain object-bottom" />
      </div>
      <Etiqueta as="p" fondo="bg-cian" className="absolute! -right-3 -bottom-5 z-3 text-base! lg:-right-6">Listo para estudiar</Etiqueta>
    </div>
  );
}
