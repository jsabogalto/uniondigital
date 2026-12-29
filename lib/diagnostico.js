// lib/diagnostico.js — Preguntas y reglas del diagnóstico gratis de /donar-computadores.
// Todo corre en el navegador: no guarda ni envía nada. Aquí se cambian las preguntas y los textos del resultado.
//
// La fundación recibe equipos funcionen o no. Por eso el estado nunca descarta una donación:
// si la persona aún necesita el computador se recomienda el servicio; si no, donarlo.

const PORTATIL = "portatil";

/* corta: el nombre de la pregunta en la hoja. varias: se puede marcar más de una respuesta */
export const PREGUNTAS = {
  equipo: {
    corta: "Equipo",
    titulo: "¿Qué computador tienes?",
    opciones: [
      { id: PORTATIL, texto: "Portátil" },
      { id: "escritorio", texto: "Computador de escritorio" },
      { id: "todo", texto: "Todo en uno", ayuda: "La pantalla y el computador son una sola pieza." },
    ],
  },
  enciende: {
    corta: "Enciende",
    titulo: "¿Enciende?",
    ayuda: "Si puedes, préndelo ahora y lo revisamos juntos.",
    opciones: [
      { id: "si", texto: "Sí, sin problema" },
      { id: "aveces", texto: "A veces, o se apaga solo" },
      { id: "no", texto: "No enciende" },
      { id: "nose", texto: "No sé, hace mucho no lo prendo" },
    ],
  },
  suceso: {
    corta: "Qué pasó",
    titulo: "¿Qué pasó antes de que dejara de encender?",
    opciones: [
      { id: "golpe", texto: "Se cayó o se golpeó" },
      { id: "agua", texto: "Se mojó" },
      { id: "cargador", texto: "Se dañó o se perdió el cargador", solo: PORTATIL },
      { id: "nada", texto: "Nada, un día no prendió más" },
      { id: "nose", texto: "No sé qué pasó" },
    ],
  },
  velocidad: {
    corta: "Rendimiento",
    titulo: "Cuando abres un programa o internet, ¿cómo responde?",
    opciones: [
      { id: "rapido", texto: "Responde bien" },
      { id: "lento", texto: "Un poco lento" },
      { id: "traba", texto: "Muy lento, o se traba" },
    ],
  },
  senales: {
    corta: "Señales",
    titulo: "¿Notas algo de esto?",
    ayuda: "Marca todo lo que veas.",
    varias: true,
    opciones: [
      { id: "calor", texto: "Se calienta mucho" },
      { id: "ruido", texto: "Hace más ruido que antes" },
      { id: "pantalla", texto: "La pantalla está rota o falla" },
      { id: "teclado", texto: "El teclado o el mouse fallan" },
      { id: "bateria", texto: "La batería dura muy poco", solo: PORTATIL },
      { id: "inflada", texto: "La batería está inflada", solo: PORTATIL },
      { id: "ninguna", texto: "Nada de esto" },
    ],
  },
  edad: {
    corta: "Años",
    titulo: "¿Cuántos años tiene, más o menos?",
    opciones: [
      { id: "nuevo", texto: "Menos de 4 años" },
      { id: "medio", texto: "Entre 4 y 8 años" },
      { id: "viejo", texto: "Más de 8 años" },
      { id: "nose", texto: "No sé" },
    ],
  },
  uso: {
    corta: "Uso",
    titulo: "¿Todavía lo necesitas?",
    opciones: [
      { id: "si", texto: "Sí, lo uso o lo necesito" },
      { id: "poco", texto: "Lo uso muy poco" },
      { id: "no", texto: "Ya no lo uso" },
    ],
  },
};

export const opcionesDe = (id, r) => PREGUNTAS[id].opciones.filter((o) => !o.solo || o.solo === r.equipo);

/** Preguntas que le tocan a esta persona según lo que ha respondido */
export function rutaDe(r) {
  const segun = { no: ["suceso"], nose: [] }[r.enciende] ?? ["velocidad", "senales"];
  return ["equipo", "enciende", ...segun, "edad", "uso"];
}

/** Respuesta en palabras, o "" si falta */
export function respuestaDe(id, r) {
  const elegidas = [r[id]].flat();
  return opcionesDe(id, r).filter((o) => elegidas.includes(o.id)).map((o) => o.texto).join(", ");
}

/** Cambia una respuesta. Al cambiar el equipo se quitan las que ya no le corresponden */
export function responder(r, id, valor) {
  const nuevas = { ...r, [id]: valor };
  if (id === "equipo" && valor !== r.equipo) {
    delete nuevas.senales;
    delete nuevas.suceso;
  }
  return nuevas;
}

const estadoDe = (r) => {
  if (r.enciende === "no") return "apagado";
  if (r.enciende === "nose") return "sinProbar";
  const s = r.senales ?? [];
  if (r.enciende === "aveces" || ["pantalla", "teclado", "bateria", "inflada"].some((x) => s.includes(x))) return "falla";
  if (s.includes("calor") || s.includes("ruido")) return "limpieza";
  return r.velocidad === "rapido" ? "bueno" : "lento";
};

const REPARAR = {
  titulo: "Tu computador necesita una reparación",
  texto: "Un técnico lo revisa en tu casa u oficina y te da el precio antes de reparar. Tú decides si lo arreglas.",
  servicio: "dano",
  boton: "Pedir la reparación",
};

const RESULTADOS = {
  donar: {
    bueno: { titulo: "Tu computador está perfecto para donar", texto: "Enciende y responde bien. Lo revisamos, lo limpiamos y lo dejamos listo para que un niño estudie con él." },
    limpieza: { titulo: "Dónalo: nosotros le hacemos el mantenimiento", texto: "El calor y el ruido suelen venir del polvo. Lo limpiamos por dentro y lo dejamos listo para estudiar." },
    lento: { titulo: "Dónalo: nosotros lo ponemos al día", texto: "Que esté lento no impide donarlo. Lo revisamos y buscamos cómo dejarlo listo para estudiar." },
    falla: { titulo: "Dónalo así: nosotros lo reparamos", texto: "No tienes que arreglarlo antes. Si no tiene arreglo, usamos sus piezas para reparar otro." },
    apagado: { titulo: "Dónalo aunque no encienda", texto: "Buscamos la falla y, si tiene arreglo, lo dejamos listo para estudiar. Si no, usamos sus piezas para reparar otro." },
    sinProbar: { titulo: "Dónalo, no hace falta probarlo", texto: "Funcione o no, nos sirve. Nosotros revisamos en qué estado está." },
  },
  mantenimiento: {
    bueno: { titulo: "Tu computador está bien, sigue usándolo", texto: "No vemos fallas en lo que nos cuentas. Si lleva más de un año sin una limpieza interna, un mantenimiento ayuda a que no se caliente.", servicio: "mantenimiento", boton: "Agendar mantenimiento" },
    limpieza: { titulo: "Tu computador necesita mantenimiento", texto: "El polvo tapa la ventilación, y un equipo caliente se vuelve lento y se daña antes. Una limpieza interna es el primer paso.", servicio: "mantenimiento", boton: "Agendar mantenimiento" },
    lento: { titulo: "Tu computador puede ir más rápido", texto: "Muchas veces basta con más memoria RAM o un disco SSD. Primero confirmamos qué admite tu equipo y luego te cotizamos.", servicio: "actualizacion", boton: "Cotizar la mejora" },
    falla: REPARAR,
    apagado: REPARAR,
    sinProbar: { titulo: "Conéctalo y pruébalo primero", texto: "Déjalo cargando un rato y préndelo. Si no enciende o algo falla, un técnico lo revisa en tu casa u oficina.", servicio: "", boton: "Ver el servicio a domicilio" },
  },
};

/** Resultado del diagnóstico. destino: "donar" o "mantenimiento" */
export function diagnosticar(r) {
  const estado = estadoDe(r);
  const destino = r.uso === "si" ? "mantenimiento" : "donar";
  const tiene = (s) => rutaDe(r).includes("senales") && r.senales?.includes(s);
  const avisos = [];

  if (tiene("inflada")) avisos.push("Una batería inflada es peligrosa: no la cargues, no la presiones y deja de usar el equipo.");
  if (r.enciende === "no" && r.suceso === "agua") avisos.push("Como se mojó, no lo conectes a la corriente ni intentes prenderlo.");
  if (destino === "mantenimiento" && r.edad === "viejo" && ["falla", "apagado", "lento"].includes(estado)) avisos.push("Por sus años, puede que no valga la pena. Si el arreglo cuesta más que el equipo, te lo decimos y puedes donarlo.");

  const resultado = { destino, estado, ...RESULTADOS[destino][estado], avisos };
  if (destino === "donar" && estado === "bueno" && r.edad === "viejo") resultado.texto = "Enciende y responde bien. Por sus años, revisamos si sirve para estudiar. Si no, sus piezas ayudan a reparar otro.";
  return resultado;
}

/** Resumen para dejarlo escrito en el formulario que sigue. La persona lo ve y lo puede cambiar */
export const resumenDe = (r) =>
  `Diagnóstico en línea: ${rutaDe(r).filter((id) => id !== "uso").map((id) => `${PREGUNTAS[id].corta}: ${respuestaDe(id, r)}`).join(". ")}.`;

/* ── Paso a los otros formularios ──────────────────────────────────────────── */
const EVENTO = "ud:diagnostico"; // el formulario de donación está en la misma página
const CLAVE = "ud-diagnostico"; // el de mantenimiento, en otra
const EN_DONACION = { [PORTATIL]: "Portátiles", escritorio: "Computadores de escritorio", todo: "Todo en uno" };

export const pasarADonacion = (r) =>
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: { cantidades: { [EN_DONACION[r.equipo]]: 1 }, indicaciones: resumenDe(r) } }));

export function alPasarADonacion(fn) {
  const oir = (e) => fn(e.detail);
  window.addEventListener(EVENTO, oir);
  return () => window.removeEventListener(EVENTO, oir);
}

export function pasarAMantenimiento(r, servicio) {
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify({ servicio, dano: servicio === "dano" ? resumenDe(r) : "" }));
  } catch {} // sin almacenamiento, el formulario empieza vacío
}

/** Lo lee una sola vez */
export function recibirEnMantenimiento() {
  try {
    const guardado = JSON.parse(sessionStorage.getItem(CLAVE));
    sessionStorage.removeItem(CLAVE);
    return guardado;
  } catch {
    return null;
  }
}
