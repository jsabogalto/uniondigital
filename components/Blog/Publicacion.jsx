import Image from "next/image";
import Link from "next/link";
import DonateButton from "@/components/DonateButton/DonateButton";
import { categoriaPorId } from "@/lib/blog/config";
import { conIndice } from "@/lib/blog/html";
import Preguntas from "./Preguntas";
import "./contenido.css";

const fecha = (iso) => new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeZone: "America/Bogota" }).format(new Date(iso));

/* Artículo completo. Recibe lo que entrega la fábrica: crearContenido(tipo, datos) */
export default function Publicacion({ contenido: c }) {
  const { contenido: html, indice } = conIndice(c.contenido); // ya viene limpio desde la base de datos
  const categoria = categoriaPorId(c.categoria);
  const secciones = indice.filter((i) => i.nivel === 2);
  const actualizado = c.publicado && c.actualizado?.slice(0, 10) !== c.publicado.slice(0, 10);

  return (
    <article className="mx-auto w-full max-w-3xl">
      <nav aria-label="Ruta" className="text-small flex flex-wrap gap-x-2">
        <Link href="/" className="underline underline-offset-4">Inicio</Link> ›
        <Link href="/blog" className="underline underline-offset-4">Blog</Link>
        {categoria && <>› <Link href={`/blog/categoria/${categoria.id}`} className="underline underline-offset-4">{categoria.nombre}</Link></>}
      </nav>

      <header className="mt-6">
        <p className="text-caption w-fit rounded-input px-2.5 py-1 font-semibold" style={{ background: c.tipoInfo.color }}>{c.tipoInfo.nombre}</p>
        <h1 className="text-display mt-3 text-balance">{c.titulo}</h1>
        <p className="text-lead mt-4 text-pretty">{c.resumen}</p>
        <p className="text-small mt-4 text-tinta-suave">
          Por {c.autor}
          {c.publicado && <> · <time dateTime={c.publicado}>{fecha(c.publicado)}</time></>}
          {actualizado && <> · Actualizado el <time dateTime={c.actualizado}>{fecha(c.actualizado)}</time></>}
          {" "}· {c.minutosLectura} min de lectura
        </p>
      </header>

      {c.portada && (
        <Image
          src={c.portada.url}
          alt={c.portada.alt}
          width={c.portada.ancho}
          height={c.portada.alto}
          preload
          sizes="(min-width: 800px) 768px, 92vw"
          className="mt-8 h-auto w-full rounded-card border-2 border-tinta"
        />
      )}

      {c.tipoInfo.indice && secciones.length >= 3 && (
        <nav aria-label="Contenido" className="mt-8 rounded-card bg-sol-100 p-5">
          <p className="font-semibold">En esta página</p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5">
            {secciones.map((s) => <li key={s.id}><a href={`#${s.id}`} className="underline underline-offset-4">{s.texto}</a></li>)}
            {c.preguntas?.length > 0 && <li><a href="#preguntas-frecuentes" className="underline underline-offset-4">Preguntas frecuentes</a></li>}
          </ol>
        </nav>
      )}

      <div className="contenido-blog mt-8" dangerouslySetInnerHTML={{ __html: html }} />

      <Preguntas preguntas={c.preguntas} className="mt-14" />

      <aside className="mt-14 rounded-card bg-menta-200 p-6 sm:p-8">
        <p className="text-h3 font-titulo font-normal">¿Tienes un computador que ya no usas?</p>
        <p className="mt-2">Lo recogemos gratis, lo reparamos y se lo entregamos a un estudiante que lo necesita.</p>
        <DonateButton href="/#donar" label="Agendar la recolección" size="sm" className="mt-5" />
      </aside>
    </article>
  );
}
