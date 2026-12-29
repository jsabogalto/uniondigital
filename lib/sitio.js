// lib/sitio.js — Datos de la fundación y rutas del sitio, en un solo lugar.
// Lo usan el menú, el footer, el inicio y los datos para buscadores.

export const RUTAS = {
  inicio: "/",
  donar: "/donar-computadores",
  formularioDonar: "/donar-computadores#donar",
  mantenimiento: "/mantenimiento-de-computadores-a-domicilio",
  blog: "/blog",
};

export const FUNDACION = {
  marca: "Unión Digital",
  nombre: "Fundación Ambiental Reciclando Unidos",
  nit: "901.930.206",
  resolucion: "2025032558639302738",
  correo: "hola@uniondigital.org",
  whatsapp: "573135410348",
  direccion: { calle: "Cl. 28b #7D 04", ciudad: "Soacha", departamento: "Cundinamarca" },
  mapa: "https://maps.app.goo.gl/Lmuhe6dmFCXEAD8X9",
};

export const enlaceWhatsApp = (mensaje) => `https://wa.me/${FUNDACION.whatsapp}?text=${encodeURIComponent(mensaje)}`;

/* Secciones del inicio: van dentro del menú y en el footer */
export const SECCIONES = [
  { href: "/#quienes-somos", label: "Quiénes somos" },
  { href: "/#que-hacemos", label: "Qué hacemos" },
  { href: "/#como-nos-sostenemos", label: "Cómo nos sostenemos" },
  { href: `${RUTAS.donar}#mensaje`, label: "Escríbenos" },
];

/* Páginas del sitio: el menú muestra la foto, el nombre y la descripción de cada una */
export const PAGINAS = [
  { href: RUTAS.inicio, label: "La fundación", descripcion: "Quiénes somos, qué hacemos y cómo nos sostenemos.", imagen: "/photos/donaciondecomputadoresacolegiopublico.jpeg", color: "bg-amarillo" },
  { href: RUTAS.donar, label: "Donar un computador", descripcion: "Le damos una segunda vida al equipo que ya no usas.", imagen: "/photos/donacioncomputadorescolegios.jpeg", color: "bg-cian" },
  { href: RUTAS.mantenimiento, label: "Mantenimiento a domicilio", descripcion: "Arreglamos tu computador en tu casa u oficina en Bogotá.", imagen: "/photos/donaciondecomputadoresenelcoleciosanmateo.jpeg", color: "bg-chicle" },
  { href: RUTAS.blog, label: "Blog", descripcion: "Guías para cuidar, reparar o donar tu computador.", imagen: "/photos/quehacerconuncomputador.webp", color: "bg-lienzo" },
];

export const REDES = [
  { href: "https://www.instagram.com/fundacionuniondigital", label: "Instagram" },
  { href: "https://www.tiktok.com/@reciclandounidos", label: "TikTok" },
  { href: "https://www.linkedin.com/company/fundaci%C3%B3n-reciclando-unidos/", label: "LinkedIn" },
];

/* Motivos del formulario de mensaje: los usan el formulario y el servidor */
export const MOTIVOS = ["Quiero ser aliado", "Quiero ser voluntario", "Represento a un colegio", "Tengo otra pregunta"];
