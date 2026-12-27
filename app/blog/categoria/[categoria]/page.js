import Link from "next/link";
import { notFound } from "next/navigation";
import TarjetaBlog from "@/components/Blog/TarjetaBlog";
import { CATEGORIAS, MARCA, SITIO, categoriaPorId } from "@/lib/blog/config";
import { listarPublicados } from "@/lib/blog/consultas";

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
    openGraph: { type: "website", locale: "es_CO", siteName: MARCA, url, title, description: c.descripcion },
  };
}

export default async function CategoriaPage({ params }) {
  const c = categoriaPorId((await params).categoria);
  const blogs = c ? (await listarPublicados()).filter((b) => b.categoria === c.id) : [];
  if (!blogs.length) notFound(); // una categoría vacía no debe quedar en Google

  return (
    <div className="container-site py-10 text-tinta md:py-14">
      <nav aria-label="Ruta" className="text-small flex gap-2">
        <Link href="/" className="underline underline-offset-4">Inicio</Link> › <Link href="/blog" className="underline underline-offset-4">Blog</Link>
      </nav>
      <h1 className="text-display mt-5 text-balance">{c.nombre}</h1>
      <p className="text-lead mt-4 max-w-2xl text-pretty">{c.descripcion}</p>
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {blogs.map((b, i) => <li key={b._id}><TarjetaBlog blog={b} prioridad={i === 0} /></li>)}
      </ul>
    </div>
  );
}
