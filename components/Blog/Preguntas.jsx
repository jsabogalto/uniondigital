/* Preguntas frecuentes. <details> abre sin JavaScript y Google lee las respuestas aunque estén cerradas.
   También sirve en otras páginas: <Preguntas preguntas={[{ pregunta: "…", respuesta: "…" }]} /> */
export default function Preguntas({ preguntas, titulo = "Preguntas frecuentes", id = "preguntas-frecuentes", className = "" }) {
  if (!preguntas?.length) return null;
  return (
    <section aria-labelledby={id} className={className}>
      <h2 id={id} className="text-h2 text-balance">{titulo}</h2>
      <div className="mt-5 divide-y-2 divide-tinta overflow-hidden rounded-card border-2 border-tinta bg-blanco">
        {preguntas.map((p, i) => (
          <details key={i} className="group">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-5 -outline-offset-4 group-open:bg-sol-100 hover:bg-sol-100 [&::-webkit-details-marker]:hidden">
              <h3 className="text-lead text-pretty">{p.pregunta}</h3>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-1 size-5 shrink-0 fill-none stroke-current stroke-[2.5] transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none" strokeLinecap="round">
                <path d="M12 4v16M4 12h16" />
              </svg>
            </summary>
            <p className="px-5 pt-3 pb-5 text-[1.0625rem] leading-relaxed whitespace-pre-line">{p.respuesta}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
