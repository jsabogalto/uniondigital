import Link from "next/link";
import TarjetaBlog from "@/components/Blog/TarjetaBlog";
import { CATEGORIAS, MARCA, SITIO } from "@/lib/blog/config";
import { listarPublicados } from "@/lib/blog/consultas";

const titulo = `Blog: tecnología, educación y reciclaje | ${MARCA}`;
const descripcion =
  "Guías para cuidar o donar tu computador, reciclar equipos electrónicos y llevar tecnología a los colegios de Colombia.";

export const metadata = {
  title: { absolute: titulo },
  description: descripcion,
  alternates: { canonical: `${SITIO}/blog` },
  openGraph: { type: "website", locale: "es_CO", siteName: MARCA, url: `${SITIO}/blog`, title: titulo, description: descripcion },
};

export default async function BlogPage() {
  const blogs = await listarPublicados();
  const categorias = CATEGORIAS.filter((c) => blogs.some((b) => b.categoria === c.id));

  return (
    <div className="container-site py-10 text-tinta md:py-14">
      <h1 className="text-display text-balance text-4xl">Tecnología que vuelve a servir</h1>
      <p className="text-lead mt-4 max-w-2xl text-pretty">{descripcion}</p>

      {categorias.length > 0 && (
        <nav aria-label="Categorías" className="mt-6 flex flex-wrap gap-2.5">
          {categorias.map((c) => (
            <Link key={c.id} href={`/blog/categoria/${c.id}`} className="rounded-pill border-2 border-tinta bg-blanco px-4 py-2 font-medium hover:bg-sol-200">{c.nombre}</Link>
          ))}
        </nav>
      )}

      {blogs.length === 0 ? (
        <p className="mt-10">Muy pronto publicaremos nuestros primeros artículos.</p>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {blogs.map((b, i) => <li key={b._id}><TarjetaBlog blog={b} prioridad={i === 0} /></li>)}
        </ul>
      )}
    </div>
  );
}
