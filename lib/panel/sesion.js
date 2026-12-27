// lib/panel/sesion.js — Inicio de sesión con JWT en una cookie que JavaScript no puede leer.
import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { RUTA_PANEL } from "@/lib/blog/config";
import { obtenerDb } from "@/lib/blog/db";
import { claveCorrecta } from "./claves.mjs";

const COOKIE = "ud_sesion";
const HORAS = 8;
const VENTANA = 15 * 60 * 1000; // 15 minutos
const MAX_POR_IP = 8;
const MAX_POR_USUARIO = 20;

function secreto() {
  const s = process.env.SESION_SECRETO ?? "";
  if (s.length < 32) throw new Error("SESION_SECRETO debe tener al menos 32 caracteres (.env.local)");
  return new TextEncoder().encode(s);
}

/* ── Límite de intentos ── */
async function contarIntento(db, clave) {
  const intentos = db.collection("intentos");
  const ahora = new Date();
  await intentos.deleteMany({ clave, vence: { $lt: ahora } });
  await intentos.insertOne({ clave, vence: new Date(ahora.getTime() + VENTANA) });
  return intentos.countDocuments({ clave });
}

/** Devuelve "" si entró, o el mensaje de error */
export async function iniciarSesion(usuario, clave) {
  const db = await obtenerDb();
  const cabeceras = await headers();
  const ip = cabeceras.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const porIp = await contarIntento(db, `ip:${ip}`);
  const porUsuario = await contarIntento(db, `usuario:${usuario}`);
  if (porIp > MAX_POR_IP || porUsuario > MAX_POR_USUARIO) return "Demasiados intentos. Espera 15 minutos.";

  const cuenta = await db.collection("usuarios").findOne({ usuario });
  if (!(await claveCorrecta(clave, cuenta?.clave))) return "El correo o la contraseña no son correctos.";
  await db.collection("intentos").deleteMany({ clave: { $in: [`ip:${ip}`, `usuario:${usuario}`] } });

  const token = await new SignJWT({ version: cuenta.version })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(usuario)
    .setIssuedAt()
    .setExpirationTime(`${HORAS}h`)
    .sign(secreto());

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: RUTA_PANEL,
    maxAge: HORAS * 3600,
  });
  return "";
}

export async function cerrarSesion() {
  (await cookies()).set(COOKIE, "", { path: RUTA_PANEL, maxAge: 0 });
}

/** { usuario } o null. Comprueba la firma, el vencimiento y que la cuenta siga vigente */
export const leerSesion = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secreto(), { algorithms: ["HS256"] });
    const cuenta = await (await obtenerDb()).collection("usuarios").findOne({ usuario: payload.sub });
    // Al cambiar la contraseña sube la versión y se cierran las sesiones abiertas
    return cuenta && cuenta.version === payload.version ? { usuario: cuenta.usuario } : null;
  } catch {
    return null;
  }
});

/** Úsala al comienzo de cada página y acción del panel */
export async function exigirSesion() {
  const sesion = await leerSesion();
  if (!sesion) redirect(`${RUTA_PANEL}/entrar`);
  return sesion;
}
