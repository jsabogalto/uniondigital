import Image from "next/image";
import Etiqueta from "@/components/ui/Etiqueta";
import Titulo from "@/components/ui/Titulo";
import { categoriaPorId, destinoDe, fechaLarga } from "@/lib/blog/config";
import { conIndice } from "@/lib/blog/html";
import Invitacion from "./Invitacion";
import Lectura from "./Lectura";
import Preguntas from "./Preguntas";
import RutaMigas from "./RutaMigas";
import "./contenido.css";

/* Artículo completo. Recibe lo que entrega la fábrica: crearContenido(tipo, datos) */
export default function Publicacion({ contenido: c }) {
  const { contenido: html, indice } = conIndice(c.contenido); // ya viene limpio desde la base de datos
  const categoria = categoriaPorId(c.categoria);
  const titulos = indice.filter((i) => i.nivel === 2);
  const secciones = c.tipoInfo.indice && titulos.length >= 3 ? [...titulos, ...(c.preguntas?.length ? [{ id: "preguntas-frecuentes", texto: "Preguntas frecuentes" }] : [])] : [];
  const actualizado = c.publicado && c.actualizado?.slice(0, 10) !== c.publicado.slice(0, 10);
  const migas = [{ href: "/", nombre: "Inicio" }, { href: "/blog", nombre: "Blog" }, categoria && { href: `/blog/categoria/${categoria.id}`, nombre: categoria.nombre }].filter(Boolean);

  return (
    <article className="font-ud text-base leading-[1.6] text-negro">
      <header className="pt-6 lg:pt-8">
        <div className={`contenedor-ud grid items-center gap-10 ${c.portada ? "lg:grid-cols-[1.1fr_1fr] lg:gap-14" : ""}`}>
          <div>
            <RutaMigas migas={migas} />
            <Etiqueta as="p" fondo={c.tipoInfo.fondo} className="mt-5">{c.tipoInfo.nombre}</Etiqueta>
            <Titulo nivel="h1" talla="hero" className="mt-5 text-[2.1rem]! sm:text-ud-h2! xl:text-[2.85rem]!">{c.titulo}</Titulo>
            <p className="mt-5 max-w-[40rem] text-ud-cuerpo text-pretty">{c.resumen}</p>
            <p className="mt-5 font-tecnica text-[0.9rem] leading-relaxed">
              Por <strong>{c.autor}</strong>
              {c.publicado && <> · <time dateTime={c.publicado}>{fechaLarga(c.publicado)}</time></>}
              {actualizado && <> · Actualizado el <time dateTime={c.actualizado}>{fechaLarga(c.actualizado)}</time></>}
              {" "}· <span className="whitespace-nowrap">{c.minutosLectura} min de lectura</span>
            </p>
          </div>
          {c.portada && (
            <div className="relative mr-2 lg:rotate-1">
              <Image
                src={c.portada.url}
                alt={c.portada.alt}
                width={c.portada.ancho}
                height={c.portada.alto}
                preload
                sizes="(min-width: 1024px) 620px, 94vw"
                className="h-auto w-full border-3 border-negro bg-cemento shadow-dura-6 lg:shadow-dura-8"
              />
              <span aria-hidden="true" className="cinta -top-4 right-8 rotate-[8deg] [--cinta:var(--color-cian)]" />
            </div>
          )}
        </div>
        <div aria-hidden="true" className="onda mt-10 lg:mt-14" />
      </header>

      <div className="pt-8 lg:pt-12">
        <Lectura secciones={secciones} minutos={c.minutosLectura}>
          <div className="border-y-3 border-negro bg-lienzo px-4 py-8 max-lg:-mx-4 lg:border-x-3 lg:px-14 lg:py-12 lg:shadow-dura-8">
            <div className="contenido-blog mx-auto max-w-[44rem]" dangerouslySetInnerHTML={{ __html: html }} />
          </div>
          <Preguntas preguntas={c.preguntas} className="mt-14" />
        </Lectura>
      </div>

      <Invitacion destino={destinoDe(c)} />
    </article>
  );
}
