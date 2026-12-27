"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import DonateButton from "@/components/DonateButton/DonateButton";
import FormularioDonacion from "@/components/FormularioDonacion/FormularioDonacion";
import { posterIK, videoIK } from "@/lib/imagekit";
import { PRESETS } from "@/lib/tokens";

/* ─────────────────────────────────────────────────────────────────────────────
   Hero (inicio) — pensado para donar rápido:

   PC       título + video + etiquetas | formulario: mismo ancho que los demás
            componentes, y el contenido se ajusta al alto de la pantalla (svh)
   Celular  título + botón, video junto a las etiquetas y enseguida el formulario

   Las etiquetas cuentan qué pasa con el computador. El video brota como burbuja
   y ellas aparecen después, una por una.
───────────────────────────────────────────────────────────────────────────── */

/* ── Contenido ─────────────────────────────────────────────────────────────── */
const VIDEO = {
  archivo: "donaciondecomputadoresmanuelabeltran.mp4", // ← video 9:16, en la carpeta "uniondigital" de ImageKit
  label: "Así restauramos un computador antes de donarlo",
};

const PASOS = [
  { titulo: "Lo recogemos", texto: "Gratis, en tu casa u oficina.", color: "bg-sol-200" },
  { titulo: "Lo reparamos", texto: "No importa si no funciona.", color: "bg-cielo-200" },
  { titulo: "Lo entregamos", texto: "A un estudiante o un colegio.", color: "bg-rosa-200" },
  { titulo: "Te certificamos", texto: "Recibes tu certificado de donación.", color: "bg-menta-200" },
];

/* Largo de cada trazo y de cada espacio del borde: los mismos de DonarInfo y CtaBanner */
const CORTES = "31 13 28 15 33 12 36 14 30 13 25 12 34 15";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const conMovimiento = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* PC: alto de la pantalla menos el navbar y los márgenes */
const ALTO = "min(calc(100svh - var(--nav-h) - 4rem), 50rem)";

/* PC: el formulario también crece con la pantalla. ".grid>button" son las dos teclas
   de la primera pregunta (donación personal y empresarial) */
const FORMULARIO_PC =
  "lg:[&_h2]:text-[clamp(1.75rem,min(2.6vw,5svh),2.375rem)] lg:[&_.text-lead]:text-[clamp(1rem,min(1.4vw,2.5svh),1.25rem)] " +
  "lg:[&_.grid>button]:py-[clamp(1.25rem,calc(24svh-7.3rem),6.5rem)] lg:[&_.grid>button_svg.shrink-0]:size-[clamp(4.5rem,min(9vw,16svh),9.5rem)] " +
  "lg:[&_.grid>button_.font-titulo]:text-[clamp(1.125rem,min(1.6vw,3svh),1.375rem)] " +
  "lg:[&_input[id^=don-]]:py-[clamp(0.6rem,1.7svh,1.1rem)] lg:[&_input[id^=don-]]:text-[clamp(1rem,min(1.05vw,2svh),1.125rem)] " +
  "lg:[&_label[for^=don-]]:text-[clamp(0.875rem,min(0.95vw,1.8svh),1rem)]";

const CONTROL =
  "flex size-11 items-center justify-center rounded-pill border-2 border-tinta bg-blanco text-tinta transition-[scale,background-color,color] duration-200 ease-press hover:bg-tinta hover:text-blanco active:scale-95";

/* Etiqueta de color con una frase corta. Tiembla con el cursor encima, como en el menú y el footer */
function Paso({ titulo, texto, color }) {
  const ref = useRef(null);
  const entrar = (e) => {
    if (e.pointerType !== "mouse" || !conMovimiento()) return;
    gsap.fromTo(ref.current, { rotation: 0 }, { rotation: 3, duration: 0.17, repeat: -1, yoyo: true, ease: "steps(1)", overwrite: true });
  };
  const salir = () => gsap.to(ref.current, { rotation: 0, duration: 0.3, ease: "power2.out", overwrite: true });
  useEffect(() => () => gsap.killTweensOf(ref.current), []);

  return (
    <li data-paso onPointerEnter={entrar} onPointerLeave={salir} className="motion-safe:invisible">
      <strong ref={ref} className={`block w-fit rounded-2xl rounded-bl-none px-3 py-1.5 font-titulo text-lg leading-tight font-normal whitespace-nowrap max-[22rem]:px-2 max-[22rem]:text-base sm:text-xl lg:text-[clamp(1.125rem,min(1.45vw,2.8svh),1.4375rem)] ${color}`}>
        {titulo}
      </strong>
      <span className="mt-1.5 block text-base leading-tight font-medium text-pretty sm:text-lg sm:leading-snug lg:text-[clamp(1rem,min(1.2vw,2.3svh),1.1875rem)] lg:leading-tight">{texto}</span>
    </li>
  );
}

export default function Hero({ video = VIDEO, pasos = PASOS }) {
  const rootRef = useRef(null);
  const videoRef = useRef(null);
  const pausadoRef = useRef(false); // el visitante pausó a mano

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  /* ── Entrada: el video brota y las etiquetas lo siguen ── */
  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia(rootRef.current);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo("[data-burbuja]", PRESETS.pop.from, { ...PRESETS.pop.to, delay: 0.1 });
      gsap.fromTo(
        "[data-paso]",
        { autoAlpha: 0, scale: 0.4, y: 16, transformOrigin: "0% 50%" },
        { autoAlpha: 1, scale: 1, y: 0, duration: 0.6, ease: "back.out(1.8)", stagger: 0.14, delay: 0.45 }
      );
    });
    return () => mm.revert();
  }, []);

  /* ── Video: se reproduce solo si está en pantalla, y nunca si el visitante lo pausó ── */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true; // requisito de los navegadores para reproducir solo
    if (!conMovimiento()) pausadoRef.current = true;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !pausadoRef.current) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.2 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    pausadoRef.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  return (
    <div
      ref={rootRef}
      style={{ "--alto": ALTO }}
      className="container-site grid gap-8 overflow-x-clip pt-3 pb-12 text-tinta md:pb-16 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1fr)] lg:items-start lg:gap-10 lg:pb-8"
    >
      {/* ── Título, video y qué pasa con el computador. En PC acompaña mientras se llena el formulario ── */}
      <section aria-labelledby="hero-titulo" className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:flex lg:h-(--alto) lg:min-h-[28rem] lg:flex-col">
        <h1 id="hero-titulo" className="text-display text-4xl text-balance sm:text-5xl lg:text-[clamp(2.125rem,min(3.3vw,5.95svh),3.5rem)]">
          Donar computadores para niños en Bogotá
        </h1>
        <p className="text-lead mt-3 leading-snug font-medium text-pretty lg:text-[clamp(1.125rem,min(1.45vw,2.6svh),1.375rem)]">
          El computador que ya no usas puede ser el primero de un estudiante.
        </p>

        {/* En PC el formulario ya está al lado: el botón solo hace falta en celular y tableta */}
        <DonateButton href="#donar" label="Donar mi computador" size="sm" fill="#1a1a1a" color="#fff" className="mt-4 w-[calc(100%-6px)] text-lg! sm:w-auto lg:hidden" />

        <div className="mt-5 grid grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-8 lg:flex lg:min-h-0 lg:flex-1 lg:items-stretch lg:gap-5 lg:[container-type:size]">
          <div data-burbuja className="relative aspect-[9/16] motion-safe:invisible lg:w-[min(56cqw,56.25cqh)] lg:shrink-0 lg:self-center">
            <div className="absolute inset-2 overflow-hidden rounded-[1.25rem] bg-tinta md:inset-2.5 md:rounded-[1.5rem]">
              <video
                ref={videoRef}
                src={videoIK(video.archivo)}
                poster={posterIK(video.archivo)}
                aria-label={video.label}
                muted
                loop
                playsInline
                preload="metadata"
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                className="size-full object-cover"
              />
            </div>
            {/* Borde de línea cortada */}
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0.5 size-[calc(100%-4px)] overflow-visible">
              <rect width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeDasharray={CORTES} className="[rx:26px] md:[rx:32px]" />
            </svg>

            {/* Arriba, para no tapar los subtítulos */}
            <div className="absolute top-[5%] left-[9%] flex gap-2">
              <button type="button" onClick={togglePlay} aria-label={playing ? "Pausar video" : "Reproducir video"} className={CONTROL}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-5">
                  <path d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5l11 7-11 7z"} />
                </svg>
              </button>
              <button type="button" onClick={toggleSound} aria-label={muted ? "Activar sonido" : "Silenciar"} className={CONTROL}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="size-5">
                  <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
                  <path d={muted ? "M16 9.5l5 5M21 9.5l-5 5" : "M15.5 9a4.2 4.2 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"} />
                </svg>
              </button>
            </div>
          </div>

          <ol aria-label="Qué pasa con tu computador" className="grid gap-3.5 sm:max-lg:grid-cols-2 sm:max-lg:gap-8 lg:min-w-0 lg:flex-1 lg:content-evenly lg:gap-2">
            {pasos.map((paso) => <Paso key={paso.titulo} {...paso} />)}
          </ol>
        </div>
      </section>

      {/* ── Formulario ── */}
      <section id="donar" aria-labelledby="donar-titulo" className="scroll-mt-3 rounded-card bg-sol-200 p-2.5 md:scroll-mt-10 md:rounded-panel md:p-3 lg:flex lg:min-h-(--alto) lg:flex-col">
        <div className={`rounded-[1.1rem] bg-blanco px-4 py-6 sm:p-8 md:rounded-[1.9rem] lg:flex lg:flex-1 lg:items-center lg:px-7 lg:py-5 ${FORMULARIO_PC}`}>
          <FormularioDonacion tituloId="donar-titulo" />
        </div>
        <p className="px-4 pt-3 pb-2 text-center text-base leading-snug font-medium text-pretty">
        Recogemos a domicilio gratis en Bogotá.
        </p>
      </section>
    </div>
  );
}