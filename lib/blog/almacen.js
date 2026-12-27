// lib/blog/almacen.js — Dónde se guardan las imágenes. También es una fábrica:
//
//   ALMACEN_IMAGENES=carpeta   (por defecto) uploads/blog/<carpeta-del-blog>/imagen.webp
//   ALMACEN_IMAGENES=mongodb   dentro de la base de datos (GridFS). Úsalo en Vercel u
//                              otros servicios donde el disco se borra en cada despliegue.
import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { GridFSBucket } from "mongodb";
import { obtenerDb } from "./db";

const CARPETA_OK = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ARCHIVO_OK = /^[a-z0-9]+(-[a-z0-9]+)*\.webp$/;

export const rutaValida = (carpeta, archivo = "a.webp") => CARPETA_OK.test(carpeta) && ARCHIVO_OK.test(archivo);
export const urlImagen = (carpeta, archivo) => `/blog/imagenes/${carpeta}/${archivo}`;

class AlmacenCarpeta {
  // Fuera de /public a propósito: Next no sirve lo que se agrega allí después de compilar
  raiz = path.join(/* turbopackIgnore: true */ process.cwd(), process.env.CARPETA_IMAGENES || "uploads/blog");

  async guardar(carpeta, archivo, datos) {
    const destino = path.join(this.raiz, carpeta);
    await mkdir(destino, { recursive: true });
    await writeFile(path.join(destino, archivo), datos);
  }
  async leer(carpeta, archivo) {
    return readFile(path.join(this.raiz, carpeta, archivo)).catch(() => null);
  }
  async borrarCarpeta(carpeta) {
    await rm(path.join(this.raiz, carpeta), { recursive: true, force: true });
  }
}

class AlmacenMongo {
  async cubo() {
    return new GridFSBucket(await obtenerDb(), { bucketName: "imagenes" });
  }
  async guardar(carpeta, archivo, datos) {
    const cubo = await this.cubo();
    await new Promise((listo, error) => {
      cubo.openUploadStream(`${carpeta}/${archivo}`).on("finish", listo).on("error", error).end(datos);
    });
  }
  async leer(carpeta, archivo) {
    const cubo = await this.cubo();
    try {
      const partes = [];
      for await (const parte of cubo.openDownloadStreamByName(`${carpeta}/${archivo}`)) partes.push(parte);
      return Buffer.concat(partes);
    } catch {
      return null;
    }
  }
  async borrarCarpeta(carpeta) {
    const cubo = await this.cubo();
    for await (const f of cubo.find({ filename: { $regex: `^${carpeta}/` } })) await cubo.delete(f._id);
  }
}

const ALMACENES = { carpeta: AlmacenCarpeta, mongodb: AlmacenMongo };

export function crearAlmacen(tipo = process.env.ALMACEN_IMAGENES || "carpeta") {
  const Almacen = ALMACENES[tipo];
  if (!Almacen) throw new Error(`ALMACEN_IMAGENES="${tipo}" no existe. Usa: ${Object.keys(ALMACENES).join(" o ")}`);
  return new Almacen();
}
