// lib/blog/config.js — Lo que puedes cambiar sin tocar el resto del sistema.
// Lo usan el servidor y el navegador: no pongas aquí claves ni secretos.

export const SITIO = (process.env.NEXT_PUBLIC_SITIO_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const MARCA = "Fundación Unión Digital";
export const LOGO = "/logo/uniondigital.svg";

/* Ruta oculta del panel. Si la cambias, cambia también el nombre de la carpeta app/panel-ud */
export const RUTA_PANEL = "/panel-ud";

/* Temas del blog. Cada uno tiene su página en /blog/categoria/<id> cuando hay artículos */
export const CATEGORIAS = [
  {
    id: "donacion-de-equipos",
    nombre: "Donación de equipos",
    descripcion: "Cómo donar equipos en desuso, qué pasa con ellos y a quiénes llegan.",
  },
  {
    id: "reciclaje-electronico",
    nombre: "Reciclaje electrónico",
    descripcion: "Qué hacer con los residuos electrónicos y por qué importa separarlos bien.",
  },
  {
    id: "educacion-digital",
    nombre: "Educación digital",
    descripcion: "Tecnología en colegios rurales y urbanos de Colombia, y cómo cerrar la brecha digital.",
  },
  {
    id: "mantenimiento",
    nombre: "Mantenimiento y reparación",
    descripcion: "Consejos prácticos para cuidar, limpiar y mejorar tu computador.",
  },
];

export const categoriaPorId = (id) => CATEGORIAS.find((c) => c.id === id);

/* Límites que usa Google al mostrar los resultados (aproximados) */
export const LIMITES = { metaTitulo: 60, metaDescripcion: 155, titulo: 120, resumen: 240 };

/** "¿Cómo donar?" → "como-donar" */
export const aSlug = (texto) =>
  String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 80)
    .replace(/^-+|-+$/g, "");

export const textoPlano = (html) =>
  String(html ?? "")
    .replace(/<\/(p|h[1-6]|li|blockquote)>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
