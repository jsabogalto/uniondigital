"use client";

import { useEffect, useRef, useState } from "react";
import Boton from "@/components/ui/Boton";
import Seccion from "@/components/ui/Seccion";
import Titulo from "@/components/ui/Titulo";
import VideoVertical from "@/components/ui/VideoVertical";

/* Historias — los tres videos con su texto. En celular se pasan con el dedo.
   Suena uno a la vez y solo si alguien lo pone: nada se descarga antes, salvo la portada al acercarse.
   video: nombre del archivo en la carpeta "uniondigital" de ImageKit */
const HISTORIAS = [
  {
    titulo: "Colegio Manuela Beltrán, Soacha",
    texto: "12 computadores que una empresa ya no usaba hoy están en la sala de informática del colegio. Los estudiantes también aprendieron qué hay dentro de cada uno.",
    video: "donaciondecomputadoresmanuelabeltran.mp4",
    estilo: "bg-amarillo lg:-rotate-1",
  },
  {
    titulo: "Lina, Cali",
    texto: "Su computador viajó hasta Cali. Ahora hace en él sus trabajos de secundaria y aprende a programar en Roblox.",
    video: "donacioncomputadorescali.mp4",
    estilo: "bg-chicle lg:mt-14 lg:rotate-1",
  },
  {
    titulo: "José, Cundinamarca",
    texto: "Recibió un equipo reparado, de esos que muchos dan por perdidos. Hoy lo usa para sus tareas.",
    video: "josedonacioncomputador.mp4",
    estilo: "bg-cian lg:mt-5 lg:-rotate-1",
  },
];

function Historia({ titulo, texto, video, estilo, cerca, activo, onCambio }) {
  return (
    <li className="flex w-[82%] shrink-0 snap-center flex-col sm:w-[46%] lg:w-auto">
      <VideoVertical titulo={titulo} video={video} className={estilo} cerca={cerca} activo={activo} onCambio={onCambio} />
      <Titulo nivel="h3" className="mt-6">{titulo}</Titulo>
      <p className="mt-2 text-lg leading-relaxed text-pretty">{texto}</p>
    </li>
  );
}

export default function Historias() {
  const lista = useRef(null);
  const [cerca, setCerca] = useState(false);
  const [activo, setActivo] = useState(-1);

  useEffect(() => {
    const cargar = new IntersectionObserver(([e]) => e.isIntersecting && setCerca(true), { rootMargin: "600px 0px" });
    const mirar = new IntersectionObserver(([e]) => !e.isIntersecting && setActivo(-1));
    cargar.observe(lista.current);
    mirar.observe(lista.current);
    return () => {
      cargar.disconnect();
      mirar.disconnect();
    };
  }, []);

  return (
    <Seccion id="historias" titulo="Mira a quién le llegan los computadores">
      <p className="mt-6 max-w-[40rem] text-ud-cuerpo text-pretty">Detrás de cada equipo hay alguien que lo estaba esperando. Ellos lo cuentan mejor que nosotros.</p>
      <ul ref={lista} aria-label="Historias en video" className="-mx-4 mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-4 lg:mx-auto lg:grid lg:max-w-[68rem] lg:grid-cols-3 lg:gap-12 lg:overflow-visible lg:px-0">
        {HISTORIAS.map((h, i) => <Historia key={h.video} {...h} cerca={cerca} activo={activo === i} onCambio={(si) => setActivo(si ? i : -1)} />)}
      </ul>
      <div className="mt-8 lg:mt-12 lg:text-center"><Boton href="#donar">Quiero que mi computador sea el próximo</Boton></div>
    </Seccion>
  );
}
