// lib/blog/fabrica.js — Fábrica de contenidos.
//
// Cada tipo de publicación decide su plantilla inicial y los datos estructurados
// que lee Google. El resto del sistema solo llama a crearContenido(tipo, datos) y no
// necesita saber cuál es. Para agregar un tipo: crea la clase y regístrala en TIPOS.

import { LOGO, MARCA, SITIO, categoriaPorId, textoPlano } from "./config";

class Contenido {
  static id = "articulo";
  static nombre = "Artículo";
  static descripcion = "Explica un tema o responde una pregunta.";
  static icono = "book";
  static color = "#bcd6ff"; // en el panel
  static fondo = "bg-cian"; // en el sitio
  static esquema = "BlogPosting";
  static indice = true; // muestra la tabla de contenido
  static plantilla =
    "<p>Responde la pregunta principal en dos o tres frases. Es lo primero que lee la persona, y Google.</p>" +
    "<h2>Primer subtema</h2><p>Desarrolla la idea con un ejemplo real.</p>" +
    "<h2>Segundo subtema</h2><p>Agrega datos, fotos propias o enlaces a otras páginas del sitio.</p>" +
    "<h2>En resumen</h2><p>Cierra con lo que la persona puede hacer ahora.</p>";

  constructor(datos) {
    Object.assign(this, datos);
  }

  get tipoInfo() {
    const { id, nombre, icono, color, fondo, indice } = this.constructor;
    return { id, nombre, icono, color, fondo, indice };
  }

  get ruta() {
    return `/blog/${this.slug}`;
  }

  get url() {
    return SITIO + this.ruta;
  }

  get minutosLectura() {
    return Math.max(1, Math.round(textoPlano(this.contenido).split(" ").length / 200));
  }

  /* Metadatos para <head> (formato de Next.js) */
  metadatos() {
    const title = this.metaTitulo || this.titulo;
    const description = this.metaDescripcion || this.resumen;
    const images = this.portada
      ? [{ url: SITIO + this.portada.url, width: this.portada.ancho, height: this.portada.alto, alt: this.portada.alt }]
      : undefined;
    return {
      title: { absolute: title },
      description,
      authors: [{ name: this.autor }],
      alternates: { canonical: this.url },
      openGraph: {
        type: "article",
        locale: "es_CO",
        siteName: MARCA,
        url: this.url,
        title,
        description,
        images,
        publishedTime: this.publicado,
        modifiedTime: this.actualizado,
        authors: [this.autor],
        tags: this.etiquetas,
      },
      twitter: { card: "summary_large_image", title, description, images: images?.map((i) => i.url) },
    };
  }

  /* Datos estructurados (schema.org) */
  esquemaPrincipal() {
    return {
      "@type": this.constructor.esquema,
      "@id": `${this.url}#articulo`,
      headline: this.titulo,
      description: this.metaDescripcion || this.resumen,
      image: this.portada ? [SITIO + this.portada.url] : undefined,
      datePublished: this.publicado,
      dateModified: this.actualizado,
      inLanguage: "es-CO",
      keywords: [this.palabraClave, ...(this.etiquetas ?? [])].filter(Boolean).join(", ") || undefined,
      articleSection: categoriaPorId(this.categoria)?.nombre,
      mainEntityOfPage: this.url,
      author: { "@type": this.autor === MARCA ? "Organization" : "Person", name: this.autor },
      publisher: { "@type": "NGO", name: MARCA, url: SITIO, logo: { "@type": "ImageObject", url: SITIO + LOGO } },
    };
  }

  datosEstructurados() {
    const categoria = categoriaPorId(this.categoria);
    const migas = [
      { name: "Inicio", item: SITIO },
      { name: "Blog", item: `${SITIO}/blog` },
      categoria && { name: categoria.nombre, item: `${SITIO}/blog/categoria/${categoria.id}` },
      { name: this.titulo, item: this.url },
    ].filter(Boolean);
    return {
      "@context": "https://schema.org",
      "@graph": [
        this.esquemaPrincipal(),
        {
          "@type": "BreadcrumbList",
          itemListElement: migas.map((m, i) => ({ "@type": "ListItem", position: i + 1, ...m })),
        },
        ...(this.preguntas?.length
          ? [
              {
                "@type": "FAQPage",
                "@id": `${this.url}#preguntas-frecuentes`,
                mainEntity: this.preguntas.map((p) => ({
                  "@type": "Question",
                  name: p.pregunta,
                  acceptedAnswer: { "@type": "Answer", text: p.respuesta },
                })),
              },
            ]
          : []),
      ],
    };
  }
}

class Guia extends Contenido {
  static id = "guia";
  static nombre = "Guía paso a paso";
  static descripcion = "Enseña a hacer algo, en orden.";
  static icono = "repair";
  static color = "#ffe08a";
  static fondo = "bg-amarillo";
  static esquema = "TechArticle";
  static plantilla =
    "<p>Di qué va a lograr la persona y cuánto tiempo le toma.</p>" +
    "<h2>Qué necesitas</h2><ul><li>Primer elemento</li><li>Segundo elemento</li></ul>" +
    "<h2>Paso 1: </h2><p>Explica una sola acción.</p>" +
    "<h2>Paso 2: </h2><p>Agrega una foto propia del paso.</p>" +
    "<h2>Errores comunes</h2><p>Qué suele salir mal y cómo evitarlo.</p>";
}

class Noticia extends Contenido {
  static id = "noticia";
  static nombre = "Noticia";
  static descripcion = "Cuenta algo que acaba de pasar en la fundación.";
  static icono = "cloud";
  static color = "#b3ebd0";
  static fondo = "bg-lienzo";
  static esquema = "NewsArticle";
  static indice = false;
  static plantilla =
    "<p>Qué pasó, quiénes participaron, cuándo y dónde.</p>" +
    "<h2>Cómo fue</h2><p>Cuenta los detalles.</p>" +
    "<h2>Qué sigue</h2><p>Próximos pasos y cómo puede participar la persona.</p>";
}

class Historia extends Contenido {
  static id = "historia";
  static nombre = "Historia de impacto";
  static descripcion = "Muestra a quién llegó una donación y qué cambió.";
  static icono = "heart";
  static color = "#ffc2d1";
  static fondo = "bg-chicle";
  static indice = false;
  static plantilla =
    "<p>Presenta al colegio, la familia o la persona, con su autorización.</p>" +
    "<h2>Antes</h2><p>Cómo era la situación.</p>" +
    "<h2>La entrega</h2><p>Qué equipos llegaron y cómo se prepararon.</p>" +
    "<blockquote><p>Una frase textual de alguien que participó.</p></blockquote>" +
    "<h2>Hoy</h2><p>Qué cambió, con datos si los tienes.</p>";
}

const TIPOS = Object.fromEntries([Contenido, Guia, Noticia, Historia].map((T) => [T.id, T]));

/** Crea el contenido del tipo pedido. Un tipo desconocido se trata como artículo */
export function crearContenido(tipo, datos = {}) {
  const Tipo = TIPOS[tipo] ?? Contenido;
  return new Tipo({ ...datos, tipo: Tipo.id });
}

export const existeTipo = (id) => Object.hasOwn(TIPOS, id);
export const plantillaDe = (id) => (TIPOS[id] ?? Contenido).plantilla;

/* Datos simples de cada tipo, para los formularios del panel */
export const listaTipos = () =>
  Object.values(TIPOS).map(({ id, nombre, descripcion, icono, color }) => ({ id, nombre, descripcion, icono, color }));

/** Datos estructurados de /blog y de cada categoría, listos para la etiqueta <script> */
export function datosDeLista({ tipo, url, nombre, descripcion, blogs, migas }) {
  const datos = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": tipo,
        "@id": `${url}#lista`,
        url,
        name: nombre,
        description: descripcion,
        inLanguage: "es-CO",
        isPartOf: { "@id": `${SITIO}/#sitio` },
        publisher: { "@id": `${SITIO}/#organizacion` },
        [tipo === "Blog" ? "blogPost" : "hasPart"]: blogs.map((b) => {
          const c = crearContenido(b.tipo, b);
          return { "@type": c.constructor.esquema, "@id": `${c.url}#articulo`, headline: b.titulo, url: c.url, datePublished: b.publicado, dateModified: b.actualizado, image: b.portada ? SITIO + b.portada.url : undefined };
        }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [{ nombre: "Inicio", url: SITIO }, ...migas].map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.nombre, item: m.url })),
      },
    ],
  };
  // "<" escapado: ningún título puede cerrar la etiqueta script
  return JSON.stringify(datos).replace(/</g, "\\u003c");
}
