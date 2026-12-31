/* Videos alojados en ImageKit. El endpoint es público: aquí nunca va la private key */
const BASE = (process.env.NEXT_PUBLIC_IMAGEKIT_URL ?? "https://ik.imagekit.io/6sjvcejgk").replace(/\/+$/, "");
const CARPETA = "uniondigital";

/* Un solo ancho para las portadas: cada variante distinta gasta cuota de procesamiento */
const ANCHO = 720;

const ruta = (archivo) => `${BASE}/${CARPETA}/${encodeURIComponent(archivo)}`;

/* El archivo original: ya viene comprimido y con la transformación de ImageKit pesaba el triple */
export const videoIK = (archivo) => ruta(archivo);

/* Portada: un cuadro que ImageKit saca del mismo video. segundo: de qué momento (sin él, el primero) */
export const posterIK = (archivo, segundo) => `${ruta(archivo)}/ik-thumbnail.jpg?tr=w-${ANCHO}${segundo ? `,so-${segundo}` : ""}`;