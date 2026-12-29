// /sitemap.xml — Todas las páginas del sitio. Los artículos entran solos al publicarlos en el panel
// y salen al despublicarlos. Envíalo una vez en Google Search Console y en Bing Webmaster Tools.
import { CATEGORIAS, SITIO } from "@/lib/blog/config";
import { listarPublicados } from "@/lib/blog/consultas";

/* Páginas fijas: agrega aquí las que crees a mano, solo si ya existen */
const PAGINAS = ["", "/donar-computadores", "/mantenimiento-de-computadores-a-domicilio"];

export default async function sitemap() {
  const blogs = await listarPublicados();
  const ultima = (lista) => lista.map((b) => b.actualizado).sort().at(-1);

  return [
    ...PAGINAS.map((ruta) => ({ url: SITIO + ruta })),
    ...(blogs.length ? [{ url: `${SITIO}/blog`, lastModified: ultima(blogs) }] : []),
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