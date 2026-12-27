"use client";

import { useRef } from "react";
import { LIMITES } from "@/lib/blog/config";

/* Lista de preguntas y respuestas del panel: agregar, ordenar y quitar */
export default function EditorPreguntas({ preguntas, onCambio, error }) {
  const lista = useRef(null);

  const cambiar = (i, cambio) => onCambio(preguntas.map((p, n) => (n === i ? { ...p, ...cambio } : p)));
  const subir = (i) => onCambio(preguntas.with(i - 1, preguntas[i]).with(i, preguntas[i - 1]));
  const agregar = () => {
    onCambio([...preguntas, { pregunta: "", respuesta: "" }]);
    requestAnimationFrame(() => lista.current?.querySelector("li:last-child input")?.focus());
  };

  return (
    <section aria-labelledby="b-preguntas" className="rounded-card bg-blanco p-5 sm:p-8">
      <h2 id="b-preguntas" className="text-h3">Preguntas frecuentes</h2>
      <p className="text-small mt-1 text-tinta-suave">Opcional. Salen al final del artículo. Escribe las que de verdad te hacen y responde en dos o tres frases.</p>

      <ol ref={lista} className="mt-4 grid gap-4 empty:hidden">
        {preguntas.map((p, i) => (
          <li key={i} className="grid gap-2 rounded-input bg-sol-100 p-4">
            <label htmlFor={`b-pregunta-${i}`} className="text-small font-semibold">Pregunta {i + 1}</label>
            <input
              id={`b-pregunta-${i}`}
              value={p.pregunta}
              maxLength={LIMITES.pregunta}
              onChange={(e) => cambiar(i, { pregunta: e.target.value })}
              placeholder="¿Borran la información del computador?"
              className="w-full bg-blanco text-body"
            />
            <label htmlFor={`b-respuesta-${i}`} className="text-small font-semibold">Respuesta</label>
            <textarea
              id={`b-respuesta-${i}`}
              rows={3}
              value={p.respuesta}
              maxLength={LIMITES.respuesta}
              onChange={(e) => cambiar(i, { respuesta: e.target.value })}
              className="w-full bg-blanco text-body"
            />
            <p className="text-small flex gap-5">
              {i > 0 && <button type="button" onClick={() => subir(i)} className="link-accent">Subir</button>}
              <button type="button" onClick={() => onCambio(preguntas.filter((_, n) => n !== i))} className="link-accent">Quitar</button>
              <span className="sr-only">Pregunta {i + 1}</span>
            </p>
          </li>
        ))}
      </ol>

      {error && <p role="alert" className="text-small mt-3 font-semibold">⚠ {error}</p>}
      {preguntas.length < LIMITES.preguntas && (
        <button type="button" onClick={agregar} className="mt-4 min-h-11 rounded-pill border-2 border-tinta px-5 font-semibold hover:bg-sol-200">+ Agregar pregunta</button>
      )}
    </section>
  );
}
