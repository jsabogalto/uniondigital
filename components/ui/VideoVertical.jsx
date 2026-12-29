"use client";

import { useEffect, useRef } from "react";
import { posterIK, videoIK } from "@/lib/imagekit";

/* VideoVertical — video en su marco de color. Solo carga cuando cerca es true y solo suena si alguien lo pone.
   video: nombre del archivo en la carpeta "uniondigital" de ImageKit */
export default function VideoVertical({ titulo, video, className = "", cerca, activo, onCambio }) {
  const ref = useRef(null);

  useEffect(() => {
    if (activo) ref.current.play().catch(() => {}); // el navegador puede impedirlo
    else ref.current.pause();
  }, [activo]);

  return (
    <div className={`border-3 border-negro p-3 shadow-dura-6 ${className}`}>
      <div className="relative aspect-[9/16] overflow-clip border-3 border-negro bg-negro">
        <video
          ref={ref}
          src={cerca ? videoIK(video) : undefined}
          poster={cerca ? posterIK(video) : undefined}
          aria-label={`Video: ${titulo}`}
          preload="none"
          playsInline
          controls={activo}
          onEnded={() => onCambio(false)}
          className="size-full object-cover"
        />
        {!activo && (
          <button type="button" onClick={() => onCambio(true)} aria-label={`Ver el video de ${titulo}`} className="group absolute inset-0 flex items-end p-3">
            <span className="flex min-h-12 items-center gap-2.5 rounded-[6px] border-3 border-negro bg-lienzo px-4 font-bold shadow-dura-3 group-hover:bg-amarillo">
              <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4"><path d="M3 1l15 9-15 9z" /></svg>
              Ver video
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
