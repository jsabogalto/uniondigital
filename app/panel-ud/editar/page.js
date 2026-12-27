import { Suspense } from "react";
import { notFound } from "next/navigation";
import FormularioBlog from "@/components/Blog/FormularioBlog";
import { CATEGORIAS } from "@/lib/blog/config";
import { buscarPorId } from "@/lib/blog/consultas";
import { listaTipos } from "@/lib/blog/fabrica";
import { exigirSesion } from "@/lib/panel/sesion";

export default function EditarPage({ searchParams }) {
  return (
    <Suspense fallback={<p role="status">Cargando…</p>}>
      <Editar searchParams={searchParams} />
    </Suspense>
  );
}

async function Editar({ searchParams }) {
  await exigirSesion();
  const blog = await buscarPorId(String((await searchParams).id ?? ""));
  if (!blog) notFound();
  return <FormularioBlog key={blog._id} blog={blog} tipos={listaTipos()} categorias={CATEGORIAS} />;
}
