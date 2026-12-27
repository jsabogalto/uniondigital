import Image from "next/image";
import Link from "next/link";
import { crearContenido } from "@/lib/blog/fabrica";

const fecha = (iso) => new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeZone: "America/Bogota" }).format(new Date(iso));

export default function TarjetaBlog({ blog, as: Titulo = "h2", prioridad = false }) {
  const { tipoInfo, ruta } = crearContenido(blog.tipo, blog);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border-2 border-tinta bg-blanco">
      {blog.portada && (
        <div className="relative aspect-[16/9] overflow-hidden border-b-2 border-tinta bg-concreto">
          <Image
            src={blog.portada.url}
            alt={blog.portada.alt}
            fill
            preload={prioridad}
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 46vw, 92vw"
            className="object-cover transition-transform duration-500 ease-soft group-hover:scale-[1.04]"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-caption w-fit rounded-input px-2.5 py-1 font-semibold" style={{ background: tipoInfo.color }}>{tipoInfo.nombre}</p>
        <Titulo className="text-h3 mt-3 text-balance">
          {/* El enlace cubre toda la tarjeta */}
          <Link href={ruta} className="after:absolute after:inset-0">{blog.titulo}</Link>
        </Titulo>
        <p className="text-body mt-2 text-pretty">{blog.resumen}</p>
        <time dateTime={blog.publicado} className="text-small mt-auto pt-4 text-tinta-suave">{fecha(blog.publicado)}</time>
      </div>
    </article>
  );
}
