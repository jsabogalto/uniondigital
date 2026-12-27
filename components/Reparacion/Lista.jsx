"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

/* ─────────────────────────────────────────────────────────────────────────────
   Lista — lista desplegable que siempre se abre debajo de su campo.
   Reemplaza a <select>, cuya lista la dibuja el navegador y en celular puede
   abrirse en otro lugar. Funciona con toque, teclado y lectores de pantalla.

   opciones: [{ valor, texto }]
───────────────────────────────────────────────────────────────────────────── */

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const sinTildes = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export default function Lista({ id, valor, opciones, onCambio, describe, className = "" }) {
  const [abierta, setAbierta] = useState(false);
  const [activa, setActiva] = useState(0); // opción señalada con el teclado o el dedo
  const cajaRef = useRef(null);
  const listaRef = useRef(null);
  const busqueda = useRef({ texto: "", hora: 0 });

  const elegida = Math.max(0, opciones.findIndex((o) => o.valor === valor));

  const abrir = () => {
    setActiva(elegida);
    setAbierta(true);
  };
  const elegir = (i) => {
    onCambio(opciones[i].valor);
    setAbierta(false);
  };

  // Se despliega de arriba hacia abajo; si no cabe en la pantalla, la página baja lo justo
  useIsoLayoutEffect(() => {
    if (!abierta) return;
    const lista = listaRef.current;
    lista.scrollIntoView({ block: "nearest", behavior: "smooth" });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animacion = gsap.fromTo(
      lista,
      { clipPath: "inset(0% 0% 100% 0%)", y: -6 },
      { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.32, ease: "power3.out", clearProps: "clipPath,transform" }
    );
    return () => animacion.revert();
  }, [abierta]);

  // Mantiene a la vista la opción señalada, sin mover la página
  useEffect(() => {
    const lista = listaRef.current;
    const opcion = lista?.children[activa];
    if (!abierta || !opcion) return;
    if (opcion.offsetTop < lista.scrollTop) lista.scrollTop = opcion.offsetTop;
    else if (opcion.offsetTop + opcion.offsetHeight > lista.scrollTop + lista.clientHeight) lista.scrollTop = opcion.offsetTop + opcion.offsetHeight - lista.clientHeight;
  }, [abierta, activa]);

  // Tocar afuera la cierra
  useEffect(() => {
    if (!abierta) return;
    const cerrar = (e) => !cajaRef.current.contains(e.target) && setAbierta(false);
    document.addEventListener("pointerdown", cerrar);
    return () => document.removeEventListener("pointerdown", cerrar);
  }, [abierta]);

  const onKeyDown = (e) => {
    const ultima = opciones.length - 1;
    const mover = { ArrowDown: Math.min(ultima, activa + 1), ArrowUp: Math.max(0, activa - 1), Home: 0, End: ultima }[e.key];
    if (mover !== undefined) {
      e.preventDefault();
      if (abierta) setActiva(mover);
      else abrir();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault(); // Enter no debe enviar el formulario
      if (abierta) elegir(activa);
      else abrir();
    } else if (e.key === "Escape" && abierta) {
      e.preventDefault();
      setAbierta(false);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Escribir "le" salta a Lenovo
      const b = busqueda.current;
      b.texto = (e.timeStamp - b.hora > 700 ? "" : b.texto) + sinTildes(e.key);
      b.hora = e.timeStamp;
      const i = opciones.findIndex((o) => sinTildes(o.texto).startsWith(b.texto));
      if (i < 0) return;
      if (!abierta) setAbierta(true);
      setActiva(i);
    }
  };

  return (
    <div ref={cajaRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={abierta}
        aria-controls={`${id}-lista`}
        aria-activedescendant={abierta ? `${id}-${activa}` : undefined}
        aria-describedby={describe}
        onClick={() => (abierta ? setAbierta(false) : abrir())}
        onKeyDown={onKeyDown}
        onBlur={() => setAbierta(false)}
        className="text-body flex min-h-11 w-full items-center justify-between gap-2 rounded-input border-[1.5px] border-tinta bg-blanco px-3 py-2 text-left"
      >
        <span className="truncate">{opciones[elegida].texto}</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className={`size-4 shrink-0 transition-transform duration-300 ${abierta ? "rotate-180" : ""}`}>
          <path d="M3.4 7.2C5.6 9.2 7.8 11.4 10 13.6C12.2 11.2 14.4 9 16.6 7" />
        </svg>
      </button>

      {abierta && (
        <ul
          ref={listaRef}
          id={`${id}-lista`}
          role="listbox"
          data-lenis-prevent
          onPointerDown={(e) => e.preventDefault()} // el foco sigue en el campo
          className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-57 scroll-mt-24 scroll-mb-3 overflow-y-auto overscroll-contain rounded-[12px] border-2 border-tinta bg-blanco"
        >
          {opciones.map((o, i) => (
            <li
              key={o.valor}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === elegida}
              onClick={() => elegir(i)}
              onPointerMove={(e) => e.pointerType === "mouse" && setActiva(i)}
              className={`text-body flex min-h-11 cursor-pointer items-center justify-between gap-1.5 px-3 py-2 leading-tight ${i === activa ? "bg-sol-200" : ""} ${i === elegida ? "font-bold" : ""}`}
            >
              {o.texto}
              {i === elegida && (
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0">
                  <path d="M3.6 10.6L8 15L16.6 5.4" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}