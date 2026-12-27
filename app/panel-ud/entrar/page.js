import { Suspense } from "react";
import { redirect } from "next/navigation";
import FormularioEntrar from "@/components/Blog/FormularioEntrar";
import { RUTA_PANEL } from "@/lib/blog/config";
import { leerSesion } from "@/lib/panel/sesion";

async function SiYaEntro() {
  if (await leerSesion()) redirect(RUTA_PANEL);
  return null;
}

export default function EntrarPage() {
  return (
    <div className="mx-auto max-w-md">
      <Suspense>
        <SiYaEntro />
      </Suspense>
      <FormularioEntrar />
    </div>
  );
}
