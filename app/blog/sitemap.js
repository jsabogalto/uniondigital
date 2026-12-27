// /blog/sitemap.xml — Se actualiza solo al publicar. Envíalo una vez en Search Console.
import { CATEGORIAS, SITIO } from "@/lib/blog/config";
import { listarPublicados } from "@/lib/blog/consultas";

export default async function sitemap() {
  const blogs = await listarPublicados();
  const ultima = (lista) => lista.map((b) => b.actualizado).sort().at(-1);
  return [
    { url: `${SITIO}/blog`, lastModified: ultima(blogs) },
    ...CATEGORIAS.map((c) => [c, blogs.filter((b) => b.categoria === c.id)])
      .filter(([, lista]) => lista.length)
      .map(([c, lista]) => ({ url: `${SITIO}/blog/categoria/${c.id}`, lastModified: ultima(lista) })),
    ...blogs.map((b) => ({
      url: `${SITIO}/blog/${b.slug}`,
      lastModified: b.actualizado,
      images: b.portada ? [SITIO + b.portada.url] : undefined,
    })),
  ];
}
