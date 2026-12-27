// Crea el usuario del panel o le cambia la contraseña (y cierra sus sesiones abiertas):
//   node --env-file=.env.local scripts/crear-admin.mjs
import { createInterface } from "node:readline/promises";
import { MongoClient } from "mongodb";
import { cifrarClave } from "../lib/panel/claves.mjs";

if (!process.env.MONGODB_URI) {
  console.error("Falta MONGODB_URI. Ejecuta: node --env-file=.env.local scripts/crear-admin.mjs");
  process.exit(1);
}
const rl = createInterface({ input: process.stdin, output: process.stdout });
const usuario = (await rl.question("Correo: ")).trim().toLowerCase();
const clave = await rl.question("Contraseña (mínimo 12 letras; se verá mientras la escribes): ");
rl.close();
if (!/^\S+@\S+\.\S+$/.test(usuario) || clave.length < 12) {
  console.error("Correo inválido o contraseña de menos de 12 letras. No se guardó nada.");
  process.exit(1);
}
const cliente = await new MongoClient(process.env.MONGODB_URI).connect();
const usuarios = cliente.db(process.env.MONGODB_DB || "uniondigital").collection("usuarios");
await usuarios.updateOne({ usuario }, { $set: { clave: await cifrarClave(clave) }, $inc: { version: 1 } }, { upsert: true });
await cliente.close();
console.log(`Listo. Ya puedes entrar al panel con ${usuario}`);
