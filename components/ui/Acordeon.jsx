import Link from "next/link";

/* Acordeon — preguntas y respuestas: se abre una a la vez y las respuestas siempre están en el HTML.
   preguntas: [{ p, r, href, enlace }]; href y enlace son opcionales */
export default function Acordeon({ preguntas }) {
  return (
    <div className="mt-8 divide-y-3 divide-negro border-3 border-negro bg-lienzo shadow-dura-6">
      {preguntas.map(({ p, r, href, enlace }, i) => (
        <details key={p} name="preguntas" open={i === 0} className="group">
          <summary className="flex cursor-(--cursor-pointer) list-none items-center justify-between gap-5 p-5 group-open:bg-cian hover:bg-amarillo sm:px-7 [&::-webkit-details-marker]:hidden">
            <h3 className="font-ud text-xl leading-snug font-bold text-pretty sm:text-2xl">{p}</h3>
            <svg aria-hidden="true" viewBox="0 0 20 20" stroke="#000" strokeWidth="4" className="size-6 shrink-0">
              <path d="M1 10h18" /><path d="M10 1v18" className="group-open:hidden" />
            </svg>
          </summary>
          <div className="border-t-3 border-negro p-5 sm:px-7 sm:py-6">
            <p className="max-w-[46rem] text-ud-cuerpo text-pretty whitespace-pre-line">{r}</p>
            {href && <Link href={href} className="mt-3 inline-block font-semibold text-enlace underline decoration-2 underline-offset-4">{enlace}</Link>}
          </div>
        </details>
      ))}
    </div>
  );
}
