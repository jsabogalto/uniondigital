import Link from "next/link";
import Etiqueta from "@/components/ui/Etiqueta";
import Titulo from "@/components/ui/Titulo";
import { categoriasCon } from "@/lib/blog/config";
import RutaMigas from "./RutaMigas";
import SegundaVida from "./SegundaVida";

/* HeroBlog — encabezado de /blog y de cada categoría: título, temas y el computador que vuelve a servir */
export default function HeroBlog({ titulo, descripcion, migas, blogs, actual }) {
  const categorias = categoriasCon(blogs);
  return (
    <section aria-labelledby="titulo-blog" className="pt-8 lg:pt-10">
      <div className="contenedor-ud flex items-center justify-between gap-12">
        <div className="min-w-0">
          <RutaMigas migas={migas} />
          <Titulo nivel="h1" talla="hero" id="titulo-blog" className="mt-5 max-w-[20ch]">{titulo}</Titulo>
          <p className="mt-5 max-w-[38rem] text-ud-cuerpo text-pretty">{descripcion}</p>
          {categorias.length > 0 && (
            <nav aria-label="Temas del blog" className="mt-7">
              <ul className="flex flex-wrap gap-3">
                {[{ id: "", nombre: "Todos" }, ...categorias].map((c) => (
                  <li key={c.id}>
                    <Link href={c.id ? `/blog/categoria/${c.id}` : "/blog"} aria-current={c.id === actual ? "page" : undefined} className="group block">
                      <Etiqueta fondo="bg-lienzo group-hover:bg-amarillo group-aria-[current=page]:bg-cian" className="oprimible">{c.nombre}</Etiqueta>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
        <SegundaVida />
      </div>
      <div aria-hidden="true" className="onda mt-10 lg:mt-12" />
    </section>
  );
}
