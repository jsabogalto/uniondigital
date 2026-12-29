"use server";

import { FUNDACION, MOTIVOS } from "@/lib/sitio";

/* app/actions/mensaje.js — Recibe el formulario de contacto de /donar-computadores, lo valida y lo reenvía a la
   dirección de MENSAJES_WEBHOOK_URL (.env.local). Si no está configurada o falla, el visitante ve un
   error con el correo de la fundación: nunca se le confirma un mensaje que no llegó. */

const FALLO = `No pudimos enviar tu mensaje. Inténtalo de nuevo en unos minutos o escríbenos a ${FUNDACION.correo}.`;

export async function enviarMensaje(_anterior, formData) {
  const texto = (campo, max) => String(formData.get(campo) ?? "").trim().slice(0, max);

  if (texto("sitio_web", 200)) return { ok: true }; // bot: no se guarda nada

  const datos = {
    nombre: texto("nombre", 80),
    correo: texto("correo", 120),
    motivo: texto("motivo", 60),
    mensaje: texto("mensaje", 1500),
  };
  const valores = { ...datos, autorizo: texto("autorizo", 2) };

  const errores = {};
  if (datos.nombre.length < 3) errores.nombre = "Escribe tu nombre.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) errores.correo = "Revisa el correo: falta algo, como la @ o el punto.";
  if (!MOTIVOS.includes(datos.motivo)) errores.motivo = "Elige un motivo.";
  if (datos.mensaje.length < 10) errores.mensaje = "Cuéntanos un poco más.";
  if (valores.autorizo !== "si") errores.autorizo = "Necesitamos tu autorización para responderte.";
  if (Object.keys(errores).length) return { errores, valores };

  const url = process.env.MENSAJES_WEBHOOK_URL;
  if (!url) {
    console.error("[mensaje] Falta MENSAJES_WEBHOOK_URL en .env.local");
    return { fallo: FALLO, valores };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...datos, autorizo: "Sí", fecha: new Date().toISOString() }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return { ok: true };
  } catch (error) {
    console.error("[mensaje] No se pudo enviar:", error.message);
    return { fallo: FALLO, valores };
  }
}
