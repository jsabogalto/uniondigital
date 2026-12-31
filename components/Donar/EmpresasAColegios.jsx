"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import Boton, { Flecha } from "@/components/ui/Boton";
import Seccion from "@/components/ui/Seccion";
import Titulo from "@/components/ui/Titulo";
import { posterIK, videoIK } from "@/lib/imagekit";

/* ─────────────────────────────────────────────────────────────────────────────
   EmpresasAColegios — donaciones de empresas a colegios: una pila de videos (como FlickCards) y su historia.
   Con las flechas, el teclado o arrastrando, el video de encima sale hacia ese lado y queda debajo.
   Solo se reproduce el de encima, sin sonido y mientras se ve la sección.

   Para agregar otra donación, súmala a la lista. video: archivo en la carpeta "uniondigital" de ImageKit.
   portada: segundo del que sale la imagen de portada (opcional).
   publicado: fecha del video ("2026-05-20"). Con ella, Google recibe la ficha del video (VideoObject).
───────────────────────────────────────────────────────────────────────────── */
const DONACIONES = [
  {
    titulo: "Una sala de informática para el Colegio Liberia",
    texto: [
      "Gracias al apoyo de SEIDOR Analytics entregamos 5 computadores en buen estado, con monitor, 8 GB de memoria y disco sólido de 1 TB.",
      "Esta escuela rural no tenía sala de informática. Con la ayuda del sector empresarial hicimos posible la suya, y hoy beneficia a los 423 niños que estudian allí.",
    ],
    datos: [["Empresa", "SEIDOR Analytics"], ["Computadores", "5"], ["Estudiantes", "423"]],
    video: "donaciondecomputadorescolegioliberia.mp4",
    portada: 11, // el video empieza en negro
    publicado: "",
    color: "bg-amarillo",
  },
  {
    titulo: "Mejores equipos para el Colegio Manuela Beltrán, sede B, en Soacha",
    texto: [
      "Gracias a la empresa Ilumno entregamos 12 computadores Core i7 de séptima generación para mejorar la sala de informática. Benefician a 640 estudiantes, fortalecen las clases de electrónica y abren la posibilidad de aprovechar las de programación.",
      "Lo más bonito fue la participación de los niños: ellos mismos armaron y encendieron sus equipos.",
    ],
    datos: [["Empresa", "Ilumno"], ["Computadores", "12"], ["Estudiantes", "640"]],
    video: "donacioncomputadorescolegiomanuelabeltran.mp4",
    publicado: "",
    color: "bg-chicle",
  },
];

const FICHAS = DONACIONES.filter((d) => d.publicado).map((d) => ({
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: `Donación de computadores: ${d.titulo}`,
  description: d.texto.join(" "),
  thumbnailUrl: posterIK(d.video, d.portada),
  contentUrl: videoIK(d.video),
  uploadDate: d.publicado,
  inLanguage: "es-CO",
}));

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const quieto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ARRASTRE = 60; // px para pasar el video

/* Lugar en la pila: 0 = encima. lado: hacia dónde se asoman los de abajo */
const lugar = (n, lado = 1) => ({ x: 0, y: 0, xPercent: n * 13 * lado, yPercent: n * 2, rotation: n ? n * 8 * lado : -2, scale: 1 - n * 0.07 });

function Control({ etiqueta, onClick, children }) {
  return (
    <button type="button" aria-label={etiqueta} onClick={onClick} className="flex size-12 items-center justify-center rounded-[6px] border-3 border-negro bg-lienzo hover:bg-amarillo">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2.5" className="size-6">{children}</svg>
    </button>
  );
}

export default function EmpresasAColegios() {
  const pila = useRef(null);
  const cartas = useRef([]);
  const videos = useRef([]);
  const orden = useRef(DONACIONES.map((_, i) => i)); // orden[0] = el de encima
  const linea = useRef(null);
  const toque = useRef(null);

  const [encima, setEncima] = useState(0);
  const [cerca, setCerca] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [sonido, setSonido] = useState(false);

  useIsoLayoutEffect(() => {
    const todas = cartas.current;
    orden.current.forEach((i, n) => gsap.set(todas[i], { ...lugar(n), zIndex: DONACIONES.length - n }));
    return () => {
      linea.current?.kill();
      gsap.killTweensOf(todas);
    };
  }, []);

  /* Carga los videos al acercarse y los detiene al salir de la pantalla */
  useEffect(() => {
    const cargar = new IntersectionObserver(([e]) => e.isIntersecting && setCerca(true), { rootMargin: "600px 0px" });
    const mirar = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      if (!e.isIntersecting) setSonido(false);
      else if (quieto()) setPausado(true); // con "reducir movimiento" no arranca solo
    }, { threshold: 0.3 });
    cargar.observe(pila.current);
    mirar.observe(pila.current);
    return () => {
      cargar.disconnect();
      mirar.disconnect();
    };
  }, []);

  useEffect(() => {
    videos.current.forEach((video, i) => {
      video.muted = !(sonido && i === encima);
      if (i === encima && visible && cerca && !pausado) video.play().catch(() => {}); // el navegador puede impedirlo
      else video.pause();
    });
  }, [encima, visible, cerca, pausado, sonido]);

  /* El de encima sale hacia lado (-1 izquierda, 1 derecha) y vuelve al fondo de la pila */
  const pasar = (lado) => {
    linea.current?.progress(1);
    const [sale, ...resto] = orden.current;
    orden.current = [...resto, sale];
    setEncima(resto[0]);

    const ultimo = resto.length;
    const carta = cartas.current;
    const apilar = () => orden.current.forEach((i, n) => gsap.set(carta[i], { zIndex: DONACIONES.length - n }));
    const tl = gsap.timeline();
    linea.current = tl;
    tl.to(carta[sale], { x: 0, y: 0, xPercent: 88 * lado, yPercent: -3, rotation: 16 * lado, scale: 0.97, duration: 0.42, ease: "power2.out" }, 0)
      .add(apilar, 0.42)
      .to(carta[sale], { ...lugar(ultimo, lado), duration: 0.75, ease: "expo.out" }, 0.42);
    resto.forEach((i, n) => tl.to(carta[i], { ...lugar(n, lado), duration: 0.9, ease: "expo.out" }, 0.2));
    if (quieto()) tl.progress(1);
  };

  const alTocar = (e) => {
    if (e.target.closest("button") || (e.pointerType === "mouse" && e.button !== 0)) return;
    linea.current?.progress(1);
    toque.current = { x: e.clientX, dx: 0 };
    pila.current.setPointerCapture(e.pointerId);
  };
  const alMover = (e) => {
    if (!toque.current) return;
    const dx = (toque.current.dx = e.clientX - toque.current.x);
    gsap.to(cartas.current[orden.current[0]], { x: dx * 0.7, rotation: -2 + dx * 0.03, duration: 0.3, ease: "power3.out", overwrite: true });
  };
  const alSoltar = () => {
    const dx = toque.current?.dx;
    toque.current = null;
    if (dx === undefined) return;
    const carta = cartas.current[orden.current[0]];
    gsap.killTweensOf(carta);
    if (Math.abs(dx) >= ARRASTRE) pasar(Math.sign(dx));
    else gsap.to(carta, { ...lugar(0), duration: 0.5, ease: "back.out(2)" });
  };
  const alTeclear = (e) => {
    const lado = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!lado) return;
    e.preventDefault();
    pasar(lado);
  };

  return (
    <Seccion id="empresas-a-colegios" titulo="Donar computadores de empresas a colegios">
      {FICHAS.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FICHAS) }} />}
      <p className="mt-6 max-w-[42rem] text-ud-cuerpo text-pretty">Los equipos que una empresa ya no usa pueden abrir o renovar la sala de informática de un colegio. Estas donaciones de computadores ya lo lograron.</p>

      <div role="group" aria-label="Donaciones de empresas a colegios" onKeyDown={alTeclear} className="mt-8 border-3 border-negro bg-lienzo shadow-dura-6 lg:mt-10 lg:grid lg:grid-cols-[1fr_1.1fr] lg:shadow-dura-8">
        {/* ── Videos ── */}
        <div className="relative z-1 flex flex-col items-center gap-9 border-b-3 border-negro bg-cian px-4 py-10 lg:border-r-3 lg:border-b-0 lg:py-14">
          <ul
            ref={pila}
            data-drag-surface
            onPointerDown={alTocar}
            onPointerMove={alMover}
            onPointerUp={alSoltar}
            onPointerCancel={alSoltar}
            className="isolate grid w-[62%] max-w-[19rem] touch-pan-y"
          >
            {DONACIONES.map(({ titulo, video, portada, color }, i) => (
              <li key={video} ref={(el) => void (cartas.current[i] = el)} inert={i !== encima} style={{ zIndex: DONACIONES.length - i }} className="relative [grid-area:1/1] will-change-transform">
                <div className={`border-3 border-negro p-2.5 shadow-dura-6 sm:p-3 ${color}`}>
                  <div className="relative aspect-[9/16] overflow-clip border-3 border-negro bg-negro">
                    <video
                      ref={(el) => void (videos.current[i] = el)}
                      src={cerca ? videoIK(video) : undefined}
                      poster={cerca ? posterIK(video, portada) : undefined}
                      aria-label={`Video de la donación de computadores: ${titulo}`}
                      preload="none"
                      muted
                      loop
                      playsInline
                      className="pointer-events-none size-full object-cover"
                    />
                    <div className={`absolute top-2.5 left-2.5 flex gap-2 transition-opacity duration-300 ${i === encima ? "" : "opacity-0"}`}>
                      <Control etiqueta={pausado ? "Reproducir video" : "Pausar video"} onClick={() => setPausado((v) => !v)}>
                        <path stroke="none" d={pausado ? "M7 4l13 8-13 8z" : "M6 5h4v14H6zM14 5h4v14h-4z"} />
                      </Control>
                      <Control etiqueta={sonido ? "Quitar sonido" : "Activar sonido"} onClick={() => setSonido((v) => !v)}>
                        <path stroke="none" d="M3 9h4l5-4v14l-5-4H3z" />
                        <path fill="none" d={sonido ? "M15.5 9a4.2 4.2 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" : "M16 9.5l5 5M21 9.5l-5 5"} />
                      </Control>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="relative z-1 flex items-center gap-5">
            <Boton type="button" variante="secundario" aria-label="Pasar el video hacia la izquierda" onClick={() => pasar(-1)} className="size-16 px-0!"><Flecha className="size-7! rotate-180" /></Boton>
            <p aria-live="polite" className="min-w-14 text-center font-tecnica text-lg font-bold">{encima + 1} de {DONACIONES.length}</p>
            <Boton type="button" variante="secundario" aria-label="Pasar el video hacia la derecha" onClick={() => pasar(1)} className="size-16 px-0!"><Flecha className="size-7!" /></Boton>
          </div>
        </div>

        {/* ── Historias: todas están en el HTML y se ve la del video de encima ── */}
        <div className="flex flex-col p-5 sm:p-8 lg:p-10">
          <div className="grid flex-1">
            {DONACIONES.map(({ titulo, texto, datos, video }, i) => (
              <article
                key={video}
                data-activa={i === encima}
                className="invisible flex translate-y-4 flex-col opacity-0 transition-[opacity,translate,visibility] duration-200 [grid-area:1/1] data-[activa=true]:visible data-[activa=true]:translate-y-0 data-[activa=true]:opacity-100 data-[activa=true]:delay-200 data-[activa=true]:duration-500 data-[activa=true]:ease-out lg:justify-center"
              >
                <Titulo nivel="h3" className="text-[1.75rem]! leading-tight! sm:text-[2.1rem]!">{titulo}</Titulo>
                {texto.map((t) => <p key={t} className="mt-4 text-ud-cuerpo text-pretty">{t}</p>)}
                <dl className="mt-7 flex flex-wrap border-3 border-negro bg-negro gap-[3px]">
                  {datos.map(([dato, valor]) => (
                    <div key={dato} className="flex-1 bg-amarillo px-4 py-3 first:basis-full sm:first:basis-auto">
                      <dt className="font-tecnica text-[0.85rem]">{dato}</dt>
                      <dd className="text-2xl leading-tight font-bold">{valor}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
          <div className="mt-8"><Boton href="#donar-empresa">Donar como empresa</Boton></div>
        </div>
      </div>
    </Seccion>
  );
}
