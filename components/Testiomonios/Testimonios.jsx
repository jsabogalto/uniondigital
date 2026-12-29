"use client";

import { useEffect, useId, useRef, useState } from "react";
import gsap from "gsap";
import DonateButton from "@/components/DonateButton/DonateButton";
import { posterIK, videoIK } from "@/lib/imagekit";

/* ─────────────────────────────────────────────────────────────────────────────
   Testimonios — dos pilas de cards que se mueven juntas: a la izquierda los videos,
   a la derecha lo que cuenta cada historia. Las flechas redondas son teclas, como
   DonateButton. Al avanzar, la primera card se desliza hacia afuera y vuelve al
   fondo de la pila; al retroceder, la última sale de abajo y queda encima.

   Solo suena y se reproduce el video de la card que está al frente.
   Puedes agregar más testimonios a la lista: el resto se acomoda solo.
───────────────────────────────────────────────────────────────────────────── */

/* video: nombre del archivo en la carpeta "uniondigital" de ImageKit */
const TESTIMONIOS = [
  
  {
    titulo: "Lina, Cali",
    texto:
      "Lina no tenía computador. Le enviamos uno hasta Cali y ahora hace en él sus trabajos de secundaria. También encontró algo que le gusta: está aprendiendo a programar con Roblox.",
    video: "donacioncomputadorescali.mp4",
    color: "var(--color-rosa-200)",
    enlace: { href: "/blog/que-hacer-con-un-computador-que-ya-no-utilizas", label: "Qué hacer con el tuyo" },
  },
  {
    titulo: "José, Cundinamarca",
    texto:
      "A José le entregamos un computador reparado, de esos que muchos dan por perdidos. Con él investiga y hace sus trabajos de secundaria.",
    video: "josedonacioncomputador.mp4",
    color: "var(--color-cielo-200)",
    enlace: { href: "/blog/reparar-o-cambiar-mi-computador-como-decidir", label: "¿Reparar o cambiar?" },
  },
  {
    titulo: "Colegio Manuela Beltrán, Soacha",
    texto:
      "La empresa Ilumno donó equipos que ya no usaba. Los reacondicionamos y 12 llegaron a la sala de informática del colegio, donde hoy los aprovechan 620 estudiantes de primaria.",
    video: "donaciondecomputadoresmanuelabeltran.mp4",
    color: "var(--color-sol-200)",
    enlace: { href: "/blog/donacion-de-computadores-para-empresas-en-colombia-beneficios-y-requisitos", label: "Cómo dona una empresa" },
  },
];

/* Lugar de cada card en su pila: 0 = al frente. x e y en píxeles, giro en grados */
const LUGAR_VIDEO = (n) => ({ x: n * 11, y: n * 5, rotation: -2.5 + n * 4.5 });
const LUGAR_TEXTO = (n) => ({ x: n * 5, y: n * 5, rotation: n * 1.7 });

const estiloInicial = (lugar, n, total) => {
  const { x, y, rotation } = lugar(n);
  return { transform: `translate(${x}px, ${y}px) rotate(${rotation}deg)`, zIndex: total - n };
};

/* Largo de cada trazo y espacio de la línea cortada, el mismo de las fotos y del CtaBanner */
const CORTES = "31 13 28 15 33 12 36 14 30 13 25 12 34 15";

/* ── Piezas ───────────────────────────────────────────────────────────────── */

/* Tecla redonda: reposa sobre su base; al oprimirla se hunde y se vuelve negra */
function Flecha({ etiqueta, atras, onClick }) {
  return (
    <button
      type="button"
      data-cursor="click"
      aria-label={etiqueta}
      onClick={onClick}
      className="group relative mr-1 mb-1.5 size-13 shrink-0 rounded-full select-none md:size-15"
    >
      <span aria-hidden="true" className="absolute inset-0 translate-x-1 translate-y-1.5 rounded-full border-[2.4px] border-tinta bg-blanco" />
      <span className="absolute inset-0 flex items-center justify-center rounded-full border-[2.4px] border-tinta bg-blanco text-tinta transition-[translate,background-color,color] duration-250 ease-[cubic-bezier(0.3,0.7,0.4,1.5)] group-hover:translate-x-1 group-hover:translate-y-1.5 group-hover:bg-tinta group-hover:text-blanco group-active:translate-x-1 group-active:translate-y-1.5 group-active:bg-tinta group-active:text-blanco group-active:duration-75">
        <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" className={`size-7 md:size-8 ${atras ? "-scale-x-100" : ""}`}>
          <path d="M5 16.6C11 15.6 19 16.4 26.6 15.8" />
          <path d="M18.4 7.6C20.6 11 23.4 13.8 27 15.8C23.6 17.8 20.4 20.8 18.6 24.6" />
        </svg>
      </span>
    </button>
  );
}

/* Botones sobre el video: reproducir y sonido */
function Control({ etiqueta, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-pill bg-blanco text-tinta transition-transform duration-200 ease-press hover:scale-110 active:scale-95"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="size-5">
        {children}
      </svg>
    </button>
  );
}

/* Card de línea cortada, rellena de color */
function LineaCortada({ relleno = "var(--color-blanco)", className = "" }) {
  return (
    <svg aria-hidden="true" className={`pointer-events-none overflow-visible text-tinta ${className}`}>
      <rect width="100%" height="100%" rx="30" fill={relleno} stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeDasharray={CORTES} />
    </svg>
  );
}

/* ── Sección ──────────────────────────────────────────────────────────────── */

export default function Testimonios({
  titulo = "Esto pasa cuando decides donar computadores",
  descripcion = "Un equipo que alguien ya no usaba hoy le sirve a Lina para aprender a programar, a José para investigar y a 620 niños de Soacha para sus clases. Estas son sus historias. La próxima puede empezar con el computador que tienes guardado.",
  testimonios = TESTIMONIOS,
  className = "",
}) {
  const total = testimonios.length;
  const id = useId();

  const zona = useRef(null); // panel blanco: decide cuándo se reproduce
  const videos = useRef([]);
  const cardsVideo = useRef([]);
  const cardsTexto = useRef([]);
  const orden = useRef(testimonios.map((_, i) => i)); // orden[0] = la que está al frente
  const linea = useRef(null); // animación en curso

  const [frente, setFrente] = useState(0);
  const [cerca, setCerca] = useState(false); // ya se acercó: empieza a cargar los videos
  const [visible, setVisible] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [sonido, setSonido] = useState(false);

  /* ── Videos ── */
  useEffect(() => {
    // Quien pidió menos movimiento le da play cuando quiera
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPausado(true);
    const cargar = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setCerca(true);
        cargar.disconnect();
      },
      { rootMargin: "600px 0px" }
    );
    const mirar = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    cargar.observe(zona.current);
    mirar.observe(zona.current);
    return () => {
      cargar.disconnect();
      mirar.disconnect();
    };
  }, []);

  useEffect(() => {
    videos.current.forEach((video, i) => {
      if (!video) return;
      video.muted = !(sonido && i === frente);
      if (i === frente && visible && !pausado) video.play().catch(() => {}); // el navegador puede impedirlo
      else video.pause();
    });
  }, [frente, visible, pausado, sonido]);

  useEffect(() => () => linea.current?.kill(), []);

  /* ── Pilas ── */
  const mover = (paso) => {
    if (total < 2) return;
    linea.current?.progress(1); // si había una en curso, la termina antes de seguir

    const antes = orden.current;
    const ahora = paso > 0 ? [...antes.slice(1), antes[0]] : [antes.at(-1), ...antes.slice(0, -1)];
    const viajera = paso > 0 ? antes[0] : antes.at(-1);
    orden.current = ahora;
    setFrente(ahora[0]);

    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tl = gsap.timeline();
    linea.current = tl;

    const pilas = [
      { cards: cardsVideo.current, lugar: LUGAR_VIDEO, salida: { xPercent: -112, rotation: -13 } },
      { cards: cardsTexto.current, lugar: LUGAR_TEXTO, salida: { xPercent: 108, rotation: 7 } },
    ];

    pilas.forEach(({ cards, lugar, salida }, p) => {
      const inicio = p * 0.07; // la descripción sigue al video con un leve retraso
      const apilar = () => ahora.forEach((i, n) => gsap.set(cards[i], { zIndex: total - n }));

      // La viajera sale, cambia de nivel cuando ya no toca la pila y vuelve a su lugar
      tl.to(cards[viajera], { ...salida, scale: 0.94, duration: 0.6, ease: "power2.inOut" }, inicio)
        .add(apilar, inicio + 0.6)
        .to(cards[viajera], { xPercent: 0, scale: 1, ...lugar(ahora.indexOf(viajera)), duration: 0.85, ease: "power3.inOut" }, inicio + 0.6);

      // Las demás avanzan o retroceden un puesto
      ahora.forEach((i, n) => {
        if (i !== viajera) tl.to(cards[i], { ...lugar(n), duration: 0.9, ease: "power2.inOut" }, inicio + 0.3 + n * 0.05);
      });
    });

    if (quieto) tl.progress(1);
  };

  return (
    <section aria-labelledby={id} className={`section-y overflow-x-clip text-tinta ${className}`}>
      <div className="container-site">
        <div className="rounded-card bg-menta-200 p-3 pt-9 sm:p-6 md:rounded-panel lg:p-8 lg:pt-14">
          <header className="mx-auto max-w-3xl px-2 text-center">
            <h2 id={id} className="text-h2 text-balance text-4xl">{titulo}</h2>
            <p className="text-lead mt-4 text-pretty">{descripcion}</p>
          </header>

          {/* ── Panel blanco con las dos pilas ── */}
          <div
            ref={zona}
            role="group"
            aria-label="Historias"
            className="mt-8 grid gap-9 rounded-card border-[2.4px] border-tinta bg-blanco px-5 pt-8 pb-10 sm:px-8 md:mt-10 md:grid-cols-[minmax(0,15.5rem)_minmax(0,1fr)] md:gap-12 md:rounded-panel lg:grid-cols-[18.5rem_minmax(0,1fr)] lg:gap-16 lg:p-12"
          >
            {/* Videos */}
            <ul className="mx-auto grid w-full max-w-[15.5rem] self-center pr-5 md:max-w-none">
              {testimonios.map((t, i) => (
                <li
                  key={t.video}
                  ref={(el) => void (cardsVideo.current[i] = el)}
                  inert={i !== frente}
                  style={estiloInicial(LUGAR_VIDEO, i, total)}
                  className="relative [grid-area:1/1] will-change-transform"
                >
                  <span aria-hidden="true" className="absolute inset-0 translate-x-1.5 translate-y-2 rounded-[1.75rem] border-[2.4px] border-tinta bg-blanco" />
                  <div className="relative rounded-[1.75rem] border-[2.4px] border-tinta p-2.5" style={{ background: t.color }}>
                    <div className="relative aspect-[9/16] overflow-hidden rounded-[1.15rem] bg-tinta">
                      <video
                        ref={(el) => void (videos.current[i] = el)}
                        src={videoIK(t.video)}
                        poster={cerca ? posterIK(t.video) : undefined}
                        aria-label={`Video: ${t.titulo}`}
                        preload={cerca ? "metadata" : "none"}
                        muted
                        loop
                        playsInline
                        className="size-full object-cover"
                      />
                      <div className="absolute bottom-3 left-3 flex gap-2">
                        <Control etiqueta={pausado ? "Reproducir video" : "Pausar video"} onClick={() => setPausado((v) => !v)}>
                          {pausado ? <path d="M8 5l11 7-11 7z" fill="currentColor" /> : <path d="M9 6v12M15 6v12" />}
                        </Control>
                        <Control etiqueta={sonido ? "Quitar sonido" : "Activar sonido"} onClick={() => setSonido((v) => !v)}>
                          <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
                          <path d={sonido ? "M16 9.4C17.4 11 17.4 13 16 14.6M18.6 7C21.2 10 21.2 14 18.6 17" : "M16 9.5l5 5M21 9.5l-5 5"} />
                        </Control>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Controles y descripciones */}
            <div className="flex min-w-0 flex-col justify-center gap-7">
              <div className="flex items-center justify-center gap-3 md:justify-start">
                <Flecha etiqueta="Historia anterior" atras onClick={() => mover(-1)} />
                <Flecha etiqueta="Historia siguiente" onClick={() => mover(1)} />
                <p aria-live="polite" className="text-body ml-2 font-semibold tabular-nums">
                  <span className="sr-only">{testimonios[frente].titulo}, </span>
                  {frente + 1} de {total}
                </p>
              </div>

              <ul className="grid pr-4 pb-4">
                {testimonios.map((t, i) => (
                  <li
                    key={t.titulo}
                    ref={(el) => void (cardsTexto.current[i] = el)}
                    inert={i !== frente}
                    style={estiloInicial(LUGAR_TEXTO, i, total)}
                    className="relative [grid-area:1/1] will-change-transform"
                  >
                    <LineaCortada className="absolute inset-0 size-full translate-x-2 translate-y-2.5" />
                    <LineaCortada className="absolute inset-0 size-full" relleno={t.color} />
                    <div className="relative flex h-full flex-col items-start p-5 sm:p-8">
                      <h3 className="text-h3 text-balance text-2xl">{t.titulo}</h3>
                      <span aria-hidden="true" className="line-dashed my-4" />
                      <p className="text-lead text-pretty">{t.texto}</p>
                      {t.enlace && (
                        <div className="mt-auto pt-6">
                          <DonateButton href={t.enlace.href} label={t.enlace.label} size="sm" seed={41 + i * 6} />
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ── Cierre ── */}
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 px-2 pt-9 pb-5 text-center">
            <p className="text-lead font-semibold text-balance">¿Tienes un computador guardado? Funcione o no, lo recogemos gratis en Bogotá y Soacha.</p>
            <DonateButton href="/donar-computadores#donar" label="Quiero donar mi computador" seed={63} />
          </div>
        </div>
      </div>
    </section>
  );
}