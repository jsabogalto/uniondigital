/* Videos alojados en ImageKit. El endpoint es público: aquí nunca va la private key */
const BASE = (process.env.NEXT_PUBLIC_IMAGEKIT_URL ?? "https://ik.imagekit.io/6sjvcejgk").replace(/\/+$/, "");
const CARPETA = "uniondigital";

/* Un solo ancho para todo el sitio: cada variante distinta gasta cuota de procesamiento */
const ANCHO = 720;

const ruta = (archivo) => `${BASE}/${CARPETA}/${encodeURIComponent(archivo)}`;

/* Video comprimido, con su audio */
export const videoIK = (archivo) => `${ruta(archivo)}?tr=w-${ANCHO},q-60`;

/* Portada: un cuadro que ImageKit saca del mismo video */
export const posterIK = (archivo) => `${ruta(archivo)}/ik-thumbnail.jpg?tr=w-${ANCHO}`;