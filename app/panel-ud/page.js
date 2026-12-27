import { Suspense } from "react";
import Link from "next/link";
import FormularioNuevo from "@/components/Blog/FormularioNuevo";
import { RUTA_PANEL, categoriaPorId } from "@/lib/blog/config";
import { listarTodos } from "@/lib/blog/consultas";
import { crearContenido, listaTipos } from "@/lib/blog/fabrica";
import { exigirSesion } from "@/lib/panel/sesion";
import { salir } from "./acciones";

const fecha = (iso) => new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeZone: "America/Bogota" }).format(new Date(iso));

export default function PanelPage() {
  return (
    <Suspense fallback={<p role="status">Cargando…</p>}>
      <Panel />
    </Suspense>
  );
}

async function Panel() {
  const { usuario } = await exigirSesion();
  const blogs = await listarTodos();

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-h2">Panel del blog</h1>
          <p className="text-small mt-1 text-tinta-suave">{usuario}</p>
        </div>
        <form action={salir}>
          <button type="submit" className="link-accent">Cerrar sesión</button>
        </form>
      </header>

      <FormularioNuevo tipos={listaTipos()} />

      <h2 className="text-h3 mt-12">Publicaciones ({blogs.length})</h2>
      {blogs.length === 0 && <p className="mt-3">Aún no hay publicaciones. Crea la primera arriba.</p>}
      <ul className="mt-4 divide-y divide-concreto border-y border-concreto">
        {blogs.map((b) => (
          <li key={b._id}>
            <Link href={`${RUTA_PANEL}/editar?id=${b._id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-4 hover:bg-perla">
              <span className={`text-caption rounded-pill px-3 py-1 font-semibold ${b.estado === "publicado" ? "bg-menta-200" : "bg-concreto"}`}>
                {b.estado === "publicado" ? "Publicado" : "Borrador"}
              </span>
              <span className="min-w-0 flex-1 basis-60 font-semibold">{b.titulo}</span>
              <span className="text-small text-tinta-suave">
                {crearContenido(b.tipo).tipoInfo.nombre}
                {b.categoria && ` · ${categoriaPorId(b.categoria)?.nombre}`} · {fecha(b.actualizado)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
