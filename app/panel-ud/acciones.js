"use server";

// Acciones del panel. Cada una comprueba la sesión: ocultar la página no la protege.
import { randomBytes } from "node:crypto";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { crearAlmacen } from "@/lib/blog/almacen";
import { MARCA, RUTA_PANEL, aSlug } from "@/lib/blog/config";
import { ETIQUETA } from "@/lib/blog/consultas";
import { obtenerDb } from "@/lib/blog/db";
import { existeTipo, plantillaDe } from "@/lib/blog/fabrica";
import { validarBlog } from "@/lib/blog/validar";
import { cerrarSesion, exigirSesion, iniciarSesion } from "@/lib/panel/sesion";

export async function entrar(_, formData) {
  const usuario = String(formData.get("usuario") ?? "").trim().toLowerCase().slice(0, 200);
  const clave = String(formData.get("clave") ?? "").slice(0, 200);
  if (!usuario || !clave) return { error: "Escribe tu correo y tu contraseña.", usuario };
  const error = await iniciarSesion(usuario, clave);
  if (error) return { error, usuario };
  redirect(RUTA_PANEL);
}

export async function salir() {
  await cerrarSesion();
  redirect(`${RUTA_PANEL}/entrar`);
}

/** Crea un borrador con la plantilla de su tipo y abre el editor */
export async function crearBlog(_, formData) {
  await exigirSesion();
  const titulo = String(formData.get("titulo") ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
  const tipo = existeTipo(formData.get("tipo")) ? formData.get("tipo") : "articulo";
  if (titulo.length < 5) return { error: "Escribe un título de al menos 5 letras." };

  const blogs = (await obtenerDb()).collection("blogs");
  const base = aSlug(titulo) || "blog";
  const sufijo = randomBytes(3).toString("hex");
  const ocupado = await blogs.findOne({ $or: [{ slug: base }, { slugsAnteriores: base }] }, { projection: { _id: 1 } });
  const ahora = new Date();
  const { insertedId } = await blogs.insertOne({
    tipo,
    titulo,
    slug: ocupado ? `${base}-${sufijo}` : base,
    slugsAnteriores: [],
    carpeta: `${base.slice(0, 50).replace(/-+$/, "")}-${sufijo}`, // carpeta de imágenes: no cambia nunca
    estado: "borrador",
    resumen: "",
    contenido: plantillaDe(tipo),
    metaTitulo: "",
    metaDescripcion: "",
    palabraClave: "",
    etiquetas: [],
    categoria: "",
    autor: MARCA,
    portada: null,
    creado: ahora,
    actualizado: ahora,
    publicado: null,
  });
  redirect(`${RUTA_PANEL}/editar?id=${insertedId}`);
}

/** estado: "borrador" | "publicado". Devuelve { ok, mensaje, errores, blog } */
export async function guardarBlog(id, entrada, estado) {
  await exigirSesion();
  if (!ObjectId.isValid(id)) return { ok: false, mensaje: "Este blog ya no existe." };
  const blogs = (await obtenerDb()).collection("blogs");
  const _id = new ObjectId(id);
  const actual = await blogs.findOne({ _id });
  if (!actual) return { ok: false, mensaje: "Este blog ya no existe." };

  const publicar = estado === "publicado";
  const { datos, errores } = validarBlog(entrada, { carpeta: actual.carpeta, publicar });
  if (!errores.slug) {
    const repetido = await blogs.findOne(
      { _id: { $ne: _id }, $or: [{ slug: datos.slug }, { slugsAnteriores: datos.slug }] },
      { projection: { _id: 1 } }
    );
    if (repetido) errores.slug = "Otro blog ya usa esta dirección.";
  }
  if (Object.keys(errores).length) return { ok: false, mensaje: "Revisa los campos marcados.", errores };

  // Si ya estuvo publicado y cambia de dirección, la anterior redirige a la nueva
  const anteriores = new Set(actual.slugsAnteriores);
  if (actual.publicado && actual.slug !== datos.slug) anteriores.add(actual.slug);
  anteriores.delete(datos.slug);

  const ahora = new Date();
  const cambios = {
    ...datos,
    slugsAnteriores: [...anteriores],
    estado: publicar ? "publicado" : "borrador",
    actualizado: ahora,
    publicado: publicar ? (actual.publicado ?? ahora) : actual.publicado,
  };
  try {
    await blogs.updateOne({ _id }, { $set: cambios });
  } catch (error) {
    if (error.code === 11000) return { ok: false, mensaje: "Revisa los campos marcados.", errores: { slug: "Otro blog ya usa esta dirección." } };
    console.error("[blog] guardar:", error);
    return { ok: false, mensaje: "No se pudo guardar. Inténtalo de nuevo." };
  }
  if (publicar || actual.estado === "publicado") updateTag(ETIQUETA);
  return {
    ok: true,
    mensaje: publicar ? "Publicado." : actual.estado === "publicado" ? "Guardado como borrador: ya no se ve en el sitio." : "Borrador guardado.",
    blog: { slug: datos.slug, contenido: datos.contenido, estado: cambios.estado },
  };
}

export async function borrarBlog(id) {
  await exigirSesion();
  if (!ObjectId.isValid(id)) return;
  const blog = await (await obtenerDb()).collection("blogs").findOneAndDelete({ _id: new ObjectId(id) });
  if (blog) {
    await crearAlmacen().borrarCarpeta(blog.carpeta).catch((error) => console.error("[blog] imágenes:", error));
    if (blog.estado === "publicado") updateTag(ETIQUETA);
  }
  redirect(RUTA_PANEL);
}
