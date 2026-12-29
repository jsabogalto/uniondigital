import HeroBlog from "@/components/Blog/HeroBlog";
import ListaBlogs from "@/components/Blog/ListaBlogs";
import Efectos from "@/components/Inicio/Efectos";
import { Marca } from "@/components/ui/Titulo";
import { MARCA, SITIO } from "@/lib/blog/config";
import { listarPublicados } from "@/lib/blog/consultas";
import { datosDeLista } from "@/lib/blog/fabrica";

const titulo = `Blog: tecnología, educación y reciclaje | ${MARCA}`;
const descripcion =
  "Guías para cuidar o donar tu computador, reciclar equipos electrónicos y llevar tecnología a los colegios de Colombia.";
const url = `${SITIO}/blog`;
const foto = { url: "/og/inicio.png", alt: "Unión Digital: tecnología que pasa de mano en mano" };

export const metadata = {
  title: { absolute: titulo },
  description: descripcion,
  alternates: { canonical: url },
  openGraph: { type: "website", locale: "es_CO", siteName: MARCA, url, title: titulo, description: descripcion, images: [foto] },
};

export default async function BlogPage() {
  const blogs = await listarPublicados();
  const datos = datosDeLista({ tipo: "Blog", url, nombre: titulo, descripcion, blogs, migas: [{ nombre: "Blog", url }] });

  return (
    <main className="tema-ud overflow-x-clip font-ud text-base leading-[1.6] text-negro">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: datos }} />
      <HeroBlog titulo={<>Tecnología que <Marca>vuelve a servir</Marca></>} descripcion={descripcion} migas={[{ href: "/", nombre: "Inicio" }, { nombre: "Blog" }]} blogs={blogs} actual="" />
      <div className="contenedor-ud py-10 lg:py-14">
        {blogs.length ? <ListaBlogs blogs={blogs} /> : <p className="text-2xl font-semibold">Muy pronto publicaremos nuestros primeros artículos.</p>}
      </div>
      <Efectos />
    </main>
  );
}
