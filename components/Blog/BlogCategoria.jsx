import Image from "next/image";
import DonateButton from "@/components/DonateButton/DonateButton";
import { categoriaPorId } from "@/lib/blog/config";
import { listarPublicados } from "@/lib/blog/consultas";
import EntradaBurbuja from "./EntradaBurbuja";

/* ─────────────────────────────────────────────────────────────────────────────
   BlogCategoria — Lo más nuevo de una categoría: un blog principal con tres al lado
   y los demás debajo, en dos columnas. Cada tarjeta es una tecla (DonateButton): al pasar el cursor se hunde,
   se vuelve negra y su texto pasa a blanco. La descripción de cada una es el "Resumen" que escribes en el panel.
   Al final, un botón negro lleva al formulario de donación.

   <BlogCategoria />                                  → guías para donar computadores
   <BlogCategoria categoria="mantenimiento" titulo="Cuida tu equipo" descripcion="…" />
   <BlogCategoria cantidad={12} />                    → más blogs (por defecto 8)
   <BlogCategoria donar={null} />                     → sin el cierre para donar

   Es un componente de servidor: úsalo en un page.js sin "use client".
───────────────────────────────────────────────────────────────────────────── */

/* Líneas dibujadas, las mismas del menú y el footer: formas rellenas de grosor desigual */
const TRAZO_H =
  "M0 4C60 3 130 2.4 190 3.2C240 4.4 300 4.6 350 3.8C440 3 520 4.4 610 4.6C700 3.4 790 3.6 880 3C960 3.4 1040 4.2 1110 3.2C1150 3 1180 3.6 1200 4.2L1200 5.6C1160 6.6 1100 6 1040 6.8C960 6.2 880 5.4 790 6.4C700 6 620 7.4 540 7C450 6.2 390 6 320 7C240 7.2 180 5.2 120 5.8C70 5.4 30 6.4 0 5.6Z";
const TRAZO_V = "M2 0.6C1.4 18 2.4 34 1.6 52C1.2 70 2.2 84 1.8 99.4L3.8 99.6C4.8 84 4.2 68 4.6 50C5 34 4 18 4.2 0.4Z";

function LineaH({ className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1200 10" preserveAspectRatio="none" fill="currentColor" className={`h-2.5 w-full shrink-0 ${className}`}>
      <path d={TRAZO_H} />
    </svg>
  );
}

function LineaV({ className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 6 100" preserveAspectRatio="none" fill="currentColor" className={`h-full w-1.5 ${className}`}>
      <path d={TRAZO_V} />
    </svg>
  );
}

/* Cierre de la sección */
const DONAR = {
  titulo: "¿Listo para donar tu computador?",
  texto: "Funcione o no, lo recogemos gratis en Bogotá y Soacha.",
  href: "/#donar",
  label: "Donar computadores",
};

/* La tarjeta ocupa todo su espacio; los px que faltan son la profundidad de la tecla */
const TECLA = "w-[calc(100%-6px)] items-stretch! justify-start! p-2! text-left font-normal! leading-normal!";

const fecha = (iso) => new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeZone: "America/Bogota" }).format(new Date(iso));

function Datos({ blog }) {
  return (
    <span className="text-caption block opacity-75">
      Por {blog.autor} · <time dateTime={blog.publicado}>{fecha(blog.publicado)}</time> · <span className="whitespace-nowrap">{blog.minutos} min de lectura</span>
    </span>
  );
}

function Foto({ blog, sizes, className }) {
  return (
    <span className={`relative block overflow-hidden rounded-[12px] bg-concreto ${className}`}>
      {blog.portada && <Image src={blog.portada.url} alt={blog.portada.alt} fill sizes={sizes} className="object-cover" />}
    </span>
  );
}

function Grande({ blog, categoria }) {
  return (
    <DonateButton href={`/blog/${blog.slug}`} aria-labelledby={`blog-${blog._id}`} size="card" seed={21} className={`${TECLA} h-[calc(100%-8px)]`} contentClassName="flex w-full flex-col">
      <Foto blog={blog} sizes="(min-width: 1240px) 560px, (min-width: 768px) 46vw, 92vw" className="aspect-[2/1] w-full md:aspect-auto md:min-h-48 md:flex-1" />
      <span className="block px-3 pt-4 pb-3">
        <span className="block w-fit rounded-2xl rounded-bl-none bg-sol-200 px-3 py-1.5 font-titulo text-base leading-tight text-tinta">{categoria.nombre}</span>
        <h3 id={`blog-${blog._id}`} className="mt-3 text-[clamp(1.5rem,1.3rem+0.8vw,2rem)] leading-[1.15] text-balance">{blog.titulo}</h3>
        <span className="text-body mt-2 line-clamp-3 text-pretty">{blog.resumen}</span>
        <span className="mt-3 block"><Datos blog={blog} /></span>
      </span>
    </DonateButton>
  );
}

function Pequena({ blog, seed }) {
  return (
    <DonateButton href={`/blog/${blog.slug}`} aria-labelledby={`blog-${blog._id}`} size="card" seed={seed} className={`${TECLA} flex-1`} contentClassName="flex w-full items-stretch gap-3 sm:gap-4">
      <Foto blog={blog} sizes="(min-width: 1024px) 200px, (min-width: 768px) 17vw, 34vw" className="min-h-26 w-[36%] shrink-0" />
      <span className="flex min-w-0 flex-1 flex-col justify-center py-2 pr-2">
        <h3 id={`blog-${blog._id}`} className="text-[1.125rem] leading-snug text-balance sm:text-[1.25rem]">{blog.titulo}</h3>
        <span className="mt-1.5 line-clamp-2 text-base leading-snug text-pretty">{blog.resumen}</span>
        <span className="mt-1.5 block"><Datos blog={blog} /></span>
      </span>
    </DonateButton>
  );
}

/* Blog pequeño con su línea dibujada arriba (linea = clases para mostrarla u ocultarla) */
function Fila({ blog, seed, linea = "", className = "" }) {
  return (
    <li className={`flex min-w-0 flex-col ${className}`}>
      <LineaH className={`my-3 ${linea}`} />
      <div data-burbuja className="flex flex-1"><Pequena blog={blog} seed={seed} /></div>
    </li>
  );
}

export default async function BlogCategoria({
  categoria: id = "donacion-de-equipos",
  titulo = "Guías para donar computadores",
  descripcion = "Qué revisar, cómo borrar tus datos y a quién ayudas con el equipo que ya no usas.",
  cantidad = 8,
  donar = DONAR,
  className = "",
}) {
  const categoria = categoriaPorId(id);
  const blogs = (await listarPublicados()).filter((b) => b.categoria === id).slice(0, cantidad);
  if (!categoria || !blogs.length) return null; // sin blogs, la sección no aparece

  const [principal, ...otros] = blogs;
  const alLado = otros.slice(0, 3);
  const debajo = otros.slice(3);
  const idTitulo = `comunidad-${id}`;

  return (
    <section aria-labelledby={idTitulo} className={`container-site section-y overflow-x-clip text-tinta ${className}`}>
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="max-w-2xl">
          <h2 id={idTitulo} className="text-h2 text-4xl text-balance">{titulo}</h2>
          <p className="text-lead mt-3 font-medium text-pretty">{descripcion}</p>
        </div>
        <DonateButton href={`/blog/categoria/${id}`} label="Ver todas las guías" aria-label={`Ver todas las guías de ${categoria.nombre.toLowerCase()}`} size="sm" seed={13} />
      </header>

      <LineaH className="mt-6 block" />

      <EntradaBurbuja className="py-5">
        {/* El principal ocupa siempre la mitad, aunque sea el único */}
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_6px_minmax(0,1fr)] lg:gap-8">
          <div className="min-w-0">
            <div data-burbuja className="h-full"><Grande blog={principal} categoria={categoria} /></div>
          </div>
          {alLado.length > 0 && (
            <>
              <LineaH className="md:hidden" />
              <LineaV className="hidden md:block" />
              <ul className="flex min-w-0 flex-col">
                {alLado.map((blog, i) => (
                  <Fila key={blog._id} blog={blog} seed={31 + i * 7} linea={i === 0 ? "hidden" : ""} className={alLado.length === 3 ? "flex-1" : ""} />
                ))}
              </ul>
            </>
          )}
        </div>

        {debajo.length > 0 && (
          <ul className="relative grid md:grid-cols-2 md:gap-x-[54px] lg:gap-x-[70px]">
            {debajo.map((blog, i) => (
              <Fila key={blog._id} blog={blog} seed={59 + i * 7} />
            ))}
            {/* Línea vertical entre las dos columnas */}
            <li aria-hidden="true" className="absolute top-8 bottom-0 left-1/2 hidden -translate-x-1/2 md:block"><LineaV /></li>
          </ul>
        )}
      </EntradaBurbuja>

      <LineaH className="block -scale-x-100" />

      {donar && (
        <div className="flex flex-col items-center gap-x-10 gap-y-4 pt-6 text-center md:flex-row md:justify-between md:text-left">
          <p className="text-lead leading-snug text-pretty">
            <strong className="font-titulo text-2xl font-normal md:text-3xl">{donar.titulo}</strong>
            <span className="mt-1 block font-medium">{donar.texto}</span>
          </p>
          <DonateButton href={donar.href} label={donar.label} fill="#1a1a1a" color="#fff" seed={97} className="shrink-0" />
        </div>
      )}
    </section>
  );
}