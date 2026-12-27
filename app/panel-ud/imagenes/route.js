// POST /panel-ud/imagenes — Sube una imagen a la carpeta de un blog.
// La convierte a WebP, la reduce y le quita los datos ocultos (como la ubicación GPS).
import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { crearAlmacen, urlImagen } from "@/lib/blog/almacen";
import { aSlug } from "@/lib/blog/config";
import { buscarPorId } from "@/lib/blog/consultas";
import { leerSesion } from "@/lib/panel/sesion";

const PESO_MAXIMO = 15 * 1024 * 1024;
const FORMATOS = new Set(["jpeg", "png", "webp", "gif", "avif", "heif", "tiff"]);
const error = (mensaje, status) => Response.json({ error: mensaje }, { status });

export async function POST(request) {
  if (!(await leerSesion())) return error("Tu sesión terminó. Vuelve a entrar.", 401);
  // Solo desde el propio sitio
  const origen = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origen || new URL(origen).host !== host) return error("Solicitud no permitida.", 403);
  if (Number(request.headers.get("content-length")) > PESO_MAXIMO + 100_000) return error("La imagen pesa más de 15 MB.", 413);

  const form = await request.formData().catch(() => null);
  const archivo = form?.get("imagen");
  const blog = await buscarPorId(String(form?.get("id") ?? ""));
  if (!blog || !(archivo instanceof File)) return error("Falta la imagen.", 400);
  if (archivo.size > PESO_MAXIMO) return error("La imagen pesa más de 15 MB.", 413);

  let salida;
  try {
    const imagen = sharp(Buffer.from(await archivo.arrayBuffer()), { limitInputPixels: 80_000_000 });
    if (!FORMATOS.has((await imagen.metadata()).format)) throw new Error("formato");
    salida = await imagen
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    return error("No pudimos leer esa imagen. Usa JPG, PNG o WebP.", 415);
  }

  // El nombre del archivo también ayuda en Google Imágenes: se conserva el original
  const nombre = aSlug(archivo.name.replace(/\.[^.]+$/, "")).slice(0, 50).replace(/-+$/, "") || "imagen";
  const destino = `${nombre}-${randomBytes(3).toString("hex")}.webp`;
  try {
    await crearAlmacen().guardar(blog.carpeta, destino, salida.data);
  } catch (e) {
    console.error("[blog] guardar imagen:", e);
    return error("No se pudo guardar la imagen en el servidor.", 500);
  }
  return Response.json({ url: urlImagen(blog.carpeta, destino), ancho: salida.info.width, alto: salida.info.height });
}
