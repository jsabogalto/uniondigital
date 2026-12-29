"use client";

import { useEffect, useRef, useState } from "react";
import { COLORS } from "@/lib/tokens";

/* ─────────────────────────────────────────────────────────────────────────────
   MapaDireccion — mapa pequeño debajo de la dirección.

   Con NEXT_PUBLIC_GOOGLE_MAPS_KEY: busca la dirección y el visitante mueve el mapa
   hasta dejar el pin en su puerta. Guarda latitud y longitud.
   Sin clave (o si Google la rechaza): muestra el punto que encuentra Google, sin ajuste.
───────────────────────────────────────────────────────────────────────────── */

const CLAVE = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;
const BOGOTA = { lat: 4.65, lng: -74.1 };

/* Carga Google Maps una sola vez, solo cuando se llega a este paso */
let carga;
function cargarMaps() {
  carga ??= new Promise((listo, error) => {
    window.__mapsListo = () => listo(window.google.maps);
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${CLAVE}&loading=async&libraries=maps,geocoding&language=es&region=CO&callback=__mapsListo`;
    s.async = true;
    s.onerror = () => {
      carga = undefined; // permite reintentar
      error(new Error("Google Maps no cargó"));
    };
    document.head.append(s);
  });
  return carga;
}

/* Espera a que el visitante deje de escribir */
function useDemorado(valor, ms) {
  const [listo, setListo] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setListo(valor), ms);
    return () => clearTimeout(t);
  }, [valor, ms]);
  return listo;
}

export default function MapaDireccion({ direccion, punto, onPunto, marco = "rounded-card border-[1.5px] border-tinta bg-cielo-100", nota = "text-small text-tinta-suave" }) {
  const [sinClave, setSinClave] = useState(!CLAVE);
  const buscada = useDemorado(direccion.trim(), 1100);
  const lista = buscada.length >= 8;

  return (
    <div className="mt-3">
      <div className={`relative h-52 overflow-hidden ${marco}`}>
        {!lista ? (
          <p className="text-small flex h-full items-center justify-center px-8 text-center">
            Escribe la dirección y aquí verás el punto en el mapa.
          </p>
        ) : sinClave ? (
          <iframe
            title="Ubicación en el mapa"
            src={`https://maps.google.com/maps?q=${encodeURIComponent(`${buscada}, Colombia`)}&z=16&hl=es&output=embed`}
            loading="lazy"
            className="size-full border-0"
          />
        ) : (
          <MapaConPin direccion={buscada} punto={punto} onPunto={onPunto} onFallo={() => setSinClave(true)} />
        )}
      </div>
      {lista && (
        <p className={`mt-2 ${nota}`}>
          {sinClave
            ? "¿El punto no es correcto? Agrega el barrio y la ciudad."
            : "Mueve el mapa hasta que el pin quede en tu puerta."}
        </p>
      )}
    </div>
  );
}

function MapaConPin({ direccion, punto, onPunto, onFallo }) {
  const cajaRef = useRef(null);
  const mapaRef = useRef(null);
  const ubicadoRef = useRef(false); // true cuando el centro ya representa la dirección
  const cbRef = useRef({ onPunto, onFallo, punto });
  const [mapa, setMapa] = useState(null);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    cbRef.current = { onPunto, onFallo, punto };
  });

  // Crear el mapa
  useEffect(() => {
    let vivo = true;
    window.gm_authFailure = () => cbRef.current.onFallo(); // Google llama esto si rechaza la clave
    cargarMaps()
      .then((maps) => {
        if (!vivo || mapaRef.current) return;
        const guardado = cbRef.current.punto;
        const m = new maps.Map(cajaRef.current, {
          center: guardado ?? BOGOTA,
          zoom: guardado ? 17 : 11,
          disableDefaultUI: true,
          zoomControl: true,
          clickableIcons: false,
          gestureHandling: "greedy", // un solo dedo en celular
        });
        m.addListener("dragstart", () => {
          ubicadoRef.current = true;
        });
        m.addListener("idle", () => {
          if (!ubicadoRef.current) return;
          const c = m.getCenter();
          cbRef.current.onPunto({ lat: Number(c.lat().toFixed(6)), lng: Number(c.lng().toFixed(6)), direccion: direccionRef.current });
        });
        mapaRef.current = m;
        setMapa(m);
      })
      .catch(() => vivo && cbRef.current.onFallo());
    return () => {
      vivo = false;
    };
  }, []);

  // Buscar la dirección cuando cambia (no si ya se ajustó el pin para esa misma)
  const direccionRef = useRef(direccion);
  useEffect(() => {
    direccionRef.current = direccion;
    if (!mapa || cbRef.current.punto?.direccion === direccion) return;
    let vigente = true;
    ubicadoRef.current = false;
    new window.google.maps.Geocoder()
      .geocode({ address: direccion, componentRestrictions: { country: "CO" } })
      .then(({ results }) => {
        if (!vigente) return;
        setAviso("");
        ubicadoRef.current = true;
        mapa.setZoom(17);
        mapa.setCenter(results[0].geometry.location);
      })
      .catch(() => vigente && setAviso("No encontramos esa dirección. Mueve el mapa hasta tu puerta."));
    return () => {
      vigente = false;
    };
  }, [mapa, direccion]);

  return (
    <>
      <div ref={cajaRef} className="size-full" />
      {/* Pin fijo en el centro: lo que se mueve es el mapa */}
      <svg
        aria-hidden="true"
        viewBox="0 0 40 52"
        className="pointer-events-none absolute top-1/2 left-1/2 h-12 -translate-x-1/2 -translate-y-full"
      >
        <path
          d="M20 50C17 42 4 32 3.4 19C3 9 10.6 2.4 20.4 2.6C30 2.8 37 9.4 36.6 19.4C36 32 23 42 20 50Z"
          fill={COLORS.rosa[200]}
          stroke={COLORS.tinta}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M20 13C24 13 26.6 15.8 26.4 19.4C26.2 23 23.4 25.4 19.8 25.2C16.2 25 13.6 22.4 13.8 18.8C14 15.4 16.6 13 20 13Z" fill={COLORS.tinta} />
      </svg>
      {aviso && <p role="status" className="text-small absolute inset-x-2 top-2 rounded-input bg-blanco px-3 py-2">{aviso}</p>}
    </>
  );
}