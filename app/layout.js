import { Asap, Caveat, Patua_One, Space_Grotesk, Space_Mono } from "next/font/google";
import Navbar from "@/components/Navbar/NavBarra";
import Footer from "@/components/Footer/Pie";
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

// Guía nueva: Space Grotesk para todo, Space Mono para etiquetas técnicas y Caveat para anotaciones
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const mono = Space_Mono({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-space-mono", display: "swap", preload: false });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", display: "swap", preload: false });

/* ── Lo que leen Google, las IA y las redes ──────────────────────
   Una página con su propio "metadata" (blog, reparación…) reemplaza el título y la descripción.
   Si además define "openGraph", reemplaza TODO el de aquí: debe incluir su propia imagen */
const TITULO = "Unión Digital: tecnología que pasa de mano en mano";
const DESCRIPCION =
  "Unión Digital repara computadores y enseña tecnología a niños y colegios de Bogotá, Soacha y Cundinamarca.";
/* Foto que sale al compartir el enlace por WhatsApp o redes */
const FOTO = {
  url: "/og/inicio.png",
  alt: "Unión Digital: tecnología que pasa de mano en mano",
};

export const metadata = {
  metadataBase: new URL(SITIO),
  title: TITULO,
  description: DESCRIPCION,
  alternates: { canonical: "./" }, // cada página se señala a sí misma, no al inicio
  openGraph: { type: "website", locale: "es_CO", siteName: "Unión Digital", url: "./", title: TITULO, description: DESCRIPCION, images: [FOTO] },
  // Sin título, descripción ni foto: Next los toma del openGraph de cada página
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  // Verificación de Google Search Console: no la borres o se pierde el acceso
  verification: { google: "G0vVXgq-n4tgjzcYEXfkuI4NAHXCVXCpT0rG7jTb3uY" },
  // El icono de la pestaña y de Google sale solo de app/favicon.ico y app/apple-icon.png: no lo declares aquí,
  // quedaría repetido. No cambies su ruta: Google tarda días o semanas en volver a leerlo
};

/* Quién es la fundación: la ficha que leen los buscadores */
const FUNDACION = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "NGO",
      "@id": `${SITIO}/#organizacion`,
      name: "Unión Digital",
      legalName: "Fundación Ambiental Reciclando Unidos",
      taxID: "901.930.206",
      url: SITIO,
      logo: SITIO + LOGO,
      email: "hola@uniondigital.org",
      telephone: "+573135410348",
      description: DESCRIPCION,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Cl. 28b #7D 04",
        addressLocality: "Soacha",
        addressRegion: "Cundinamarca",
        addressCountry: "CO",
      },
      areaServed: ["Bogotá", "Soacha", "Cundinamarca", "Cali"],
      // Perfiles oficiales: los mismos que enlaza el sitio
      sameAs: [
        "https://www.instagram.com/fundacionuniondigital",
        "https://www.linkedin.com/company/fundaci%C3%B3n-reciclando-unidos/",
        "https://www.tiktok.com/@reciclandounidos",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITIO}/#sitio`,
      name: "Unión Digital",
      url: SITIO,
      inLanguage: "es-CO",
      publisher: { "@id": `${SITIO}/#organizacion` },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="es-CO" className={`${asap.variable} ${patua.variable} ${grotesk.variable} ${mono.variable} ${caveat.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans [&.is-transitioning]:pointer-events-none!">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FUNDACION) }} />
        <SmoothScroll />
        {/* En las páginas ya rediseñadas, todo queda dentro de una hoja con marco (ver .hoja en globals.css) */}
        <div className="hoja flex flex-1 flex-col">
          <Navbar />
          {children}
          <Footer />
        </div>
      </body>
    </html>
  );
}