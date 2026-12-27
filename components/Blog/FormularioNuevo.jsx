"use client";

import { useActionState } from "react";
import DonateButton from "@/components/DonateButton/DonateButton";
import { crearBlog } from "@/app/panel-ud/acciones";

export default function FormularioNuevo({ tipos }) {
  const [estado, accion, creando] = useActionState(crearBlog, {});
  return (
    <form action={accion} className="mt-8 rounded-card bg-menta-200 p-5 sm:p-8">
      <h2 className="text-h3">Nueva publicación</h2>
      <label htmlFor="nuevo-titulo" className="text-small mt-4 block font-semibold">Título</label>
      <input id="nuevo-titulo" name="titulo" required minLength={5} maxLength={120} placeholder="¿Qué hacer con un computador que ya no usas?" className="mt-1.5 w-full text-body" />
      <fieldset className="mt-5">
        <legend className="text-small font-semibold">Tipo: define la plantilla con la que empiezas</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tipos.map((t, i) => (
            <label key={t.id} className="flex items-start gap-3 rounded-input bg-blanco p-4 has-checked:outline-2 has-checked:outline-tinta">
              <input type="radio" name="tipo" value={t.id} defaultChecked={i === 0} className="mt-1 size-4 shrink-0 accent-tinta" />
              <span>
                <span className="block font-semibold">{t.nombre}</span>
                <span className="text-small">{t.descripcion}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p role="alert" className="text-small mt-3 font-semibold empty:hidden">{estado.error}</p>
      <DonateButton as="button" type="submit" size="sm" disabled={creando} className="mt-6">
        {creando ? "Creando…" : "Crear y escribir"}
      </DonateButton>
    </form>
  );
}
