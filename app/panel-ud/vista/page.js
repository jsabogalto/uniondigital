// Vista previa: el mismo artículo que verá el público, aunque sea un borrador guardado.
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Publicacion from "@/components/Blog/Publicacion";
import { RUTA_PANEL } from "@/lib/blog/config";
import { buscarPorId } from "@/lib/blog/consultas";
import { crearContenido } from "@/lib/blog/fabrica";
import { exigirSesion } from "@/lib/panel/sesion";

export default function VistaPage({ searchParams }) {
  return (
    <Suspense fallback={<p role="status">Cargando…</p>}>
      <Vista searchParams={searchParams} />
    </Suspense>
  );
}

async function Vista({ searchParams }) {
  await exigirSesion();
  const blog = await buscarPorId(String((await searchParams).id ?? ""));
  if (!blog) notFound();
  return (
    <>
      <p className="mb-8 rounded-input bg-sol-100 px-4 py-3">
        Vista previa. <Link href={`${RUTA_PANEL}/editar?id=${blog._id}`} className="link-accent font-semibold">Volver a editar</Link>
      </p>
      <Publicacion contenido={crearContenido(blog.tipo, blog)} />
    </>
  );
}
