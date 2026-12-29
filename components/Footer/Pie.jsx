import Link from "next/link";
import Logo from "@/components/Logo/Logo";
import { FUNDACION, REDES, RUTAS, SECCIONES, enlaceWhatsApp } from "@/lib/sitio";

/* Pie — cierre de la hoja: enlaces, contacto y datos legales, en todo el sitio */
const ENLACE = "font-semibold underline decoration-2 underline-offset-4 hover:text-enlace";
const ENLACES = [...SECCIONES, { href: RUTAS.donar, label: "Donar un computador" }, { href: RUTAS.mantenimiento, label: "Mantenimiento de computadores a domicilio" }, { href: RUTAS.blog, label: "Blog" }];

export default function Pie() {
  const { direccion: d } = FUNDACION;
  return (
    <footer className="tema-ud pb-8 font-ud text-negro">
      <div className="contenedor-ud">
        <div className="border-t-3 border-negro pt-8 lg:pt-10">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1.5fr_auto]">
            <div>
              <Logo titulo={FUNDACION.marca} className="h-auto w-full max-w-72" />
              <address className="mt-5 leading-loose not-italic">
                <a href={FUNDACION.mapa} target="_blank" rel="noopener noreferrer" className={ENLACE}>{d.calle}, {d.ciudad}</a>
                <br />
                <a href={`mailto:${FUNDACION.correo}`} className={ENLACE}>{FUNDACION.correo}</a>
                <br />
                <a href={enlaceWhatsApp("Hola, Unión Digital. Quiero más información.")} target="_blank" rel="noopener noreferrer" className={ENLACE}>WhatsApp 313 541 0348</a>
              </address>
            </div>
            <nav aria-label="Pie de página">
              <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {ENLACES.map(({ href, label }) => <li key={href}><Link href={href} className={ENLACE}>{label}</Link></li>)}
              </ul>
            </nav>
            <ul className="flex flex-wrap gap-x-6 gap-y-3 lg:flex-col">
              {REDES.map(({ href, label }) => <li key={href}><a href={href} target="_blank" rel="noopener noreferrer" className={ENLACE}>{label}</a></li>)}
            </ul>
          </div>
          <p className="mt-8 border-t-3 border-negro pt-5 text-[0.9rem] leading-relaxed text-pretty">
            {FUNDACION.marca} es un programa de la {FUNDACION.nombre}, NIT {FUNDACION.nit}. Entidad del Régimen Tributario Especial, resolución DIAN {FUNDACION.resolucion}.
          </p>
        </div>
      </div>
    </footer>
  );
}
