// /llms.txt — Resumen del sitio para asistentes de IA: quiénes somos, cómo donar y todos los artículos.
// Los artículos entran solos al publicarlos, con el "Resumen" que escribes en el panel.
import { CATEGORIAS, SITIO } from "@/lib/blog/config";
import { listarPublicados } from "@/lib/blog/consultas";

const INTRO = `# Unión Digital

> Fundación en Colombia que recibe computadores usados, los repara y los entrega gratis a niños, jóvenes y colegios que no tienen con qué estudiar.

Unión Digital es una propuesta de la Fundación Ambiental Reciclando Unidos (NIT 901.930.206), con sede en Soacha, Cundinamarca.

## Cómo donar un computador

- Quién puede donar: personas y empresas.
- Qué se recibe: portátiles, computadores de escritorio, monitores y periféricos, funcionen o no.
- Recolección: gratis, en casa u oficina, en Bogotá y Soacha.
- Cómo se agenda: con el formulario de ${SITIO}/donar-computadores#donar
- Certificado: se envía entre 5 y 7 días hábiles después de la recolección.
- A quién llega: estudiantes de primaria y secundaria, colegios y fundaciones sin ánimo de lucro en Bogotá, Soacha, otros municipios de Cundinamarca y Cali.
- Qué pasa si no tiene arreglo: se desarma y se recicla de forma responsable.

## Páginas principales

- [La fundación](${SITIO}/): quiénes somos, qué hacemos y cómo nos sostenemos.
- [Donar un computador](${SITIO}/donar-computadores): formulario de donación, historias e impacto.
- [Mantenimiento de computadores a domicilio](${SITIO}/mantenimiento-de-computadores-a-domicilio): servicio pagado en Bogotá, con técnico en casa u oficina. El mantenimiento cuesta $130.000 por equipo; reparación, memoria RAM y disco SSD se cotizan antes de empezar. Ayuda a financiar las donaciones.
- Contacto: hola@reciclandounidos.org
`;

const enUnaLinea = (texto) => String(texto ?? "").replace(/\s+/g, " ").trim();

export async function GET() {
  const blogs = await listarPublicados();
  const temas = CATEGORIAS.map((c) => {
    const lista = blogs.filter((b) => b.categoria === c.id);
    if (!lista.length) return "";
    const enlaces = lista.map((b) => `- [${enUnaLinea(b.titulo)}](${SITIO}/blog/${b.slug}): ${enUnaLinea(b.resumen)}`);
    return `\n## ${c.nombre}\n\n${enlaces.join("\n")}\n`;
  });
  return new Response(INTRO + temas.join(""), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}