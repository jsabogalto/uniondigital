// lib/blog/seo.js — Revisión SEO que se ve mientras escribes. Son guías, no garantías.
import { LIMITES, aSlug, textoPlano } from "./config";

const norm = (t) => aSlug(t).replaceAll("-", " ");

export function revisarSeo({ titulo, slug, metaTitulo, metaDescripcion, resumen, palabraClave, contenido = "", portada }) {
  const texto = textoPlano(contenido);
  const palabras = texto ? texto.split(" ").length : 0;
  const clave = norm(palabraClave ?? "");
  const tiene = (t) => Boolean(clave) && norm(t ?? "").includes(clave);
  const tituloGoogle = metaTitulo || titulo || "";
  const descripcion = metaDescripcion || resumen || "";
  const primerParrafo = textoPlano(contenido.match(/<p>([\s\S]*?)<\/p>/)?.[1]);
  const imagenes = contenido.match(/<img\b[^>]*>/g) ?? [];
  const enlaces = [...contenido.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((m) => m[1]);
  const repeticiones = clave ? norm(texto).split(clave).length - 1 : 0;

  return [
    { ok: Boolean(clave), texto: "Definiste la frase que la gente buscaría" },
    { ok: tiene(titulo), texto: "La frase está en el título" },
    { ok: tiene(primerParrafo), texto: "La frase está en el primer párrafo" },
    { ok: clave !== "" && slug?.includes(clave.split(" ")[0]), texto: "La dirección de la página se relaciona con la frase" },
    { ok: tituloGoogle.length >= 25 && tituloGoogle.length <= LIMITES.metaTitulo, texto: `Título para Google de 25 a ${LIMITES.metaTitulo} letras` },
    { ok: descripcion.length >= 80 && descripcion.length <= LIMITES.metaDescripcion, texto: `Descripción de 80 a ${LIMITES.metaDescripcion} letras` },
    { ok: (contenido.match(/<h2/g) ?? []).length >= 2, texto: "Al menos dos subtítulos H2" },
    { ok: palabras >= 500, texto: `Contenido con profundidad: ${palabras} palabras (ideal 500 o más)` },
    { ok: Boolean(portada?.alt) && imagenes.every((i) => /alt="[^"]+"/.test(i)), texto: "Portada e imágenes con descripción" },
    { ok: enlaces.some((e) => e.startsWith("/")), texto: "Un enlace a otra página del sitio" },
    { ok: palabras === 0 || repeticiones / palabras < 0.025, texto: "Sin repetir demasiado la misma frase" },
  ];
}
