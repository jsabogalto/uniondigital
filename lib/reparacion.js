// lib/reparacion.js — Opciones, validaciones y envío de la solicitud de reparación.
// Usa el mismo Google Apps Script de las donaciones (Codigo.gs): la guarda en la
// hoja "Reparaciones" y avisa por Gmail.

import { ErrorDonacion as ErrorEnvio, enlaceMapa, normalizarTelefono } from "@/lib/donacion";

const URL_SCRIPT = process.env.NEXT_PUBLIC_DONACIONES_URL;

/* ── Opciones ──────────────────────────────────────────────────────────────── */
/* Cada paso tiene su título, su texto y un beneficio [título, explicación].
   Puedes cambiar las frases aquí; el orden de los pasos es el de esta lista */
const CONFIRMAR = {
  id: "confirmar",
  titulo: "Revisa y envía tu solicitud",
  texto: "Te llamaremos o te escribiremos por WhatsApp para acordar la visita y el valor del servicio.",
  beneficio: ["También ayudas a un estudiante", "Cada servicio nos ayuda a entregar computadores a niños y colegios."],
};

export const SERVICIOS = {
  actualizacion: {
    titulo: "Actualizar memoria o disco",
    descripcion: "Más RAM o un disco sólido para que vuelva a ser rápido.",
    pasos: [
      {
        id: "contacto",
        titulo: "Tu computador puede volver a ser rápido",
        texto: "Déjanos tus datos para confirmar contigo qué mejora le sirve.",
        beneficio: ["Más velocidad sin comprar otro", "Cambiar la memoria o el disco suele costar menos que un equipo nuevo."],
      },
      {
        id: "direccion",
        titulo: "Lo actualizamos donde estés",
        texto: "Dinos la dirección de tu casa u oficina en Bogotá.",
        beneficio: ["Te ahorras el viaje", "No tienes que desconectar todo ni llevarlo a un taller."],
      },
      {
        id: "equipo",
        titulo: "Muéstranos tu computador",
        texto: "Con la marca y una foto nos hacemos una idea de qué piezas admite.",
        beneficio: ["Piezas que sí le sirven", "Revisamos si son compatibles antes de instalarlas."],
      },
      {
        id: "mejora",
        titulo: "Elige qué quieres mejorar",
        texto: "Puedes pedir una sola mejora o varias. Si no estás seguro, elige la que más se acerque.",
        beneficio: ["Más años de uso", "Un equipo actualizado puede servirte por más tiempo y no termina en la basura."],
      },
      CONFIRMAR,
    ],
  },
  dano: {
    titulo: "Reparar un daño",
    descripcion: "No enciende, no carga, pantalla rota o teclado que falla.",
    pasos: [
      {
        id: "contacto",
        titulo: "Recupera tu computador",
        texto: "Déjanos tus datos y te llamamos para saber qué pasó.",
        beneficio: ["Mejor arreglarlo a tiempo", "Una falla pequeña puede terminar dañando otras piezas."],
      },
      {
        id: "direccion",
        titulo: "Vamos hasta donde estás",
        texto: "Dinos la dirección de tu casa u oficina en Bogotá.",
        beneficio: ["No lo cargas por la ciudad", "Así evitas que un equipo ya dañado se golpee más en el camino."],
      },
      {
        id: "equipo",
        titulo: "Muéstranos cómo está",
        texto: "Toma una foto del computador y, si se ve, también del daño.",
        beneficio: ["Llegamos mejor preparados", "La foto nos ayuda a saber qué revisar desde antes de la visita."],
      },
      {
        id: "dano",
        titulo: "Cuéntanos qué le pasa",
        texto: "Escribe qué falla, desde cuándo y si se cayó o se mojó.",
        beneficio: ["Reparar antes que cambiar", "Suele costar menos que un equipo nuevo y evita basura electrónica."],
      },
      CONFIRMAR,
    ],
  },
  mantenimiento: {
    titulo: "Mantenimiento",
    descripcion: "Limpieza interna para que no se caliente ni haga ruido.",
    pasos: [
      {
        id: "contacto",
        titulo: "Cuídalo antes de que falle",
        texto: "Déjanos tus datos para acordar el mantenimiento.",
        beneficio: ["Menos calor y menos ruido", "Sin polvo por dentro, el ventilador trabaja con menos esfuerzo."],
      },
      {
        id: "direccion",
        titulo: "Lo hacemos en tu casa u oficina",
        texto: "Dinos dónde estás en Bogotá.",
        beneficio: ["Te ahorras el viaje", "No tienes que desconectar todo ni llevarlo a un taller."],
      },
      {
        id: "equipo",
        titulo: "Muéstranos tu computador",
        texto: "La marca y una foto nos ayudan a llevar lo necesario.",
        beneficio: ["Dura más tiempo", "Un equipo limpio y fresco tiene menos fallas por calor."],
      },
      CONFIRMAR,
    ],
  },
};

export const SIN_MARCA = "No sé la marca";
export const MARCAS = [
  "Acer", "Alienware", "Apple (Mac)", "Asus", "Compaq", "Compumax", "Dell", "Dynabook", "Gateway", "Gigabyte", "Honor", "HP",
  "Huawei", "Janus", "Lenovo", "LG", "Microsoft Surface", "MSI", "Packard Bell", "PC Smart", "Razer", "Samsung", "Sony VAIO",
  "Toshiba", "Xiaomi", "Armado por piezas", "Otra marca",
];

const DISCOS = ["120 GB", "256 GB", "500 GB", "1 TB"];
export const MEJORAS = [
  {
    id: "ram",
    titulo: "Memoria RAM",
    corto: "RAM",
    mejora: "Mayor rendimiento: varios programas abiertos sin que se trabe.",
    valores: ["16 GB", "24 GB", "32 GB", "64 GB"],
  },
  {
    id: "ssd",
    titulo: "Disco sólido SSD",
    corto: "SSD",
    mejora: "Enciende y abre los programas mucho más rápido.",
    valores: DISCOS,
  },
  {
    id: "m2",
    titulo: "Disco sólido M.2",
    corto: "M.2",
    mejora: "El más veloz si es NVMe. Va directo en la tarjeta, sin cables.",
    valores: DISCOS,
  },
];

/* ── Validaciones ──────────────────────────────────────────────────────────── */

/** Encuentra el enlace de Google Maps, aunque lo peguen junto con otro texto. "" si no hay */
export function buscarEnlaceMaps(texto) {
  const enlace = /https:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.com|(?:www\.)?google\.com(?:\.co)?\/maps)[^\s"'<>]*/i.exec(texto);
  return enlace && enlace[0].length <= 850 ? enlace[0] : "";
}

/** Errores de un paso: { campo: mensaje }. Vacío = puede avanzar */
export function validarPaso(paso, d) {
  const e = {};
  if (paso === "contacto") {
    if (d.nombre.trim().length < 3) e.nombre = "Escribe tu nombre.";
    if (!normalizarTelefono(d.telefono)) e.telefono = "Escribe un teléfono de 10 dígitos.";
    else if (normalizarTelefono(d.telefono) !== normalizarTelefono(d.telefono2)) e.telefono2 = "Los dos teléfonos no coinciden.";
  }
  if (paso === "direccion") {
    if (d.direccion.trim().length < 8) e.direccion = "Escribe la dirección completa.";
    if (d.enlace.trim() && !buscarEnlaceMaps(d.enlace)) e.enlace = "Ese no es un enlace de Google Maps. Revísalo o déjalo vacío.";
  }
  if (paso === "equipo" && !d.fotos.length) e.fotos = "Sube al menos una foto del computador.";
  if (paso === "dano" && d.dano.trim().length < 10) e.dano = "Cuéntanos qué le pasa al computador.";
  if (paso === "mejora" && !MEJORAS.some(({ id }) => d[id])) e.ram = "Elige al menos una mejora.";
  if (paso === "confirmar" && !d.autorizo) e.autorizo = "Necesitamos tu autorización para contactarte.";
  return e;
}

/* ── Envío ─────────────────────────────────────────────────────────────────── */

/** Número de solicitud. Se conserva al reintentar: así el script no la duplica */
export const nuevaSolicitud = () => `RP-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.toUpperCase();

const aBase64 = (blob) =>
  new Promise((listo, error) => {
    const lector = new FileReader();
    lector.onload = () => listo(lector.result.split(",")[1]);
    lector.onerror = () => error(lector.error);
    lector.readAsDataURL(blob);
  });

/** Envía la solicitud. Si falla, lanza un error con el mensaje para la persona */
export async function enviarReparacion(d, solicitud) {
  const fotos = [];
  try {
    for (const f of d.fotos) fotos.push({ nombre: f.nombre, tipo: f.tipo, contenido: await aBase64(f.blob) });
  } catch {
    throw new ErrorEnvio("preparar", "No pudimos leer una de las fotos. Vuelve a elegirlas e inténtalo de nuevo.");
  }
  if (!URL_SCRIPT) {
    console.error("[reparación] Falta NEXT_PUBLIC_DONACIONES_URL en el archivo .env");
    throw new ErrorEnvio("enviar", "El formulario no está disponible en este momento. Inténtalo más tarde.");
  }

  let respuesta;
  try {
    const res = await fetch(URL_SCRIPT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // así el navegador no hace la consulta previa (CORS)
      body: JSON.stringify({
        clase: "reparacion",
        solicitud,
        servicio: d.servicio,
        nombre: d.nombre.trim(),
        telefono: normalizarTelefono(d.telefono),
        direccion: d.direccion.trim(),
        mapa: buscarEnlaceMaps(d.enlace) || enlaceMapa(d), // el enlace que pegó, o el punto del mapa
        marca: d.marca || SIN_MARCA,
        // Solo lo del servicio elegido: pudo cambiar de opción a mitad de camino
        dano: d.servicio === "dano" ? d.dano.trim() : "",
        mejoras: d.servicio === "actualizacion" ? MEJORAS.filter(({ id }) => d[id]).map(({ id, titulo }) => `${titulo}: ${d[id]}`) : [],
        autorizo: d.autorizo,
        sitioWeb: d.sitioWeb, // trampa para bots
        fotos,
      }),
      signal: AbortSignal.timeout(120_000), // margen para datos móviles lentos
    });
    respuesta = await res.json();
  } catch (error) {
    console.error("[reparación]", error);
    throw new ErrorEnvio(
      "enviar",
      navigator.onLine === false
        ? "Parece que no tienes conexión a internet."
        : error.name === "TimeoutError"
          ? "La conexión está muy lenta y el envío no terminó."
          : "No pudimos comunicarnos con el servidor."
    );
  }
  if (!respuesta?.ok) throw new ErrorEnvio(respuesta?.etapa ?? "enviar", respuesta?.mensaje ?? "No pudimos procesar la solicitud.");
}
