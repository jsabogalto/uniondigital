import Boton from "@/components/ui/Boton";
import Seccion from "@/components/ui/Seccion";
import { categoriaPorId } from "@/lib/blog/config";
import { listarPublicados } from "@/lib/blog/consultas";
import TarjetaBlog from "./TarjetaBlog";

/* ─────────────────────────────────────────────────────────────────────────────
   BlogCategoria — los artículos de una categoría, del más nuevo al más viejo: uno grande
   con tres al lado y los demás debajo, en dos columnas. Los nuevos entran solos al publicarlos.
   La descripción de cada uno es el "Resumen" que escribes en el panel.

   <BlogCategoria />                                  → artículos sobre donar computadores
   <BlogCategoria categoria="mantenimiento" titulo="Cuida tu equipo" descripcion="…" />
   <BlogCategoria cantidad={4} />                     → menos artículos (por defecto, hasta 12)

   Es un componente de servidor: úsalo en un page.js sin "use client".
───────────────────────────────────────────────────────────────────────────── */

export default async function BlogCategoria({
  categoria: id = "donacion-de-equipos",
  titulo = "Guías para donar computadores",
  descripcion = "Qué revisar, cómo borrar tus datos y a quién ayudas con el equipo que ya no usas.",
  cantidad = 12,
  className = "",
}) {
  const categoria = categoriaPorId(id);
  const [principal, ...otros] = (await listarPublicados()).filter((b) => b.categoria === id).slice(0, cantidad);
  if (!categoria || !principal) return null; // sin artículos, la sección no aparece

  const alLado = otros.slice(0, 3);
  const debajo = otros.slice(3);
  const lista = (blogs, clase) => blogs.length > 0 && <ul className={clase}>{blogs.map((b) => <li key={b._id} className="min-w-0"><TarjetaBlog blog={b} as="h3" /></li>)}</ul>;

  return (
    <Seccion id={`blog-${id}`} titulo={titulo} className={`font-ud text-negro ${className}`}>
      <p className="mt-6 max-w-[40rem] text-ud-cuerpo text-pretty">{descripcion}</p>
      <div className={`mt-8 grid gap-6 lg:gap-8 ${alLado.length ? "lg:grid-cols-2" : ""}`}>
        <TarjetaBlog blog={principal} as="h3" forma="grande" etiqueta={categoria.nombre} />
        {lista(alLado, "grid gap-6 lg:gap-8")}
      </div>
      {lista(debajo, "mt-6 grid gap-6 lg:mt-8 lg:grid-cols-2 lg:gap-8 lg:[&>li:last-child:nth-child(odd)]:col-span-2")}
      <div className="mt-9"><Boton href={`/blog/categoria/${id}`} variante="secundario">Ver todos los artículos</Boton></div>
    </Seccion>
  );
}
