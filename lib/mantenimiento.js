// lib/mantenimiento.js — Textos y datos de la página de mantenimiento y reparación.
// Aquí se cambian el precio, lo que incluye cada servicio, las zonas y las preguntas.
//
// POR CONFIRMAR antes de publicar:
//   · qué incluye el mantenimiento (SERVICIO_PRINCIPAL.incluye)
//   · días de garantía (pregunta "¿El servicio tiene garantía?")
//   · si la visita se cobra cuando el cliente no aprueba la reparación: hoy la página no dice nada
//   · si el técnico puede llevarse el equipo a taller (REPARACION_TALLER)
//   · localidades (ZONAS) y si van a Soacha

import { RUTAS, enlaceWhatsApp } from "@/lib/sitio";

export const PRECIO = { valor: 130000, texto: "$130.000" };

/* El mensaje llega con los espacios para que la persona los complete */
export const WHATSAPP_COTIZAR = enlaceWhatsApp(
  "Hola, Unión Digital. Necesito [mantenimiento / reparación / actualización] para un computador marca ___. Le pasa esto: ___. Estoy en el barrio ___."
);

/* Cada enlace abre el formulario con el servicio ya elegido. También sirven en anuncios, WhatsApp o el blog */
export const ENLACES_SERVICIO = {
  "#agendar-mantenimiento": "mantenimiento",
  "#cotizar-reparacion": "dano",
  "#cotizar-actualizacion": "actualizacion",
};

export const SERVICIO_PRINCIPAL = {
  titulo: "Mantenimiento a domicilio",
  para: "Se calienta, suena mucho o está lento.",
  incluye: ["Visita a tu casa u oficina", "Limpieza interna", "Cambio de pasta térmica", "Revisión del disco y la memoria", "Optimización del sistema", "Prueba final"],
  href: "#agendar-mantenimiento",
  boton: "Agendar mantenimiento",
};

export const OTROS_SERVICIOS = [
  {
    titulo: "Reparación",
    para: "No enciende, no carga, tiene la pantalla rota o le falla el teclado.",
    incluye: ["Revisión", "Cotización por escrito", "Reparación", "Prueba final"],
    href: "#cotizar-reparacion",
    boton: "Cotizar reparación",
    franja: "bg-chicle",
  },
  {
    titulo: "Actualización",
    para: "Funciona, pero se quedó corto.",
    incluye: ["Más memoria RAM", "Disco SSD", "Paso de tus archivos al disco nuevo"],
    href: "#cotizar-actualizacion",
    boton: "Cotizar actualización",
    franja: "bg-cian",
  },
];

export const PASOS = [
  { titulo: "Escríbenos", texto: "Cuéntanos la marca y qué le pasa al equipo. Una foto ayuda." },
  { titulo: "Te visitamos", texto: "El técnico revisa el computador en tu casa u oficina." },
  { titulo: "Recibes la cotización", texto: "Te explicamos el daño, la solución y el precio final." },
  { titulo: "Tú decides", texto: "Solo reparamos si apruebas." },
  { titulo: "Lo pruebas con nosotros", texto: "Compruebas que funciona antes de que nos vayamos." },
];

export const SENALES = ["Se calienta o se apaga solo", "Hace más ruido que antes", "Tarda mucho en encender", "Lleva más de un año sin una limpieza interna"];

export const REPARACION_TALLER = "Si el arreglo exige herramientas de taller, te avisamos y acordamos contigo cómo seguir.";

export const ZONAS = ["Suba", "Usaquén", "Chapinero", "Engativá", "Fontibón", "Kennedy", "Teusaquillo", "Bosa"];

export const PREGUNTAS = [
  { p: "¿Cuánto cuesta el mantenimiento de un computador a domicilio en Bogotá?", r: `Cuesta ${PRECIO.texto} por equipo. Si hace falta un repuesto, te lo cotizamos aparte y tú decides.`, href: "#agendar-mantenimiento", enlace: "Agendar mantenimiento" },
  { p: "¿Cuánto cuesta reparar un computador?", r: "Depende del daño y del repuesto. Revisamos el equipo y te damos el precio antes de reparar.", href: "#cotizar-reparacion", enlace: "Cotizar reparación" },
  { p: "¿Atienden portátiles y computadores de escritorio?", r: "Sí, de todas las marcas." },
  { p: "¿Voy a perder mis archivos?", r: "El mantenimiento no borra tus archivos. Aun así, recomendamos tener una copia. Si una reparación los pone en riesgo, te avisamos antes." },
  { p: "¿El servicio tiene garantía?", r: "Sí, todos nuestros servicios la tienen. El tiempo depende del trabajo realizado y te lo indicamos en la cotización." },
  { p: "¿Vale la pena repararlo?", r: "Si el arreglo cuesta más de lo que vale el equipo, te lo decimos. También puedes donarlo y darle otra vida.", href: "/blog/reparar-o-cambiar-mi-computador-como-decidir", enlace: "Reparar o cambiar mi computador: cómo decidir" },
  { p: "¿Recibo certificado de donación por este pago?", r: "No. Pagas por un servicio. El certificado se entrega cuando donas un equipo.", href: RUTAS.donar, enlace: "Donar un computador" },
];
