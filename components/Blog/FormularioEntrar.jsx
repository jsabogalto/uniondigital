"use client";

import { useActionState } from "react";
import DonateButton from "@/components/DonateButton/DonateButton";
import { entrar } from "@/app/panel-ud/acciones";

export default function FormularioEntrar() {
  const [estado, accion, enviando] = useActionState(entrar, {});
  return (
    <form action={accion} className="rounded-card bg-blanco p-6 sm:p-8">
      <h1 className="text-h2">Entrar al panel</h1>
      <label htmlFor="usuario" className="text-small mt-6 block font-semibold">Correo</label>
      <input id="usuario" name="usuario" type="email" autoComplete="username" required defaultValue={estado.usuario} className="mt-1.5 w-full text-body" />
      <label htmlFor="clave" className="text-small mt-4 block font-semibold">Contraseña</label>
      <input id="clave" name="clave" type="password" autoComplete="current-password" required className="mt-1.5 w-full text-body" />
      <p role="alert" className="text-small mt-3 min-h-5 font-semibold">{estado.error}</p>
      <DonateButton as="button" type="submit" size="sm" disabled={enviando} className="mt-3">
        {enviando ? "Entrando…" : "Entrar"}
      </DonateButton>
    </form>
  );
}
