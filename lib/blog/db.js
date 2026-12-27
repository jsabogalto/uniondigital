// lib/blog/db.js — Conexión a MongoDB (una sola, reutilizada entre solicitudes).
import "server-only";
import { MongoClient } from "mongodb";

export const hayBase = () => Boolean(process.env.MONGODB_URI);

async function conectar() {
  const cliente = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 10, serverSelectionTimeoutMS: 8000 });
  await cliente.connect();
  const db = cliente.db(process.env.MONGODB_DB || "uniondigital");
  await Promise.all([
    db.collection("blogs").createIndex({ slug: 1 }, { unique: true }),
    db.collection("blogs").createIndex({ carpeta: 1 }, { unique: true }),
    db.collection("blogs").createIndex({ estado: 1, publicado: -1 }),
    db.collection("usuarios").createIndex({ usuario: 1 }, { unique: true }),
  ]);
  // Limpieza automática de los intentos de ingreso (si el servidor no lo admite, no es grave)
  await db.collection("intentos").createIndex({ vence: 1 }, { expireAfterSeconds: 0 }).catch(() => {});
  return db;
}

export function obtenerDb() {
  if (!hayBase()) throw new Error("Falta MONGODB_URI en .env.local");
  // globalThis: en desarrollo, Next recarga los módulos y abriría una conexión cada vez
  globalThis.__blogDb ??= conectar().catch((error) => {
    globalThis.__blogDb = undefined; // permite reintentar en la siguiente solicitud
    throw error;
  });
  return globalThis.__blogDb;
}
