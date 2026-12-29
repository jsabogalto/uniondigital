import Image from "next/image";
import Link from "next/link";
import Etiqueta from "@/components/ui/Etiqueta";
import Tarjeta from "@/components/ui/Tarjeta";
import Titulo from "@/components/ui/Titulo";
import { fechaLarga } from "@/lib/blog/config";
import { crearContenido } from "@/lib/blog/fabrica";

/* TarjetaBlog — un artículo en la lista. Se pinta de amarillo y la foto se inclina al pasar el cursor.
   forma: "fila"   foto chica a la izquierda
          "alta"   foto arriba
          "ancha"  foto a la izquierda, de lado a lado (en celular, arriba)
          "grande" foto que llena el alto disponible
   as: el nivel del título para Google. etiqueta: si no la pasas, dice qué tipo de artículo es */
const FORMAS = {
  fila: { caja: "", foto: "w-[34%] max-w-56 border-r-3", sizes: "(min-width: 1024px) 220px, 34vw", texto: "min-w-0 flex-1 self-center p-4 sm:p-5", titulo: "text-lg! leading-snug! sm:text-xl!", resumen: "line-clamp-2 leading-snug max-sm:hidden" },
  alta: { caja: "flex-col", foto: "aspect-[16/9] border-b-3", sizes: "(min-width: 1024px) 640px, 94vw", texto: "flex flex-1 flex-col items-start p-5 sm:p-6", titulo: "text-[1.5rem]! leading-tight!", resumen: "leading-relaxed" },
  ancha: { caja: "flex-col lg:flex-row", foto: "aspect-[16/9] border-b-3 lg:w-[58%] lg:border-r-3 lg:border-b-0", sizes: "(min-width: 1024px) 760px, 94vw", texto: "flex flex-1 flex-col items-start justify-center p-5 sm:p-8 lg:p-10", titulo: "text-[1.75rem]! leading-tight! sm:text-[2.25rem]!", resumen: "text-lg leading-relaxed" },
  grande: { caja: "flex-col", foto: "aspect-[16/9] border-b-3 lg:aspect-auto lg:min-h-64 lg:flex-1", sizes: "(min-width: 1024px) 640px, 94vw", texto: "p-5 sm:p-7", titulo: "text-[1.75rem]! leading-tight! sm:text-[2rem]!", resumen: "text-lg leading-relaxed" },
};

export default function TarjetaBlog({ blog, as = "h2", forma = "fila", etiqueta, prioridad = false }) {
  const f = FORMAS[forma];
  const { tipoInfo, ruta } = crearContenido(blog.tipo, blog);
  return (
    <Tarjeta as="article" grande={forma === "ancha"} className={`group relative flex h-full hover:bg-amarillo ${f.caja}`}>
      {blog.portada && (
        <div className={`relative shrink-0 overflow-clip border-negro bg-cemento ${f.foto}`}>
          <Image src={blog.portada.url} alt={blog.portada.alt} fill preload={prioridad} sizes={f.sizes} className="object-cover transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-2" />
        </div>
      )}
      <div className={f.texto}>
        {forma !== "fila" && <Etiqueta as="p" fondo={etiqueta ? "bg-cian" : tipoInfo.fondo} className="mb-4">{etiqueta ?? tipoInfo.nombre}</Etiqueta>}
        <Titulo nivel={as} className={f.titulo}>
          {/* El enlace cubre toda la tarjeta */}
          <Link href={ruta} className="decoration-3 underline-offset-4 group-hover:underline after:absolute after:inset-0">{blog.titulo}</Link>
        </Titulo>
        <p className={`mt-2 text-pretty ${f.resumen}`}>{blog.resumen}</p>
        <p className={`font-tecnica text-[0.85rem] leading-snug ${forma === "alta" ? "mt-auto pt-4" : "mt-3"}`}>
          <time dateTime={blog.publicado}>{fechaLarga(blog.publicado)}</time> · <span className="whitespace-nowrap">{blog.minutos} min</span>
        </p>
      </div>
    </Tarjeta>
  );
}
