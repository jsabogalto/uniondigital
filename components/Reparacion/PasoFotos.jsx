"use client";

import { useEffect, useState } from "react";
import CajaDibujada from "@/components/CajaDibujada/CajaDibujada";
import { MAX_FOTOS, PESO_MAXIMO, prepararFoto } from "@/lib/donacion";
import { COLORS } from "@/lib/tokens";

/* Fotos del computador en una cuadrícula baja: la casilla para agregar va al final */

const CAMARA = [
  "M8 20C12 19.6 16 19.8 20 19.6L25 12H39L44 19.6C48 19.8 52 19.6 56 20C57.4 20.2 58 21 58 22.4L57.6 49C57.6 50.6 57 51.2 55.4 51.2L8.6 51.6C7 51.6 6.4 50.8 6.4 49.4L6 22.4C6 21 6.6 20.2 8 20Z",
  "M32 25C38 25 42.4 29.4 42.4 35C42.4 40.8 38 45 32 45C26 45 21.6 40.8 21.6 35C21.6 29.4 26 25 32 25Z",
];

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
      <div className="flex size-full items-center justify-center overflow-hidden rounded-input border-[1.5px] border-tinta bg-perla">
        {vista ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={vista} alt={`Foto ${numero}`} className="size-full object-cover" />
        ) : (
          <span className="text-caption p-1 text-center break-all">{foto.nombre}</span>
        )}
      </div>
      <button
        type="button"
        onClick={onQuitar}
        aria-label={`Quitar foto ${numero}`}
        className="absolute -top-1.5 -right-1.5 flex size-7 items-center text-sm justify-center rounded-pill border-2 border-tinta bg-blanco font-bold transition-transform duration-200 ease-press hover:scale-110 active:scale-95"
      >
        <span aria-hidden="true">✕</span>
      </button>
    </li>
  );
}

export default function PasoFotos({ fotos, set, setErrores }) {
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
      <ul className="grid grid-cols-5 gap-2.5 sm:gap-3">
        {fotos.map((foto, i) => (
          <Miniatura
            key={`${foto.nombre}-${foto.blob.size}-${i}`}
            foto={foto}
            numero={i + 1}
            onQuitar={() => !preparando && set({ fotos: fotos.filter((_, j) => j !== i) })}
          />
        ))}
        {!lleno && (
          <li className={fotos.length ? "aspect-square" : "col-span-full h-24 sm:h-28"}>
            <CajaDibujada
              as="label"
              fill={fotos.length ? COLORS.menta[50] : COLORS.sol[50]}
              strokeWidth={2.4}
              radius={18}
              seed={64}
              className="flex size-full flex-col items-center justify-center gap-1 p-1.5 text-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-tinta has-focus-visible:outline-dashed"
            >
              {/* Sin "capture": iPhone y Android ofrecen cámara, galería o archivos */}
              <input id="rep-fotos" type="file" multiple accept="image/*,.heic,.heif" onChange={onChange} disabled={preparando} aria-label="Fotos del computador" className="absolute inset-0 size-full opacity-0" />
              <svg aria-hidden="true" viewBox="0 0 64 64" className="size-9 max-h-full shrink overflow-visible">
                {CAMARA.map((d, i) => <path key={i} d={d} fill="none" stroke={COLORS.tinta} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />)}
              </svg>
              <span className={`text-small leading-tight font-semibold ${fotos.length ? "sr-only" : ""}`}>{preparando ? "Preparando…" : fotos.length ? "Otra foto" : "Toma o elige una foto"}</span>
            </CajaDibujada>
          </li>
        )}
      </ul>
      <p role="status" className="sr-only">{fotos.length ? `${fotos.length} de ${MAX_FOTOS} fotos listas` : ""}</p>
    </div>
  );
}
