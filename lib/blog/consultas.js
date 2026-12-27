// lib/blog/consultas.js — Lecturas del blog.
// Las públicas quedan en caché con la etiqueta "blog": al publicar, el panel la renueva.
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { ObjectId } from "mongodb";
import { hayBase, obtenerDb } from "./db";
import { crearContenido } from "./fabrica";

export const ETIQUETA = "blog";

/* Documento de MongoDB → objeto simple */
const aObjeto = (d) =>
  d && {
    ...d,
    _id: String(d._id),
    creado: d.creado?.toISOString() ?? null,
    actualizado: d.actualizado?.toISOString() ?? null,
    publicado: d.publicado?.toISOString() ?? null,
  };

const RESUMEN = { contenido: 0, preguntas: 0, slugsAnteriores: 0 };

/** Publicados, del más nuevo al más viejo (sin el contenido completo, con sus minutos de lectura) */
export async function listarPublicados() {
  "use cache";
  cacheTag(ETIQUETA);
  cacheLife("days");
  if (!hayBase()) return [];
  const db = await obtenerDb();
  const lista = await db.collection("blogs").find({ estado: "publicado" }).project({ preguntas: 0, slugsAnteriores: 0 }).sort({ publicado: -1 }).toArray();
  return lista.map(({ contenido, ...d }) => ({ ...aObjeto(d), minutos: crearContenido(d.tipo, { contenido }).minutosLectura }));
}

/** Un publicado por su dirección. Si cambió de dirección: { redirigir: nueva } */
export async function buscarPublicado(slug) {
  "use cache";
  cacheTag(ETIQUETA);
  cacheLife("days");
  if (!hayBase()) return null;
  const blogs = (await obtenerDb()).collection("blogs");
  const blog = await blogs.findOne({ slug, estado: "publicado" });
  if (blog) return aObjeto(blog);
  const movido = await blogs.findOne({ slugsAnteriores: slug, estado: "publicado" }, { projection: { slug: 1 } });
  return movido ? { redirigir: movido.slug } : null;
}

/* ── Solo para el panel: sin caché ── */
export async function listarTodos() {
  const db = await obtenerDb();
  return (await db.collection("blogs").find().project(RESUMEN).sort({ actualizado: -1 }).toArray()).map(aObjeto);
}

export async function buscarPorId(id) {
  if (!ObjectId.isValid(id)) return null;
  return aObjeto(await (await obtenerDb()).collection("blogs").findOne({ _id: new ObjectId(id) }));
}