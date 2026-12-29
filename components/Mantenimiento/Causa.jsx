"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Boton from "@/components/ui/Boton";
import Tarjeta from "@/components/ui/Tarjeta";
import Titulo from "@/components/ui/Titulo";
import VideoVertical from "@/components/ui/VideoVertical";
import { RUTAS } from "@/lib/sitio";

/* Causa — a dónde va lo que paga el cliente, con el video del colegio */
export default function Causa() {
  const raiz = useRef(null);
  const [cerca, setCerca] = useState(false);
  const [activo, setActivo] = useState(false);

  useEffect(() => {
    const cargar = new IntersectionObserver(([e]) => e.isIntersecting && setCerca(true), { rootMargin: "600px 0px" });
    const mirar = new IntersectionObserver(([e]) => !e.isIntersecting && setActivo(false));
    cargar.observe(raiz.current);
    mirar.observe(raiz.current);
    return () => {
      cargar.disconnect();
      mirar.disconnect();
    };
  }, []);

  return (
    <section ref={raiz} id="causa" aria-labelledby="titulo-causa" className="contenedor-ud py-8 lg:py-12">
      <Tarjeta grande fondo="bg-cian" className="grid items-center gap-10 p-5 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16 lg:p-14">
        <div>
          <Titulo id="titulo-causa" className="text-[2.1rem]! leading-tight! sm:text-ud-hero!">Tu reparación también ayuda a un niño</Titulo>
          <p className="mt-5 max-w-[38rem] text-ud-cuerpo text-pretty">Somos una fundación. Este servicio sostiene nuestro trabajo: con lo que pagas, reparamos computadores que entregamos a niños y colegios.</p>
          <p className="mt-4 max-w-[38rem] text-ud-cuerpo text-pretty">Tú recibes un servicio profesional con garantía, y un estudiante recibe la oportunidad de aprender.</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-5">
            <Boton href={`${RUTAS.donar}#historias`} variante="secundario">Conoce a quién ayudas</Boton>
            <p className="text-lg">¿Ya no lo usas? Puedes <Link href={RUTAS.donar} className="font-semibold text-enlace underline decoration-2 underline-offset-4">donar un computador</Link>.</p>
          </div>
        </div>
        <figure className="mx-auto w-full max-w-[19rem]">
          <VideoVertical titulo="Colegio Manuela Beltrán, Soacha" video="donaciondecomputadoresmanuelabeltran.mp4" className="bg-amarillo lg:rotate-2" cerca={cerca} activo={activo} onCambio={setActivo} />
          <figcaption className="mt-5 text-lg leading-snug font-semibold text-pretty">Colegio Manuela Beltrán, Soacha</figcaption>
        </figure>
      </Tarjeta>
    </section>
  );
}
