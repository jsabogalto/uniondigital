"use server";

import { CIUDADES, EQUIPOS } from "@/lib/donacionOpciones";

/* app/actions/donacion.js — Recibe el formulario, lo valida y lo reenvía a la
   dirección de DONACIONES_WEBHOOK_URL (.env.local). Si no está configurada o falla,
   el visitante ve un error: nunca se le confirma una solicitud que no llegó. */

const FALLO = "No pudimos enviar la solicitud. Inténtalo de nuevo en unos minutos.";

export async function enviarDonacion(formData) {
  const texto = (campo, max) => String(formData.get(campo) ?? "").trim().slice(0, max);

  if (texto("sitio_web", 200)) return { ok: true }; // bot: no se guarda nada

  const datos = {
    nombre: texto("nombre", 80),
    celular: texto("celular", 20).replace(/\D/g, "").replace(/^57(?=\d{10}$)/, ""),
    ciudad: texto("ciudad", 60),
    direccion: texto("direccion", 160),
    equipos: formData.getAll("equipos").filter((e) => EQUIPOS.includes(e)),
  };

  const errores = {};
  if (datos.nombre.length < 3) errores.nombre = "Escribe tu nombre completo.";
  if (!/^3\d{9}$/.test(datos.celular)) errores.celular = "Escribe un celular de 10 dígitos que empiece por 3.";
  if (!CIUDADES.includes(datos.ciudad)) errores.ciudad = "Elige una ciudad.";
  if (datos.direccion.length < 6) errores.direccion = "Escribe la dirección completa.";
  if (!datos.equipos.length) errores.equipos = "Elige al menos un equipo.";
  if (formData.get("autorizo") !== "si") errores.autorizo = "Necesitamos tu autorización para contactarte.";
  if (Object.keys(errores).length) return { ok: false, errores };

  const url = process.env.DONACIONES_WEBHOOK_URL;
  if (!url) {
    console.error("[donación] Falta DONACIONES_WEBHOOK_URL en .env.local");
    return { ok: false, mensaje: FALLO };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...datos, equipos: datos.equipos.join(", "), autorizo: "Sí", fecha: new Date().toISOString() }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return { ok: true };
  } catch (error) {
    console.error("[donación] No se pudo enviar:", error.message);
    return { ok: false, mensaje: FALLO };
  }
}