"use client";

import { useEffect, useState } from "react";
import { MAX_FOTOS, PESO_MAXIMO, prepararFoto } from "@/lib/donacion";

/* Formulario — piezas que comparten los formularios por pasos: donación y servicio técnico.
   prefijo: el inicio del id de cada campo ("don-nombre", "rep-nombre") */

const CAMARA = [
  "M8 20C12 19.6 16 19.8 20 19.6L25 12H39L44 19.6C48 19.8 52 19.6 56 20C57.4 20.2 58 21 58 22.4L57.6 49C57.6 50.6 57 51.2 55.4 51.2L8.6 51.6C7 51.6 6.4 50.8 6.4 49.4L6 22.4C6 21 6.6 20.2 8 20Z",
  "M32 25C38 25 42.4 29.4 42.4 35C42.4 40.8 38 45 32 45C26 45 21.6 40.8 21.6 35C21.6 29.4 26 25 32 25Z",
];
export const FOCO = "has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-enlace";
export const CAMPO = "mt-2 block w-full rounded-none! border-3! border-negro! bg-lienzo px-4! py-3! text-base! text-negro shadow-dura-3 transition-shadow duration-200 focus:shadow-dura-6";
export const ETIQUETA = "text-lg leading-snug font-bold";
export const AYUDA = "text-[0.95rem] leading-snug";
export const CHECK = `bg-center bg-no-repeat checked:bg-cian checked:bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='18'%20height='18'%20fill='none'%20stroke='%23000'%20stroke-width='3.5'%3E%3Cpath%20d='m2%209%205%205%209-11'/%3E%3C/svg%3E")]`;

export function Icono({ paths, className = "size-8" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" className={`shrink-0 overflow-visible ${className}`}>
      {paths.map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

/* Opción (checkbox o radio): se llena de color al elegirla */
export function Opcion({ type, name, label, checked, onChange, paths, className = "" }) {
  return (
    <label className={`relative flex min-h-13 items-center gap-3 border-3 border-negro px-4 py-2 leading-tight font-semibold transition-[box-shadow,translate] duration-150 ${checked ? "translate-0.75 bg-cian" : "bg-lienzo shadow-dura-3 hover:bg-amarillo"} ${FOCO} ${className}`}>
      <input type={type} name={name} checked={checked} onChange={onChange} className="absolute inset-0 size-full opacity-0" />
      {paths && <Icono paths={paths} />}
      <span>{label}</span>
    </label>
  );
}

export function MensajeError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-3 w-fit border-3 border-negro bg-chicle px-3 py-1 text-[0.95rem] leading-snug font-bold">
      {children}
    </p>
  );
}

export function Campo({ prefijo = "don", campo, label, ayuda, datos, errores, set, ...props }) {
  const id = `${prefijo}-${campo}`;
  const error = errores[campo];
  return (
    <div>
      <label htmlFor={id} className={ETIQUETA}>{label}</label>
      <input
        id={id}
        value={datos[campo]}
        onChange={(e) => set({ [campo]: e.target.value })}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={CAMPO}
        {...props}
      />
      {ayuda && !error && <p className={`mt-2 ${AYUDA}`}>{ayuda}</p>}
      <MensajeError id={`${id}-error`}>{error}</MensajeError>
    </div>
  );
}

/* ── Paso de las fotos ─────────────────────────────────────────────────────── */
function Miniatura({ foto, numero, onQuitar }) {
  const [vista, setVista] = useState("");

  useEffect(() => {
    if (!foto.vista) return;
    const url = URL.createObjectURL(foto.blob);
    setVista(url);
    return () => URL.revokeObjectURL(url);
  }, [foto]);

  return (
    <li className="relative aspect-square">
      <div className="flex size-full items-center justify-center overflow-hidden border-3 border-negro bg-cemento">
        {vista ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={vista} alt={`Foto ${numero}`} className="size-full object-cover" />
        ) : (
          <span className="p-1 text-center text-[0.8rem] break-all">{foto.nombre}</span>
        )}
      </div>
      <button
        type="button"
        onClick={onQuitar}
        aria-label={`Quitar foto ${numero}`}
        className="absolute -top-2 -right-2 flex size-9 items-center justify-center border-3 border-negro bg-lienzo font-bold hover:bg-chicle"
      >
        <span aria-hidden="true">✕</span>
      </button>
    </li>
  );
}

export function PasoFotos({ prefijo = "don", nombre = "Fotos de los equipos", fotos, error, set, setErrores }) {
  const [preparando, setPreparando] = useState(false);
  const lleno = fotos.length >= MAX_FOTOS;

  const onChange = async (e) => {
    const archivos = [...e.target.files];
    e.target.value = ""; // permite elegir de nuevo la misma foto
    if (!archivos.length) return;
    setPreparando(true);
    const nuevas = [...fotos];
    let problema = "";
    for (const archivo of archivos) {
      if (nuevas.length >= MAX_FOTOS) {
        problema = `Puedes subir hasta ${MAX_FOTOS} fotos.`;
        break;
      }
      try {
        const foto = await prepararFoto(archivo);
        const peso = nuevas.reduce((t, f) => t + f.blob.size, foto.blob.size);
        if (peso > PESO_MAXIMO) problema = "Las fotos pesan demasiado juntas. Quita alguna para agregar otra.";
        else nuevas.push(foto);
      } catch (err) {
        problema = err.message;
      }
    }
    set({ fotos: nuevas });
    if (problema) setErrores({ fotos: problema });
    setPreparando(false);
  };

  return (
    <div>
      {fotos.length > 0 && (
        <ul className="mb-4 grid grid-cols-3 gap-4 pt-2 pr-2 @md:grid-cols-5">
          {fotos.map((foto, i) => (
            <Miniatura
              key={`${foto.nombre}-${foto.blob.size}-${i}`}
              foto={foto}
              numero={i + 1}
              onQuitar={() => !preparando && set({ fotos: fotos.filter((_, j) => j !== i) })}
            />
          ))}
        </ul>
      )}

      {!lleno && (
        <label className={`relative flex flex-col items-center justify-center gap-2 border-3 border-dashed border-negro p-5 text-center hover:bg-amarillo ${fotos.length ? "min-h-32" : "min-h-56"} ${FOCO}`}>
          {/* Sin "capture": iPhone y Android ofrecen cámara, galería o archivos */}
          <input
            id={`${prefijo}-fotos`}
            type="file"
            multiple
            accept="image/*,.heic,.heif"
            onChange={onChange}
            disabled={preparando}
            aria-label={nombre}
            className="absolute inset-0 size-full opacity-0"
          />
          <Icono paths={CAMARA} className={fotos.length ? "size-10" : "size-16"} />
          <span className="text-lg font-bold">
            {preparando ? "Preparando tus fotos…" : fotos.length ? "Agregar más fotos" : "Toma o elige fotos"}
          </span>
          {!fotos.length && !preparando && <span>Hasta {MAX_FOTOS}, de cualquier tamaño y formato de imagen.</span>}
        </label>
      )}
      <p role="status" className="mt-2 font-semibold empty:hidden">
        {fotos.length ? `${fotos.length} de ${MAX_FOTOS} fotos listas` : ""}
      </p>
      <MensajeError id={`${prefijo}-fotos-error`}>{error}</MensajeError>
    </div>
  );
}
