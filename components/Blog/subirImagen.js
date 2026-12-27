import { RUTA_PANEL } from "@/lib/blog/config";

/** Sube una imagen a la carpeta del blog. Devuelve { url, ancho, alto } o lanza un error con mensaje */
export async function subirImagen(id, archivo) {
  const form = new FormData();
  form.set("id", id);
  form.set("imagen", archivo);
  let res;
  try {
    res = await fetch(`${RUTA_PANEL}/imagenes`, { method: "POST", body: form });
  } catch {
    throw new Error("No hay conexión. Inténtalo de nuevo.");
  }
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(datos.error ?? "No se pudo subir la imagen.");
  return datos;
}
