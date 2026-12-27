import { Asap, Patua_One } from "next/font/google";
import { preload } from "react-dom";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import SmoothScroll from "@/components/SmoothScroll/SmoothScroll";
import { LOGO, SITIO } from "@/lib/blog/config";
import "./cursors.css";
import "./globals.css";

// Asap es una fuente variable: incluye todos los pesos (100–900) sin listarlos
const asap = Asap({
  subsets: ["latin"],
  variable: "--font-asap",
  display: "swap",
});

const patua = Patua_One({
  weight: "400", // obligatorio: es el único que existe
  subsets: ["latin"], // incluye ñ, tildes y ¿ ¡
  variable: "--font-patua",
  display: "swap",
});

// Cursores personalizados: se piden junto con el HTML, antes de que cargue el CSS
const CURSORS = ["cursor-default", "cursor-pointer", "cursor-text"];

/* ── Lo que leen Google, las IA y las redes ──────────────────────
   Una página con su propio "metadata" (blog, reparación…) reemplaza el título y la descripción */
const TITULO = "Donar computadores para los niños en Bogotá | Unión Digital";
const DESCRIPCION =
  "Donar computadores para los niños es fácil: funcionen o no, los recogemos gratis en Bogotá y Soacha, los reparamos y los entregamos a estudiantes.";

/* Foto que sale al compartir el enlace por WhatsApp o redes */
const FOTO = {
  url: "/photos/donacioncomputadorescolegios.jpeg",
  alt: "Estudiantes de un colegio usando computadores donados",
};

export const metadata = {
  metadataBase: new URL(SITIO),
  title: TITULO,
  description: DESCRIPCION,
  alternates: { canonical: "./" }, // cada página se señala a sí misma, no al inicio
  openGraph: { type: "website", locale: "es_CO", siteName: "Unión Digital", url: "./", title: TITULO, description: DESCRIPCION, images: [FOTO] },
  twitter: { card: "summary_large_image", title: TITULO, description: DESCRIPCION, images: [FOTO] },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  icons: {
    icon: "/icons/uniondigitalicon.ico",
  },
};

/* Quién es la fundación: la ficha que leen los buscadores */
const FUNDACION = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "NGO",
      "@id": `${SITIO}/#fundacion`,
      name: "Unión Digital",
      legalName: "Fundación Ambiental Reciclando Unidos",
      taxID: "901.930.206",
      url: SITIO,
      logo: SITIO + LOGO,
      email: "hola@uniondigital.org",
      description: DESCRIPCION,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Cl. 28b #7D 04",
        addressLocality: "Soacha",
        addressRegion: "Cundinamarca",
        addressCountry: "CO",
      },
      areaServed: ["Bogotá", "Soacha", "Cundinamarca", "Cali"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITIO}/#sitio`,
      name: "Unión Digital",
      url: SITIO,
      inLanguage: "es-CO",
      publisher: { "@id": `${SITIO}/#fundacion` },
    },
  ],
};

export default function RootLayout({ children }) {
  CURSORS.forEach((c) =>
    preload(encodeURI(`/assets/Cursor SVG/${c}.svg`), { as: "image" })
  );

  return (
    <html lang="es" className={`${asap.variable} ${patua.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans [&.is-transitioning]:pointer-events-none!">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FUNDACION) }} />
        <SmoothScroll />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}