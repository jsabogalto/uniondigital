"use client";
// ─────────────────────────────────────────────────────────────────────────────
// FlickCards.jsx — Carrusel "flick" en abanico con VIDEOS.
// Estilos: Tailwind v4, al estilo de therestartproject.org: franja de color a todo
// el ancho, contenido centrado. Marcos de las tarjetas, stickers e ilustraciones
// dibujados a mano con Rough.js (npm install roughjs).
//
// Interacciones:
//   • Arrastrar / swipe (mouse o touch) → siguiente / anterior
//   • Clic en una tarjeta lateral        → la lleva al centro
//   • Scroll horizontal (trackpad)       → siguiente / anterior
//   • Flechas ← → del teclado (con foco)  → siguiente / anterior
//   • autoplay opcional (se pausa en hover / drag / pestaña oculta)
//
// SEO:
//   • h2 visible con "donar computadores", texto introductorio y beneficios.
//   • Títulos (h3) y descripciones de cada video en el HTML.
//   • JSON-LD (ItemList de VideoObject) si pasas la prop `siteUrl`.
// ─────────────────────────────────────────────────────────────────────────────
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import rough from "roughjs";
import DonateButton from "@/components/DonateButton/DonateButton";
import { FLICK_ITEMS } from "./flickData";
import { STICKER_ICONS, TypeIcon } from "../Icons/Icons";
import KeyButton from "../KeyButton/KeyButton";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Posiciones del abanico (translate %, rotate, scale, z-index)
const SLOTS = {
  "-2": {
    xPercent: -45,
    yPercent: 5,
    rotation: -15,
    scale: 0.8,
    zIndex: 3,
    autoAlpha: 1,
  },
  "-1": {
    xPercent: -25,
    yPercent: 1,
    rotation: -10,
    scale: 0.9,
    zIndex: 4,
    autoAlpha: 1,
  },
  0: {
    xPercent: 0,
    yPercent: 0,
    rotation: 0,
    scale: 1,
    zIndex: 5,
    autoAlpha: 1,
  },
  1: {
    xPercent: 25,
    yPercent: 1,
    rotation: 10,
    scale: 0.9,
    zIndex: 4,
    autoAlpha: 1,
  },
  2: {
    xPercent: 45,
    yPercent: 5,
    rotation: 15,
    scale: 0.8,
    zIndex: 3,
    autoAlpha: 1,
  },
};
const HIDDEN_LEFT = {
  xPercent: -55,
  yPercent: 5,
  rotation: -20,
  scale: 0.6,
  zIndex: 2,
  autoAlpha: 0,
};
const HIDDEN_RIGHT = {
  xPercent: 55,
  yPercent: 5,
  rotation: 20,
  scale: 0.6,
  zIndex: 2,
  autoAlpha: 0,
};

const THEME_COLORS = {
  Orange: "var(--color-orange, #f5693c)",
  "Maroon Red": "var(--color-maroon, #a0325a)",
  Pink: "var(--color-pink, #f0befa)",
  Blue: "var(--color-lightblue, #82a0ff)",
  "Light Green": "var(--color-lightgreen, #e6fab9)",
  Green: "var(--color-green, #29725f)",
};

const DRAG_THRESHOLD = 60; // px para cambiar de tarjeta
const CLICK_TOLERANCE = 6; // px de movimiento que aún cuentan como clic

/* ── Rough.js: todo se dibuja en un viewBox fijo ───────────────────────────────
   Las tarjetas siempre son 2:3, así que no hace falta medir nada: el dibujo se
   escala con la tarjeta y sale igual en el servidor y en el navegador (seed fijo). */
const gen = rough.generator();
const FILL_MARK = "#ff00fe";

function roundedRect(x, y, w, h, r) {
  return (
    `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}` +
    `V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}` +
    `H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`
  );
}

// Separa los trazos de Rough en relleno y contorno
function splitPaths(drawable) {
  const fills = [];
  const strokes = [];
  for (const p of gen.toPaths(drawable)) {
    if (p.fill && p.fill !== "none") fills.push(p.d);
    else if (p.stroke === FILL_MARK) fills.push(p.d);
    else strokes.push(p.d);
  }
  return { fills, strokes };
}

// Marco de tarjeta (viewBox 200×300): contorno + bloque de sombra con la misma forma
const CARD_SHAPE = roundedRect(4, 4, 192, 292, 16);
function cardFrame(seed) {
  const opts = { seed, roughness: 1.3, bowing: 1, strokeWidth: 2.4 };
  return {
    frame: splitPaths(gen.path(CARD_SHAPE, { ...opts, stroke: "#000" }))
      .strokes,
    shadow: splitPaths(
      gen.path(CARD_SHAPE, {
        ...opts,
        stroke: "#000",
        fill: FILL_MARK,
        fillStyle: "solid",
      }),
    ),
  };
}

// Mancha redonda del sticker (viewBox 100×100)
function stickerBlob(seed) {
  return splitPaths(
    gen.ellipse(50, 50, 90, 86, {
      seed,
      roughness: 1.4,
      stroke: "#000",
      strokeWidth: 3,
      fill: FILL_MARK,
      fillStyle: "solid",
    }),
  );
}

// Varias líneas abiertas dibujadas a mano
function roughLines(paths, seed, strokeWidth = 3, roughness = 1) {
  return paths.map((d, i) =>
    gen
      .toPaths(
        gen.path(d, {
          seed: seed + i,
          roughness,
          bowing: 1,
          stroke: "#000",
          strokeWidth,
        }),
      )
      .map((p) => p.d)
      .join(" "),
  );
}

function RoughLines({
  paths,
  viewBox,
  seed = 1,
  strokeWidth = 3,
  roughness = 1,
  className = "",
  svgRef,
}) {
  const drawn = useMemo(
    () => roughLines(paths, seed, strokeWidth, roughness),
    [paths, seed, strokeWidth, roughness],
  );
  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      focusable="false"
      viewBox={viewBox}
      fill="none"
      className={className}
    >
      {drawn.map((d, i) => (
        <path
          key={i}
          d={d}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

/* ── Contenido por defecto (SEO: "donar computadores") ──────────────────── */
const DEFAULT_INTRO =
  "Cuando decides donar computadores con nosotros, tu equipo no termina en una bodega: lo recogemos a domicilio, lo revisamos, lo reparamos y lo entregamos a colegios y jóvenes de Bogotá, Soacha y Cali. En estos videos ves el recorrido completo de un computador donado.";

const DEFAULT_BENEFITS = [
  "Recolección gratis a domicilio",
  "Funcionen o no",
  "Beneficio tributario",
  "Certificado en 5 a 7 días hábiles",
];

/* ── Clases ───────────────────────────────────────────────────────────────── */

// Franja de color a todo el ancho (como "Donate your disused computer" de Restart).
// Los colores propios de la sección van como variables CSS.
const ROOT =
  "relative isolate mt-4 overflow-hidden text-black md:mt-6 " +
  "[--fc-cream:#f0ebe6] [--fc-pink:#f0befa] [--fc-lightgreen:#e6fab9]";

// Beneficios: píldoras planas con contorno negro
const PILL =
  "rounded-full border-2 border-black bg-white px-4 py-1.5 text-sm leading-tight font-semibold md:text-base";

/* ── Stickers de las tarjetas: planos, contorno negro (estilo Restart) ─────
   La tarjeta (video, borde, radio, sombra) y las animaciones no cambian. */
const TAG =
  "pointer-events-none absolute bottom-0 left-1/2 z-2 -translate-x-1/2 translate-y-1/2 scale-0 " +
  "rounded-full border-[length:max(2px,0.6cqw)] border-black bg-black px-[0.7em] pt-[0.35em] pb-[0.28em] " +
  "text-[length:max(1.4rem,5.5cqw)] leading-none font-semibold whitespace-nowrap text-white lowercase " +
  "transition-transform duration-350 " +
  "group-data-[active=true]:scale-100 group-data-[active=true]:delay-150 group-data-[active=true]:duration-550 group-data-[active=true]:ease-[cubic-bezier(0.34,1.56,0.64,1)] " +
  "motion-reduce:transition-none";

const BADGE =
  "pointer-events-none absolute top-[13.5%] -right-[12%] z-2 inline-flex origin-[30%_50%] -rotate-10 scale-0 items-center gap-[0.35em] " +
  "rounded-full border-[length:max(2px,0.6cqw)] border-black bg-white px-[0.8em] py-[0.5em] " +
  "text-[length:max(0.8rem,4.4cqw)] leading-none font-medium text-black lowercase max-md:-right-[10%] " +
  "transition-transform duration-350 " +
  "group-data-[active=true]:rotate-0 group-data-[active=true]:scale-100 group-data-[active=true]:delay-220 group-data-[active=true]:duration-550 group-data-[active=true]:ease-[cubic-bezier(0.34,1.56,0.64,1)] " +
  "motion-reduce:transition-none";

// Sticker con ícono (mancha de color + dibujo), abajo a la izquierda
const STICKER =
  "pointer-events-none absolute bottom-[10%] -left-[14%] z-2 block aspect-square w-[32cqw] -rotate-30 scale-0 " +
  "max-md:-left-[10%] transition-transform duration-350 " +
  "group-data-[active=true]:-rotate-8 group-data-[active=true]:scale-100 group-data-[active=true]:delay-300 group-data-[active=true]:duration-600 group-data-[active=true]:ease-[cubic-bezier(0.34,1.56,0.64,1)] " +
  "motion-reduce:transition-none";

// Texto bajo el carrusel: fundido + subida. Todos ocupan la misma celda del grid.
const INFO_ITEM =
  "[grid-area:1/1] invisible translate-y-3 opacity-0 " +
  "transition-[opacity,translate,visibility] duration-[300ms,500ms,0s] delay-[0s,0s,300ms] " +
  "data-[active=true]:visible data-[active=true]:translate-y-0 data-[active=true]:opacity-100 " +
  "data-[active=true]:duration-[400ms,600ms,0s] data-[active=true]:delay-[100ms,100ms,0s] " +
  "data-[active=true]:ease-[ease,cubic-bezier(0.16,1,0.3,1),linear] " +
  "motion-reduce:transition-none";

/* ── Ilustraciones de línea (estilo Restart) ──────────────────────────────── */

const FAN_PATHS = [
  "M60 30L60 8",
  "M53 32L42 13",
  "M67 32L78 13",
  "M48 37L29 26",
  "M72 37L91 26",
];
const SPARKLE_PATHS = [
  "M8 34C14 26 20 18 27 9",
  "M22 44C29 35 36 27 44 18",
  "M40 50C44 46 48 42 52 37",
];
const SCRIBBLE_PATHS = [
  "M11.1056 107.429C11.1056 107.429 41.3921 75.9563 1.85536 45.3846C39.6893 67.1983 37.5729 21.5813 34.6647 13.925C40.0573 22.0799 72.2872 32.0642 78.2717 2.44878",
];

// Formas precalculadas (seed fijo por posición)
const FRAMES = Array.from({ length: 12 }, (_, i) => cardFrame(3 + i * 7));
const BLOBS = Array.from({ length: 12 }, (_, i) => stickerBlob(5 + i * 11));

/** Distancia circular más corta entre i y active (ej. -2, -1, 0, 1, 2, ±n) */
function getOffset(i, active, n) {
  let d = (((i - active) % n) + n) % n;
  if (d > n / 2) d -= n;
  return d;
}

function slotFor(offset) {
  if (Math.abs(offset) <= 2) return SLOTS[offset];
  return offset < 0 ? HIDDEN_LEFT : HIDDEN_RIGHT;
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** JSON-LD para Google (videos enriquecidos) */
function buildJsonLd(items, siteUrl, name) {
  const abs = (path) => (path ? new URL(path, siteUrl).href : undefined);
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "VideoObject",
        name: item.title,
        description: item.description,
        contentUrl: abs(item.video),
        thumbnailUrl: abs(item.poster),
        uploadDate: item.uploadDate,
        ...(item.duration ? { duration: item.duration } : {}),
        inLanguage: "es-CO",
      },
    })),
  };
}

export default function FlickCards({
  items = FLICK_ITEMS,
  initialIndex = 0,
  autoplay = false, // número en ms (ej. 6000) o false
  onChange,
  className = "",
  heading = "Donar computadores en Bogotá: mira a dónde llega tu equipo",
  intro = DEFAULT_INTRO,
  benefits = DEFAULT_BENEFITS,
  ctaLabel = "Quiero donar computadores",
  ctaHref = "/donar",
  bg = "bg-[#bfe6d6]", // color de la franja (ej. "bg-mint" si lo defines en @theme)
  siteUrl, // ej. 'https://tudominio.org' → activa el JSON-LD
}) {
  const n = items.length;
  const [active, setActive] = useState(() => ((initialIndex % n) + n) % n);

  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const scribbleRef = useRef(null);
  const cardRefs = useRef([]);
  const videoRefs = useRef([]);
  const prevOffsets = useRef([]);
  const activeRef = useRef(active);
  const inViewRef = useRef(false);
  const firstLayout = useRef(true);
  const hovering = useRef(false);
  const drag = useRef({
    down: false,
    startX: 0,
    startY: 0,
    dx: 0,
    targetIndex: null,
    pointerId: null,
  });

  activeRef.current = active;

  // ── Navegación ────────────────────────────────────────────────────────────
  const goTo = useCallback(
    (index) => {
      const next = ((index % n) + n) % n;
      setActive(next);
    },
    [n],
  );
  const go = useCallback((step) => goTo(activeRef.current + step), [goTo]);

  // ── Reproducción: solo el video central y solo si se ve la sección ────────
  const syncPlayback = useCallback(() => {
    const canPlay =
      inViewRef.current && !document.hidden && !prefersReducedMotion();
    videoRefs.current.forEach((video, i) => {
      if (!video) return;
      if (canPlay && i === activeRef.current) {
        video.muted = true; // requisito de autoplay en iOS / Chrome
        const p = video.play();
        if (p?.catch) p.catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    });
  }, []);

  // ── Layout animado de las tarjetas ────────────────────────────────────────
  const layout = useCallback(
    (activeIdx, immediate = false) => {
      const reduced = prefersReducedMotion();

      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const offset = getOffset(i, activeIdx, n);
        const { zIndex, ...vars } = slotFor(offset);
        const prev = prevOffsets.current[i];
        const wasHidden = prev === undefined || Math.abs(prev) > 2;
        const isHidden = Math.abs(offset) > 2;
        const wrapped = prev !== undefined && Math.abs(offset - prev) > 2;

        gsap.set(el, { zIndex });

        if (immediate || reduced || (wasHidden && isHidden)) {
          gsap.set(el, { ...vars, x: 0 });
        } else if (wrapped) {
          const from = offset < 0 ? HIDDEN_LEFT : HIDDEN_RIGHT;
          const { zIndex: _z, ...fromVars } = from;
          gsap.fromTo(
            el,
            { ...fromVars, x: 0 },
            {
              ...vars,
              x: 0,
              duration: 0.9,
              ease: "expo.out",
              overwrite: "auto",
            },
          );
        } else {
          gsap.to(el, {
            ...vars,
            x: 0,
            duration: 0.9,
            ease: "expo.out",
            overwrite: "auto",
          });
        }
        prevOffsets.current[i] = offset;
      });
    },
    [n],
  );

  useIsoLayoutEffect(() => {
    layout(active, firstLayout.current);
    firstLayout.current = false;
    syncPlayback();
    onChange?.(active, items[active]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, layout, syncPlayback]);

  // Limpieza de tweens al desmontar
  useEffect(() => {
    const cards = cardRefs.current;
    return () => gsap.killTweensOf(cards.filter(Boolean));
  }, []);

  // ── Visibilidad: reproducir / pausar según viewport y pestaña ─────────────
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.35 },
    );
    io.observe(stage);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [syncPlayback]);

  // ── Garabato: se dibuja al entrar en viewport ─────────────────────────────
  useEffect(() => {
    const svg = scribbleRef.current;
    const root = rootRef.current;
    if (!svg || !root) return;
    const paths = svg.querySelectorAll("path");
    paths.forEach((p) => {
      const len = p.getTotalLength();
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    });
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        gsap.to(paths, {
          strokeDashoffset: 0,
          duration: 1.4,
          ease: "power2.inOut",
        });
        io.disconnect();
      },
      { threshold: 0.3 },
    );
    io.observe(root);
    return () => {
      io.disconnect();
      gsap.killTweensOf(paths);
    };
  }, []);

  // ── Drag / swipe con Pointer Events ───────────────────────────────────────
  const onPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const cardEl = e.target.closest("[data-index]");
    drag.current = {
      down: true,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      targetIndex: cardEl ? Number(cardEl.dataset.index) : null,
      pointerId: e.pointerId,
    };
    stageRef.current?.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d.down) return;
    d.dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;

    if (
      e.pointerType !== "mouse" &&
      Math.abs(dy) > Math.abs(d.dx) &&
      Math.abs(d.dx) < CLICK_TOLERANCE
    )
      return;

    if (
      Math.abs(d.dx) > CLICK_TOLERANCE &&
      stageRef.current.dataset.dragging !== "true"
    ) {
      stageRef.current.dataset.dragging = "true";
    }

    const el = cardRefs.current[activeRef.current];
    if (el) {
      gsap.to(el, {
        x: d.dx * 0.6,
        rotation: d.dx * 0.03,
        duration: 0.35,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
  };

  const endDrag = () => {
    const d = drag.current;
    if (!d.down) return;
    d.down = false;
    const stage = stageRef.current;
    if (stage) {
      stage.dataset.dragging = "false";
      if (stage.hasPointerCapture?.(d.pointerId))
        stage.releasePointerCapture(d.pointerId);
    }

    if (Math.abs(d.dx) >= DRAG_THRESHOLD) {
      go(d.dx < 0 ? 1 : -1);
    } else if (
      Math.abs(d.dx) < CLICK_TOLERANCE &&
      d.targetIndex !== null &&
      d.targetIndex !== activeRef.current
    ) {
      goTo(d.targetIndex);
    } else {
      layout(activeRef.current);
    }
  };

  // ── Scroll horizontal (trackpad) — el vertical se deja pasar ──────────────
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let locked = false;
    let timer;
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12)
        return;
      e.preventDefault();
      if (locked) return;
      locked = true;
      go(e.deltaX > 0 ? 1 : -1);
      timer = setTimeout(() => (locked = false), 550);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      stage.removeEventListener("wheel", onWheel);
      clearTimeout(timer);
    };
  }, [go]);

  // ── Autoplay opcional ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!autoplay) return;
    const id = setInterval(() => {
      if (hovering.current || drag.current.down || document.hidden) return;
      go(1);
    }, autoplay);
    return () => clearInterval(id);
  }, [autoplay, go]);

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    }
  };

  const current = items[active];

  // Íconos de los stickers dibujados una sola vez (no en cada render)
  const stickerIcons = useMemo(
    () =>
      items.map((item, i) =>
        item.sticker?.icon && STICKER_ICONS[item.sticker.icon]
          ? roughLines(STICKER_ICONS[item.sticker.icon], 60 + i * 10, 3.6, 0.9)
          : null,
      ),
    [items],
  );

  return (
    <section
      ref={rootRef}
      aria-labelledby="flick-title"
      className={`${ROOT} ${bg} ${className}`}
      onMouseEnter={() => (hovering.current = true)}
      onMouseLeave={() => (hovering.current = false)}
    >
      {siteUrl && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildJsonLd(items, siteUrl, heading)),
          }}
        />
      )}

      <div className="mx-auto flex w-full max-w-7xl flex-col items-center px-5 py-14 text-center md:px-8 md:py-20">
        {/* ── Intro centrada ── */}
        <h2
          id="flick-title"
          className="max-w-4xl text-[2.2rem] leading-[1.05] font-black tracking-[-1px] text-balance md:text-[3rem]"
        >
          {heading}
        </h2>

        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty md:text-xl">
          {intro}
        </p>

        {/* {benefits?.length > 0 && (
          <ul aria-label="Por qué donar computadores con nosotros" className="mt-6 flex flex-wrap justify-center gap-2">
            {benefits.map((b) => (
              <li key={b} className={PILL}>
                {b}
              </li>
            ))}
          </ul>
        )} */}

        <RoughLines
          paths={FAN_PATHS}
          viewBox="0 0 120 48"
          seed={31}
          strokeWidth={3.5}
          className="mt-10 w-20 md:w-24"
        />

        {/* ── Carrusel ── */}
        <div
          className="relative w-full"
          aria-roledescription="carousel"
          aria-label={heading}
        >
          {/* Ancho de la tarjeta central: 58vw en celular, ~19% de la pantalla en PC */}
          <div className="relative mx-auto w-[58vw] py-10 sm:w-[42vw] md:w-[clamp(14rem,19vw,20rem)]">
            {/* @container: dentro de aquí, 1cqw = 1% del ancho de la tarjeta */}
            <div className="@container relative aspect-[2/3] w-full">
              {/* Garabato (izquierda) y destellos (derecha) en línea negra */}
              <RoughLines
                svgRef={scribbleRef}
                paths={SCRIBBLE_PATHS}
                viewBox="0 0 80 109"
                seed={41}
                strokeWidth={3}
                className="pointer-events-none absolute top-[4%] -left-[72%] z-0 w-[26%] overflow-visible text-black max-md:-left-[58%] max-md:w-[22%]"
              />
              <RoughLines
                paths={SPARKLE_PATHS}
                viewBox="0 0 60 60"
                seed={51}
                strokeWidth={3.5}
                className="pointer-events-none absolute top-[2%] left-[118%] z-0 w-[30%] overflow-visible text-black max-md:left-[108%] max-md:w-[24%]"
              />

              <div
                ref={stageRef}
                data-dragging="false"
                tabIndex={0}
                onKeyDown={onKeyDown}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onLostPointerCapture={endDrag}
                className="absolute inset-0 z-1 cursor-grab touch-pan-y outline-none select-none data-[dragging=true]:cursor-hand focus-visible:rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-[1.5rem] focus-visible:outline-black focus-visible:outline-dashed"
              >
                <ul
                  className="absolute inset-0 m-0 list-none p-0 text-left"
                  role="list"
                >
                  {items.map((item, i) => {
                    const isActive = i === active;
                    const offset = getOffset(i, active, n);
                    return (
                      <li
                        key={item.id}
                        ref={(el) => (cardRefs.current[i] = el)}
                        data-index={i}
                        data-active={isActive}
                        role="group"
                        aria-roledescription="slide"
                        aria-label={`${i + 1} de ${n}: ${item.title}`}
                        aria-hidden={Math.abs(offset) > 2}
                        className="group absolute inset-0 will-change-[transform,opacity] [-webkit-tap-highlight-color:transparent] data-[active=false]:cursor-hand"
                      >
                        {/* Sombra dibujada: bloque negro con la misma forma, desplazado */}
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 200 300"
                          className="absolute inset-0 size-full translate-x-[4.5cqw] translate-y-[4.5cqw] overflow-visible"
                        >
                          {FRAMES[i % FRAMES.length].shadow.fills.map(
                            (d, k) => (
                              <path key={`f${k}`} d={d} fill="#000" />
                            ),
                          )}
                          {FRAMES[i % FRAMES.length].shadow.strokes.map(
                            (d, k) => (
                              <path
                                key={`s${k}`}
                                d={d}
                                fill="none"
                                stroke="#000"
                                strokeWidth={2.4}
                              />
                            ),
                          )}
                        </svg>

                        {/* Video: un poco hacia adentro para que el marco tape sus bordes */}
                        <div
                          className="absolute inset-[2.5%] overflow-hidden rounded-[6cqw] bg-[var(--fc-theme,#222)]"
                          style={{ "--fc-theme": THEME_COLORS[item.theme] }}
                        >
                          <video
                            ref={(el) => {
                              videoRefs.current[i] = el;
                              if (el) el.muted = true;
                            }}
                            className="pointer-events-none block size-full bg-[var(--fc-theme,#222)] object-cover [-webkit-user-drag:none]"
                            src={
                              item.poster ? item.video : `${item.video}#t=0.1`
                            }
                            poster={item.poster}
                            muted
                            loop
                            playsInline
                            preload={
                              Math.abs(offset) <= 1 ? "auto" : "metadata"
                            }
                            disablePictureInPicture
                            disableRemotePlayback
                            tabIndex={-1}
                            title={item.title}
                            aria-label={item.title}
                          />
                        </div>

                        {/* Marco dibujado a mano: franja crema gruesa + línea negra encima */}
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 200 300"
                          className="absolute inset-0 size-full overflow-visible"
                        >
                          {FRAMES[i % FRAMES.length].frame.map((d, k) => (
                            <path
                              key={`c${k}`}
                              d={d}
                              fill="none"
                              strokeWidth={9}
                              strokeLinejoin="round"
                              style={{ stroke: "var(--fc-cream)" }}
                            />
                          ))}
                          {FRAMES[i % FRAMES.length].frame.map((d, k) => (
                            <path
                              key={`b${k}`}
                              d={d}
                              fill="none"
                              stroke="#000"
                              strokeWidth={2.4}
                              strokeLinecap="round"
                            />
                          ))}
                        </svg>

                        {item.tag && <span className={TAG}>{item.tag}</span>}

                        {item.typeLabel && (
                          <span className={BADGE}>
                            <TypeIcon
                              type={item.type}
                              className="size-[1.3em] flex-none"
                            />
                            {item.typeLabel}
                          </span>
                        )}

                        {/* Sticker: mancha de color dibujada + ícono (reciclaje, portátil, libro...) */}
                        {stickerIcons[i] && (
                          <span className={STICKER} aria-hidden="true">
                            <svg
                              viewBox="0 0 100 100"
                              className="size-full overflow-visible"
                            >
                              {BLOBS[i % BLOBS.length].fills.map((d, k) => (
                                <path
                                  key={`f${k}`}
                                  d={d}
                                  style={{
                                    fill: item.sticker.bg ?? "var(--fc-pink)",
                                  }}
                                />
                              ))}
                              {BLOBS[i % BLOBS.length].strokes.map((d, k) => (
                                <path
                                  key={`s${k}`}
                                  d={d}
                                  fill="none"
                                  stroke="#000"
                                  strokeWidth={3}
                                />
                              ))}
                              <g transform="translate(20 20) scale(0.94)">
                                {stickerIcons[i].map((d, k) => (
                                  <path
                                    key={`i${k}`}
                                    d={d}
                                    fill="none"
                                    stroke="#000"
                                    strokeWidth={3.6}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                ))}
                              </g>
                            </svg>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* ── Título + descripción del video activo ── */}
        <div className="mt-4 grid w-full max-w-xl">
          {items.map((item, i) => (
            <article
              key={item.id}
              data-active={i === active}
              aria-hidden={i !== active}
              className={INFO_ITEM}
            >
              <h3 className="text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight font-bold tracking-[-0.02em] text-balance">
                {item.title}
              </h3>
              <p className="mt-3 text-base leading-[1.55] text-pretty md:text-lg">
                {item.description}
              </p>
            </article>
          ))}
        </div>

        <p className="sr-only" aria-live="polite">
          {current.title}
        </p>
        <KeyButton shape="enter" size="sm" label="Donar" href="/donar" className="mt-8" />

      </div>
    </section>
  );
}
