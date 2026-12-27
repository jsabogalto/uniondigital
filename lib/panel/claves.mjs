// lib/panel/claves.mjs — Cifrado de contraseñas (scrypt, incluido en Node).
// La contraseña nunca se guarda: solo un resultado del que no se puede volver atrás.
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derivar = promisify(scrypt);
const OPCIONES = { N: 2 ** 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };

export async function cifrarClave(clave) {
  const sal = randomBytes(16);
  const hash = await derivar(clave.normalize("NFKC"), sal, 64, OPCIONES);
  return { sal: sal.toString("hex"), hash: hash.toString("hex") };
}

/* Si el usuario no existe se compara igual contra un valor falso: así el tiempo
   de respuesta no revela qué usuarios existen */
const FALSA = { sal: "00".repeat(16), hash: "00".repeat(64) };

export async function claveCorrecta(clave, guardada) {
  const { sal, hash } = guardada ?? FALSA;
  const prueba = await derivar(String(clave).normalize("NFKC"), Buffer.from(sal, "hex"), 64, OPCIONES);
  return timingSafeEqual(prueba, Buffer.from(hash, "hex")) && Boolean(guardada);
}
