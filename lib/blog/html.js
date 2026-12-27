// lib/blog/html.js — Limpia el HTML del editor antes de guardarlo y le pone ids a los títulos.
import "server-only";
import sanitizeHtml from "sanitize-html";
import { SITIO, aSlug, textoPlano } from "./config";

const esInterno = (href) => href.startsWith("/") || href.startsWith("#") || href.startsWith(SITIO);

export function limpiarHtml(html, carpeta) {
  const limpio = sanitizeHtml(String(html ?? ""), {
    allowedTags: ["h2", "h3", "h4", "p", "br", "strong", "em", "u", "s", "a", "ul", "ol", "li", "blockquote", "img", "hr", "code", "pre", "table", "thead", "tbody", "tr", "th", "td"],
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "width", "height", "loading", "decoding"], ol: ["start"], th: ["colspan", "rowspan"], td: ["colspan", "rowspan"] },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    allowProtocolRelative: false,
    transformTags: {
      h1: "h2", // el único h1 de la página es el título
      h5: "h4",
      h6: "h4",
      b: "strong",
      i: "em",
      a: (tag, { href = "" }) => ({
        tagName: "a",
        attribs: esInterno(href) ? { href } : { href, target: "_blank", rel: "noopener" },
      }),
      img: (tag, { src, alt = "", width, height }) => ({
        tagName: "img",
        attribs: { src, alt, ...(width && height ? { width, height } : {}), loading: "lazy", decoding: "async" },
      }),
    },
    // Solo imágenes subidas a la carpeta de este blog
    exclusiveFilter: ({ tag, attribs }) => tag === "img" && !attribs.src?.startsWith(`/blog/imagenes/${carpeta}/`),
  });
  return limpio.replace(/<p>(\s|&nbsp;|<br \/>)*<\/p>/g, "").trim();
}

const aAtributo = (t) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* Prepara las tablas para celular. Con encabezado, cada celda lleva el nombre de su columna
   (data-columna) y el CSS convierte cada fila en una ficha. Sin encabezado o con celdas
   combinadas, la tabla se desliza de lado. Los role conservan la tabla para lectores de pantalla. */
function tablasResponsive(html) {
  return html.replace(/<table>((?:(?!<table>)[\s\S])*?)<\/table>/g, (_, interior) => {
    const filas = [...interior.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(([, fila]) =>
      [...fila.matchAll(/<(t[hd])([^>]*)>([\s\S]*?)<\/\1>/g)].map(([, tag, atributos, contenido]) => ({
        tag,
        atributos: atributos.replace(/ (col|row)span="1"/g, ""),
        contenido: contenido.replace(/^\s*<p>((?:(?!<p>)[\s\S])*)<\/p>\s*$/, "$1"),
      }))
    );
    if (!filas.length) return "";

    const encabezado = filas.length > 1 && filas[0].every((c) => c.tag === "th") ? filas[0] : null;
    const fichas = encabezado && filas.flat().every((c) => !c.atributos);
    const pintar = (fila, enCabeza) =>
      `<tr role="row">${fila
        .map(({ tag, atributos, contenido }, i) => {
          const rol = enCabeza ? "columnheader" : tag === "th" ? "rowheader" : "cell";
          const alcance = tag === "th" ? ` scope="${enCabeza ? "col" : "row"}"` : "";
          const columna = fichas && !enCabeza ? ` data-columna="${aAtributo(textoPlano(encabezado[i]?.contenido))}"` : "";
          const dentro = columna && i > 0 ? `<div>${contenido}</div>` : contenido; // un solo bloque al lado del nombre
          return `<${tag}${atributos} role="${rol}"${alcance}${columna}>${dentro}</${tag}>`;
        })
        .join("")}</tr>`;

    const cabeza = encabezado ? `<thead role="rowgroup">${pintar(encabezado, true)}</thead>` : "";
    const cuerpo = (encabezado ? filas.slice(1) : filas).map((f) => pintar(f, false)).join("");
    return `<div class="tabla${fichas ? " tabla-fichas" : ""}" role="region" aria-label="Tabla" tabindex="0"><table role="table">${cabeza}<tbody role="rowgroup">${cuerpo}</tbody></table></div>`;
  });
}

/** Agrega ids a h2 y h3, prepara las tablas y devuelve el índice: [{ id, texto, nivel }] */
export function conIndice(html) {
  const usados = new Set();
  const indice = [];
  const contenido = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, nivel, interior) => {
    const texto = textoPlano(interior);
    const base = aSlug(texto) || "seccion";
    let id = base;
    for (let n = 2; usados.has(id); n++) id = `${base}-${n}`;
    usados.add(id);
    indice.push({ id, texto, nivel: Number(nivel) });
    return `<h${nivel} id="${id}">${interior}</h${nivel}>`;
  });
  return { contenido: tablasResponsive(contenido), indice };
}