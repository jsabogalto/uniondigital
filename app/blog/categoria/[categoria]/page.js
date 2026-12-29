import { notFound } from "next/navigation";
import HeroBlog from "@/components/Blog/HeroBlog";
import ListaBlogs from "@/components/Blog/ListaBlogs";
import Efectos from "@/components/Inicio/Efectos";
import { CATEGORIAS, MARCA, SITIO, categoriaPorId } from "@/lib/blog/config";
import { listarPublicados } from "@/lib/blog/consultas";
import { datosDeLista } from "@/lib/blog/fabrica";

export const generateStaticParams = () => CATEGORIAS.map(({ id }) => ({ categoria: id }));

export async function generateMetadata({ params }) {
  const c = categoriaPorId((await params).categoria);
  if (!c) return { title: "Página no encontrada", robots: { index: false } };
  const title = `${c.nombre} | Blog de ${MARCA}`;
  const url = `${SITIO}/blog/categoria/${c.id}`;
  return {
    title: { absolute: title },
    description: c.descripcion,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "es_CO", siteName: MARCA, url, title, description: c.descripcion, images: [{ url: "/og/inicio.png", alt: "Unión Digital: tecnología que pasa de mano en mano" }] },
  };
}

export default async function CategoriaPage({ params }) {
  const c = categoriaPorId((await params).categoria);
  const todos = c ? await listarPublicados() : [];
  const blogs = todos.filter((b) => b.categoria === c.id);
  if (!blogs.length) notFound(); // una categoría vacía no debe quedar en Google

  const url = `${SITIO}/blog/categoria/${c.id}`;
  const datos = datosDeLista({ tipo: "CollectionPage", url, nombre: c.nombre, descripcion: c.descripcion, blogs, migas: [{ nombre: "Blog", url: `${SITIO}/blog` }, { nombre: c.nombre, url }] });

  return (
    <main className="tema-ud overflow-x-clip font-ud text-base leading-[1.6] text-negro">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: datos }} />
      <HeroBlog titulo={c.nombre} descripcion={c.descripcion} migas={[{ href: "/", nombre: "Inicio" }, { href: "/blog", nombre: "Blog" }, { nombre: c.nombre }]} blogs={todos} actual={c.id} />
      <div className="contenedor-ud py-10 lg:py-14"><ListaBlogs blogs={blogs} /></div>
      <Efectos />
    </main>
  );
}
