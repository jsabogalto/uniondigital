import { notFound, permanentRedirect } from "next/navigation";
import Publicacion from "@/components/Blog/Publicacion";
import TarjetaBlog from "@/components/Blog/TarjetaBlog";
import Efectos from "@/components/Inicio/Efectos";
import Seccion from "@/components/ui/Seccion";
import { buscarPublicado, listarPublicados } from "@/lib/blog/consultas";
import { crearContenido } from "@/lib/blog/fabrica";

/* Los publicados se generan al compilar; los nuevos, en su primera visita */
export async function generateStaticParams() {
  const blogs = await listarPublicados();
  // Next exige al menos uno: con el blog vacío se usa una dirección que no existe (404)
  return blogs.length ? blogs.map(({ slug }) => ({ slug })) : [{ slug: "sin-publicaciones" }];
}

export async function generateMetadata({ params }) {
  const blog = await buscarPublicado((await params).slug);
  if (!blog || blog.redirigir) return { title: "Página no encontrada", robots: { index: false } };
  return crearContenido(blog.tipo, blog).metadatos();
}

export default async function BlogDetallePage({ params }) {
  const blog = await buscarPublicado((await params).slug);
  if (!blog) notFound();
  if (blog.redirigir) permanentRedirect(`/blog/${blog.redirigir}`);

  const contenido = crearContenido(blog.tipo, blog);
  const otros = (await listarPublicados()).filter((b) => b._id !== blog._id);
  const relacionados = [...otros.filter((b) => b.categoria === blog.categoria), ...otros.filter((b) => b.categoria !== blog.categoria)].slice(0, 3);

  return (
    <main className="tema-ud overflow-x-clip">
      <script
        type="application/ld+json"
        // "<" escapado: ningún texto del blog puede cerrar la etiqueta script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contenido.datosEstructurados()).replace(/</g, "\\u003c") }}
      />
      <Publicacion contenido={contenido} />
      {relacionados.length > 0 && (
        <Seccion id="relacionados" titulo="Sigue leyendo" className="font-ud text-negro">
          <ul className={`mt-8 grid gap-6 lg:gap-8 ${relacionados.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
            {relacionados.map((b) => <li key={b._id} className="min-w-0"><TarjetaBlog blog={b} as="h3" forma="alta" /></li>)}
          </ul>
        </Seccion>
      )}
      <Efectos />
    </main>
  );
}
