import Acordeon from "@/components/ui/Acordeon";
import Seccion from "@/components/ui/Seccion";

/* Preguntas — las dudas de quien va a donar */
const PREGUNTAS = [
  { p: "¿Dónde puedo donar un computador en Bogotá?", r: "No tienes que desplazarte. Llena el formulario y lo recogemos gratis en tu casa u oficina, en Bogotá o Soacha.", href: "#donar", enlace: "Llenar el formulario" },
  { p: "¿Reciben computadores dañados o muy viejos?", r: "Sí. Los reparamos o aprovechamos sus piezas.", href: "/blog/que-hacer-con-un-computador-que-ya-no-utilizas", enlace: "Qué hacer con un computador que ya no usas" },
  { p: "¿Qué pasa con mi información?", r: "Guarda una copia y borra tus datos antes de entregar el equipo. En nuestro blog te explicamos cómo hacerlo paso a paso.", href: "/blog/como-borrar-tus-datos-antes-de-donar-un-computador", enlace: "Cómo borrar tus datos antes de donar" },
  { p: "¿Entregan certificado de donación?", r: "Sí, a personas y a empresas. Lo enviamos entre 5 y 7 días hábiles después de la recolección.", href: "/blog/donacion-de-computadores-para-empresas-en-colombia-beneficios-y-requisitos", enlace: "Beneficios y requisitos para empresas" },
  { p: "¿Quién recibe los computadores?", r: "Estudiantes de primaria y secundaria, colegios y fundaciones sin ánimo de lucro en Bogotá, Soacha, municipios de Cundinamarca y Cali.", href: "#historias", enlace: "Ver a quién le llegaron" },
];

export default function Preguntas() {
  return (
    <Seccion id="preguntas" titulo="Preguntas frecuentes">
      <Acordeon preguntas={PREGUNTAS} />
    </Seccion>
  );
}
