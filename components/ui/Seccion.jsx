import Titulo from "./Titulo";

/* Seccion — bloque de la hoja con su título en una caja amarilla. centrada: caja blanca de lado a lado */
export default function Seccion({ id, titulo, centrada = false, className = "", children }) {
  const idTitulo = `titulo-${id}`;
  return (
    <section id={id} aria-labelledby={idTitulo} className={`py-8 lg:py-12 ${className}`}>
      <div className="contenedor-ud">
        <Titulo id={idTitulo} caja={centrada ? "centrada" : "amarilla"}>{titulo}</Titulo>
        {children}
      </div>
    </section>
  );
}
