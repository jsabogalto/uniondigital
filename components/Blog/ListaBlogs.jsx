import TarjetaBlog from "./TarjetaBlog";

/* ListaBlogs — el más nuevo de lado a lado y los demás en filas de dos y de tres.
   El reparto se calcula solo: con cualquier cantidad de artículos no quedan huecos. */
const TERCIO = "lg:col-span-2";
const MITAD = "lg:col-span-3";
const TODO = "sm:col-span-2 lg:col-span-6";
const SOBRANTES = [[], [TODO], [MITAD, MITAD], [TERCIO, TERCIO, TERCIO], [MITAD, MITAD, MITAD, MITAD]];

function anchos(cantidad) {
  const filas = Array.from({ length: Math.floor(cantidad / 5) }, () => [MITAD, MITAD, TERCIO, TERCIO, TERCIO]);
  return [...filas.flat(), ...SOBRANTES[cantidad % 5]];
}

export default function ListaBlogs({ blogs }) {
  const [nuevo, ...otros] = blogs;
  const ancho = anchos(otros.length);
  // En tableta van de a dos: si el total es impar, el último ocupa la fila completa
  const impar = otros.length % 2 === 1;
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-6 lg:gap-8">
      <li className={TODO}><TarjetaBlog blog={nuevo} forma="ancha" prioridad /></li>
      {otros.map((b, i) => (
        <li key={b._id} className={`min-w-0 ${ancho[i]} ${impar && i === otros.length - 1 ? "sm:max-lg:col-span-2" : ""}`}>
          <TarjetaBlog blog={b} forma={ancho[i] === TODO ? "ancha" : "alta"} />
        </li>
      ))}
    </ul>
  );
}
