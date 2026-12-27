// GET /blog/imagenes/<carpeta>/<archivo>.webp — Entrega las imágenes de los blogs.
import { crearAlmacen, rutaValida } from "@/lib/blog/almacen";

export async function GET(_, { params }) {
  const { carpeta, archivo } = await params;
  const datos = rutaValida(carpeta, archivo) ? await crearAlmacen().leer(carpeta, archivo) : null;
  if (!datos) return new Response("No encontrada", { status: 404 });
  return new Response(datos, {
    headers: {
      "Content-Type": "image/webp",
      "Content-Length": String(datos.length),
      "Cache-Control": "public, max-age=31536000, immutable", // cada imagen tiene un nombre único
      "X-Content-Type-Options": "nosniff",
    },
  });
}
