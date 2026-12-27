// lib/donacion.js — Opciones, validaciones y envío del formulario de donación.
// Todo corre en el navegador. Los datos van directo a tu Google Apps Script
// (ver Codigo.gs), que los guarda en Drive/Sheets y avisa por Gmail.

const URL_SCRIPT = process.env.NEXT_PUBLIC_DONACIONES_URL;

/* ── Opciones ──────────────────────────────────────────────────────────────── */
export const EQUIPOS = [
  "Portátiles",
  "Tablets",
  "Computadores de escritorio",
  "Todo en uno",
  "Monitores",
  "Celulares",
  "Servidores",
]; // además hay una opción "Otro", con descripción y sin cantidad
export const MAX_CANTIDAD = 999;
export const CARGADORES = ["Tienen cargadores", "No tienen cargadores", "Algunos"];
export const ORIGENES = ["Google", "Facebook", "Instagram"];

/* Etapas del envío, en orden. Si algo falla, se muestra en cuál se quedó.
   Las dos últimas las reporta Codigo.gs con el mismo id. */
export const ETAPAS = [
  { id: "preparar", label: "Preparar las fotos" },
  { id: "enviar", label: "Enviar la solicitud" },
  { id: "foto", label: "Guardar las fotos" },
  { id: "registro", label: "Registrar la donación" },
];

export class ErrorDonacion extends Error {
  constructor(etapa, mensaje) {
    super(mensaje);
    this.etapa = etapa;
  }
}

/* ── Validaciones ──────────────────────────────────────────────────────────── */
export const soloDigitos = (s) => s.replace(/\D/g, "");

/** Celular (3XX) o fijo (60X), con o sin +57. Devuelve 10 dígitos o "" */
export function normalizarTelefono(valor) {
  const n = soloDigitos(valor).replace(/^57(?=\d{10}$)/, "");
  return /^(3\d{9}|60\d{8})$/.test(n) ? n : "";
}

export const normalizarCorreo = (valor) => valor.trim().toLowerCase();
export const correoValido = (valor) =>
  /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(normalizarCorreo(valor)) && valor.trim().length <= 120;

/** Revisa el dígito de verificación del NIT (el número después del guion) */
export function nitValido(valor) {
  const n = soloDigitos(valor);
  if (n.length < 9 || n.length > 11) return false;
  const pesos = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43];
  const suma = [...n.slice(0, -1)].reverse().reduce((t, d, i) => t + Number(d) * pesos[i], 0);
  const resto = suma % 11;
  return Number(n.at(-1)) === (resto > 1 ? 11 - resto : resto);
}

export const formatoNit = (valor) => soloDigitos(valor).replace(/(\d)$/, "-$1");

/** Lo que se envía: ["10 × Portátiles", "2 × Monitores", "Otro: una impresora"] */
export function listaEquipos(d) {
  const lista = EQUIPOS.filter((e) => d.cantidades[e] > 0).map((e) => `${d.cantidades[e]} × ${e}`);
  if (d.otro) lista.push(`Otro: ${d.otroTexto.trim()}`);
  return lista;
}

/** Errores de un paso: { campo: mensaje }. Vacío = puede avanzar */
export function validarPaso(paso, d) {
  const e = {};
  if (paso === "contacto") {
    if (d.nombre.trim().length < 2) e.nombre = "Escribe tu nombre.";
    if (d.apellido.trim().length < 2) e.apellido = "Escribe tu apellido.";
    if (!normalizarTelefono(d.telefono)) e.telefono = "Escribe un teléfono de 10 dígitos.";
    else if (normalizarTelefono(d.telefono) !== normalizarTelefono(d.telefono2))
      e.telefono2 = "Los dos teléfonos no coinciden.";
    if (!correoValido(d.correo)) e.correo = "Escribe un correo válido, como nombre@gmail.com.";
    else if (normalizarCorreo(d.correo) !== normalizarCorreo(d.correo2)) e.correo2 = "Los dos correos no coinciden.";
  }
  if (paso === "empresa") {
    if (d.empresa.trim().length < 3) e.empresa = "Escribe el nombre legal de la empresa.";
    if (!nitValido(d.nit)) e.nit = "Revisa el NIT e incluye el dígito de verificación.";
  }
  if (paso === "direccion" && d.direccion.trim().length < 8) e.direccion = "Escribe la dirección completa.";
  if (paso === "equipos") {
    if (!listaEquipos(d).length) e.equipos = "Agrega al menos un equipo.";
    if (d.otro && d.otroTexto.trim().length < 3) e.otroTexto = "Cuéntanos qué más vas a donar.";
    if (!d.cargadores) e.cargadores = "Cuéntanos si los equipos tienen cargador.";
  }
  if (paso === "foto" && !d.fotos.length) e.fotos = "Sube al menos una foto de los equipos.";
  if (paso === "origen") {
    if (!d.origen) e.origen = "Elige una opción.";
    if (!d.autorizo) e.autorizo = "Necesitamos tu autorización para contactarte.";
  }
  return e;
}

/* ── Fotos ─────────────────────────────────────────────────────────────────────
   Las fotos de celular pesan mucho: se reducen aquí a 2000 px en JPG antes de
   enviarlas. Si el navegador no sabe abrir el formato (p. ej. HEIC en Android),
   se envía el archivo original. */
const LADO_MAXIMO = 2000;
export const MAX_FOTOS = 5;
export const PESO_MAXIMO = 30 * 1024 * 1024; // entre todas las fotos: Apps Script recibe hasta ~50 MB
const TIPOS = { heic: "image/heic", heif: "image/heif", dng: "image/x-adobe-dng", tif: "image/tiff", tiff: "image/tiff", avif: "image/avif" };

export async function prepararFoto(archivo) {
  const extension = archivo.name.split(".").pop().toLowerCase();
  const tipo = archivo.type || TIPOS[extension] || "";
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const escala = Math.min(1, LADO_MAXIMO / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * escala));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * escala));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff"; // las transparencias quedan blancas, no negras
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((listo) => canvas.toBlob(listo, "image/jpeg", 0.82));
    if (blob) return { blob, tipo: "image/jpeg", nombre: archivo.name, vista: true };
  } catch {
    // El navegador no pudo abrirla: sigue con el original
  } finally {
    URL.revokeObjectURL(url);
  }
  if (!tipo.startsWith("image/") || tipo === "image/svg+xml") throw new Error("Ese archivo no es una imagen. Elige una foto.");
  if (archivo.size > PESO_MAXIMO) throw new Error("No pudimos reducir esa foto. Prueba con otra o con un pantallazo de ella.");
  return { blob: archivo, tipo, nombre: archivo.name, vista: false };
}

function aBase64(blob) {
  return new Promise((listo, error) => {
    const lector = new FileReader();
    lector.onload = () => listo(lector.result.split(",")[1]);
    lector.onerror = () => error(lector.error);
    lector.readAsDataURL(blob);
  });
}

/* ── Envío ─────────────────────────────────────────────────────────────────── */

/** Número de solicitud. Se conserva al reintentar: así el script no la duplica */
export const nuevaSolicitud = () =>
  `UD-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.toUpperCase();

export function enlaceMapa({ direccion, punto }) {
  // El pin solo vale si es de esta dirección (pudo cambiarla justo antes de avanzar)
  const q = punto?.direccion === direccion.trim() ? `${punto.lat},${punto.lng}` : `${direccion}, Colombia`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

/** Envía la donación. Si falla, lanza ErrorDonacion con la etapa donde se quedó */
export async function enviarDonacion(d, solicitud) {
  const fotos = [];
  try {
    for (const f of d.fotos) fotos.push({ nombre: f.nombre, tipo: f.tipo, contenido: await aBase64(f.blob) });
  } catch {
    throw new ErrorDonacion("preparar", "No pudimos leer una de las fotos. Vuelve a elegirlas e inténtalo de nuevo.");
  }

  if (!URL_SCRIPT) {
    console.error("[donación] Falta NEXT_PUBLIC_DONACIONES_URL en .env.local");
    throw new ErrorDonacion("enviar", "El formulario no está disponible en este momento. Inténtalo más tarde.");
  }

  const esEmpresa = d.tipo === "empresa";
  let respuesta;
  try {
    const res = await fetch(URL_SCRIPT, {
      method: "POST",
      // text/plain a propósito: con application/json el navegador haría una
      // consulta previa (CORS) que Apps Script no responde
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        solicitud,
        tipo: d.tipo,
        nombre: d.nombre.trim(),
        apellido: d.apellido.trim(),
        telefono: normalizarTelefono(d.telefono),
        correo: normalizarCorreo(d.correo),
        empresa: esEmpresa ? d.empresa.trim() : "",
        nit: esEmpresa ? formatoNit(d.nit) : "",
        direccion: d.direccion.trim(),
        mapa: enlaceMapa(d),
        equipos: listaEquipos(d),
        cargadores: d.cargadores,
        indicaciones: d.indicaciones.trim(),
        origen: d.origen,
        autorizo: d.autorizo,
        sitioWeb: d.sitioWeb, // trampa para bots
        fotos,
      }),
      signal: AbortSignal.timeout(120_000), // margen para datos móviles lentos
    });
    respuesta = await res.json();
  } catch (error) {
    console.error("[donación]", error);
    const mensaje =
      navigator.onLine === false
        ? "Parece que no tienes conexión a internet."
        : error.name === "TimeoutError"
          ? "La conexión está muy lenta y el envío no terminó."
          : "No pudimos comunicarnos con el servidor.";
    throw new ErrorDonacion("enviar", mensaje);
  }

  if (!respuesta?.ok) {
    throw new ErrorDonacion(respuesta?.etapa ?? "enviar", respuesta?.mensaje ?? "No pudimos procesar la solicitud.");
  }
}