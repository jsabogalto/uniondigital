"use client";

import { useActionState } from "react";
import Link from "next/link";
import { enviarMensaje } from "@/app/actions/mensaje";
import Boton from "@/components/ui/Boton";
import Seccion from "@/components/ui/Seccion";
import Tarjeta from "@/components/ui/Tarjeta";
import Titulo from "@/components/ui/Titulo";
import { FUNDACION, MOTIVOS, enlaceWhatsApp } from "@/lib/sitio";
import { CompuViajero } from "@/components/Inicio/Compu";

/* Mensaje — para aliados, voluntarios y colegios; quien quiere donar sube al formulario de donación. Valida el servidor; si algo falla, se conserva lo escrito */

const NOTAS = [
  { titulo: "Dona tu equipo", texto: "Lo recogemos gratis", href: "#donar", estilo: "-rotate-3 [--nota:var(--color-cian)]" },
  { titulo: "WhatsApp", texto: "313 541 0348", href: enlaceWhatsApp("Hola, Unión Digital. Quiero más información."), estilo: "rotate-1 [--nota:var(--color-amarillo)]" },
  { titulo: "Correo", texto: FUNDACION.correo, href: `mailto:${FUNDACION.correo}`, estilo: "-rotate-1 [--nota:var(--color-chicle)]" },
];

const CAMPO =
  "mt-2 block w-full rounded-none! border-3! border-negro! bg-lienzo px-4! py-3.5! text-base! text-negro shadow-dura-3 transition-shadow duration-200 focus:shadow-dura-6";
const ERROR = "mt-3 w-fit border-3 border-negro bg-chicle px-3 py-1 text-[0.95rem] font-bold";

function Campo({ nombre, label, error, children }) {
  return (
    <div>
      <label htmlFor={`msj-${nombre}`} className="text-lg font-bold">{label}</label>
      {children({ id: `msj-${nombre}`, name: nombre, className: CAMPO, "aria-invalid": Boolean(error), "aria-describedby": error ? `msj-${nombre}-error` : undefined })}
      {error && <p id={`msj-${nombre}-error`} className={ERROR}>{error}</p>}
    </div>
  );
}

export default function Mensaje() {
  const [estado, enviar, enviando] = useActionState(enviarMensaje, {});
  const { ok, errores = {}, valores = {}, fallo } = estado;

  return (
    <Seccion id="mensaje" titulo="Escríbenos">
      <p className="mx-auto mt-8 max-w-[22ch] text-ud-h2 font-bold text-balance sm:max-w-none sm:text-center">¿Quieres ayudar de otra forma?</p>
      <p className="mx-auto mt-3 max-w-[40rem] text-ud-cuerpo text-pretty sm:text-center">Escríbenos si quieres ser aliado o voluntario, o si tu colegio necesita equipos.</p>

      <ul className="mx-auto mt-10 grid max-w-[60rem] gap-7 px-2 sm:grid-cols-3">
        {NOTAS.map(({ titulo, texto, href, estilo }) => (
          <li key={titulo} className={`relative transition-transform duration-200 ease-out hover:rotate-0 ${estilo}`}>
            <span aria-hidden="true" className="cinta -top-4 right-3 w-20 rotate-[14deg] [--cinta:var(--color-cemento)]" />
            <Link href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })} className="oprimible flex min-h-32 flex-col items-center justify-center border-3 border-negro bg-(--nota) px-3 py-5 text-center shadow-dura-6 [--caida:6px] sm:min-h-44">
              <span className="font-nota text-[2.25rem] leading-none font-bold">{titulo}</span>
              <span className="mt-2 font-semibold">{texto}</span>
            </Link>
          </li>
        ))}
      </ul>

      <Tarjeta grande className="mx-auto mt-12 max-w-[60rem] p-5 sm:p-8 lg:p-10">
          {ok ? (
            <div role="status" className="flex h-full min-h-64 flex-col justify-center">
              <CompuViajero etapa={3} className="mb-6 w-36" />
              <Titulo nivel="h3" className="text-[2rem]">Recibimos tu mensaje</Titulo>
              <p className="mt-2 text-ud-cuerpo">Te responderemos al correo que nos dejaste.</p>
            </div>
          ) : (
            <form action={enviar} noValidate className="grid gap-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <Campo nombre="nombre" label="Tu nombre" error={errores.nombre}>
                  {(p) => <input {...p} type="text" autoComplete="name" maxLength={80} required defaultValue={valores.nombre} />}
                </Campo>
                <Campo nombre="correo" label="Tu correo" error={errores.correo}>
                  {(p) => <input {...p} type="email" autoComplete="email" maxLength={120} required defaultValue={valores.correo} />}
                </Campo>
              </div>
              <Campo nombre="motivo" label="¿Por qué nos escribes?" error={errores.motivo}>
                {(p) => (
                  <select {...p} className={`${p.className} appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='18'%20height='18'%20fill='none'%20stroke='%23000'%20stroke-width='3'%3E%3Cpath%20d='m3%206%206%206%206-6'/%3E%3C/svg%3E")] bg-[position:right_1rem_center] bg-no-repeat pr-12!`} key={valores.motivo} defaultValue={valores.motivo ?? MOTIVOS[0]}>
                    {MOTIVOS.map((m) => <option key={m}>{m}</option>)}
                  </select>
                )}
              </Campo>
              <Campo nombre="mensaje" label="Tu mensaje" error={errores.mensaje}>
                {(p) => <textarea {...p} rows={5} maxLength={1500} required defaultValue={valores.mensaje} />}
              </Campo>
              {/* Trampa para bots: las personas no la ven */}
              <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[999rem]" />
              <div>
                <label className="flex items-start gap-3 leading-snug">
                  <input type="checkbox" name="autorizo" value="si" defaultChecked={valores.autorizo === "si"} aria-describedby={errores.autorizo ? "msj-autorizo-error" : undefined} className={`size-7 shrink-0 appearance-none border-3 border-negro bg-lienzo bg-center bg-no-repeat checked:bg-cian checked:bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='18'%20height='18'%20fill='none'%20stroke='%23000'%20stroke-width='3.5'%3E%3Cpath%20d='m2%209%205%205%209-11'/%3E%3C/svg%3E")]`} />
                  Autorizo a la fundación a usar estos datos para responderme.
                </label>
                {errores.autorizo && <p id="msj-autorizo-error" className={ERROR}>{errores.autorizo}</p>}
              </div>
              <div>
                <Boton type="submit" disabled={enviando} className="w-full sm:w-auto">{enviando ? "Enviando…" : "Enviar mensaje"}</Boton>
                {fallo && <p role="alert" className={`${ERROR} text-pretty`}>{fallo}</p>}
              </div>
            </form>
          )}
      </Tarjeta>
    </Seccion>
  );
}
