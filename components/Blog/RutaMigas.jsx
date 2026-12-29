import Link from "next/link";

/* RutaMigas — dónde está la persona: Inicio › Blog › Categoría. migas: [{ href, nombre }]; sin href es la página actual */
export default function RutaMigas({ migas }) {
  return (
    <nav aria-label="Ruta">
      <ol className="flex flex-wrap items-center gap-x-2.5 font-tecnica text-[0.9rem] font-bold">
        {migas.map(({ href, nombre }, i) => (
          <li key={nombre} className="flex items-center gap-x-2.5">
            {i > 0 && <span aria-hidden="true">›</span>}
            {href ? <Link href={href} className="inline-block py-1.5 underline decoration-2 underline-offset-4 hover:bg-amarillo">{nombre}</Link> : <span aria-current="page">{nombre}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
