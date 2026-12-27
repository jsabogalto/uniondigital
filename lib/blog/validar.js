// lib/blog/validar.js — Convierte lo que llega del panel en un blog válido.
import "server-only";
import { CATEGORIAS, LIMITES, MARCA, aSlug, textoPlano } from "./config";
import { existeTipo } from "./fabrica";
import { limpiarHtml } from "./html";

const RESERVADOS = new Set(["categoria", "imagenes", "sitemap"]);
const texto = (v, max) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** Devuelve { datos, errores }. Para publicar se exige más que para un borrador */
export function validarBlog(entrada, { carpeta, publicar }) {
  const datos = {
    tipo: existeTipo(entrada?.tipo) ? entrada.tipo : "articulo",
    titulo: texto(entrada?.titulo, LIMITES.titulo),
    slug: aSlug(texto(entrada?.slug, 120) || texto(entrada?.titulo, 120)),
    resumen: texto(entrada?.resumen, LIMITES.resumen),
    contenido: limpiarHtml(typeof entrada?.contenido === "string" ? entrada.contenido.slice(0, 400_000) : "", carpeta),
    preguntas: validarPreguntas(entrada?.preguntas),
    metaTitulo: texto(entrada?.metaTitulo, 90),
    metaDescripcion: texto(entrada?.metaDescripcion, 200),
    palabraClave: texto(entrada?.palabraClave, 80),
    etiquetas: [...new Set((Array.isArray(entrada?.etiquetas) ? entrada.etiquetas : []).map((e) => texto(e, 40)).filter(Boolean))].slice(0, 8),
    categoria: CATEGORIAS.some((c) => c.id === entrada?.categoria) ? entrada.categoria : "",
    autor: texto(entrada?.autor, 80) || MARCA,
    portada: validarPortada(entrada?.portada, carpeta),
  };

  const errores = {};
  if (datos.titulo.length < 5) errores.titulo = "Escribe un título de al menos 5 letras.";
  if (!datos.slug || RESERVADOS.has(datos.slug)) errores.slug = "Escribe otra dirección para la página.";
  if (publicar) {
    if (datos.resumen.length < 40) errores.resumen = "Escribe un resumen de al menos 40 letras.";
    if (!datos.categoria) errores.categoria = "Elige una categoría.";
    if (!datos.portada) errores.portada = "Sube una imagen de portada.";
    else if (!datos.portada.alt) errores.portada = "Describe la imagen de portada.";
    if (textoPlano(datos.contenido).length < 300) errores.contenido = "El contenido es muy corto para publicarlo.";
    else if (/<img\b(?![^>]*alt="[^"]+")[^>]*>/.test(datos.contenido))
      errores.contenido = "Hay una imagen sin descripción. Haz clic en ella y escríbela.";
    if (datos.preguntas.some((p) => !p.pregunta || !p.respuesta)) errores.preguntas = "Cada pregunta necesita su respuesta.";
  }
  return { datos, errores };
}

/* Texto simple, sin HTML. Quita las filas vacías */
function validarPreguntas(lista) {
  return (Array.isArray(lista) ? lista : [])
    .slice(0, LIMITES.preguntas)
    .map((p) => ({
      pregunta: texto(p?.pregunta, LIMITES.pregunta),
      respuesta: typeof p?.respuesta === "string" ? p.respuesta.replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, LIMITES.respuesta) : "",
    }))
    .filter((p) => p.pregunta || p.respuesta);
}

function validarPortada(p, carpeta) {
  if (!p || typeof p.url !== "string" || !p.url.startsWith(`/blog/imagenes/${carpeta}/`)) return null;
  const [ancho, alto] = [Number(p.ancho), Number(p.alto)];
  if (!(ancho > 0 && alto > 0)) return null;
  return { url: p.url, alt: texto(p.alt, 160), ancho, alto };
}
