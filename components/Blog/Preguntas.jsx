import Acordeon from "@/components/ui/Acordeon";
import Titulo from "@/components/ui/Titulo";

/* Preguntas frecuentes del artículo: las que se escriben en el panel */
export default function Preguntas({ preguntas, titulo = "Preguntas frecuentes", id = "preguntas-frecuentes", className = "" }) {
  if (!preguntas?.length) return null;
  return (
    <section aria-labelledby={id} className={className}>
      <Titulo id={id} caja="amarilla" className="scroll-mt-18 lg:scroll-mt-10">{titulo}</Titulo>
      <Acordeon preguntas={preguntas.map((p) => ({ p: p.pregunta, r: p.respuesta }))} />
    </section>
  );
}
