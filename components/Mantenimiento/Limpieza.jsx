"use client";

import { useRef } from "react";
import gsap from "gsap";
import Boton from "@/components/ui/Boton";
import Seccion from "@/components/ui/Seccion";
import { PRECIO, SENALES, SERVICIO_PRINCIPAL } from "@/lib/mantenimiento";
import { useEscena } from "@/lib/useEscena";

/* ─────────────────────────────────────────────────────────────────────────────
   Limpieza — un portátil abierto y lleno de polvo. Al bajar, una brocha lo recorre: el polvo sale,
   el ventilador vuelve a girar y el procesador deja de estar caliente. Sin animación se ve ya limpio.
───────────────────────────────────────────────────────────────────────────── */

const LINEA = { stroke: "#000", strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" };
const MOTA = "M-17 7c-9 0-10-12-2-13 0-10 13-13 17-5 6-6 17-1 14 7 9 1 8 12-1 12-4 6-12 5-14 1-4 4-12 3-14-2z";

/* [x, y, tamaño, giro]: más polvo sobre el ventilador y el procesador */
const POLVO = [
  [66, 74, 1, 0], [98, 118, 1.5, 40], [74, 178, 1.2, 90], [112, 206, 0.9, 10], [134, 66, 1.1, 120], [140, 150, 1.9, 200], [168, 112, 1.3, 70],
  [184, 180, 1.4, 20], [206, 86, 1, 150], [222, 146, 1.2, 60], [92, 284, 1, 30], [168, 318, 1.3, 100], [244, 292, 1.1, 10], [262, 62, 0.9, 80],
  [300, 188, 1.2, 140], [322, 84, 1.4, 0], [352, 132, 1.7, 50], [384, 92, 1.2, 170], [366, 258, 1.3, 20], [414, 206, 1, 95], [434, 116, 1.2, 35],
  [462, 72, 1, 60], [428, 312, 1.4, 130], [470, 262, 1.1, 15], [472, 172, 1.3, 75],
];

function montar(raiz) {
  const $ = gsap.utils.selector(raiz);
  const estado = $("[data-estado]")[0];
  const limpio = estado.textContent;
  gsap.set($("[data-mota]"), { opacity: 1 });
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: $("[data-interior]")[0], start: "top 62%", end: () => (window.innerWidth >= 1024 ? "bottom 72%" : "top 12%"), scrub: 0.4, invalidateOnRefresh: true },
    onUpdate() {
      const texto = this.progress() > 0.8 ? limpio : "Con polvo";
      if (estado.textContent !== texto) estado.textContent = texto;
    },
  });
  estado.textContent = "Con polvo";
  tl.fromTo($("[data-brocha]"), { x: -40, opacity: 1 }, { x: 560, duration: 1 }, 0)
    .fromTo($("[data-brocha] > g"), { rotation: -9, svgOrigin: "0 210" }, { rotation: 9, svgOrigin: "0 210", duration: 0.1, repeat: 9, yoyo: true, ease: "sine.inOut" }, 0)
    .fromTo($("[data-ventilador]"), { rotation: 0, svgOrigin: "140 140" }, { rotation: 1080, svgOrigin: "140 140", duration: 0.8, ease: "power1.in" }, 0.3)
    .fromTo($("[data-chip]"), { fill: "#ff6b9d" }, { fill: "#ffffff", duration: 0.12 }, 0.72)
    .fromTo($("[data-calor]"), { opacity: 1 }, { opacity: 0, duration: 0.1 }, 0.7);
  $("[data-mota] > g").forEach((m, i) => {
    const x = POLVO[i][0];
    tl.to(m, { x: 70 + (i % 3) * 22, y: -30 - (i % 4) * 16, rotation: 160, scale: 0.2, opacity: 0, transformOrigin: "50% 50%", duration: 0.16, ease: "power1.in" }, (x + 24) / 600);
  });
  return () => (estado.textContent = limpio);
}

function Interior() {
  return (
    <svg role="img" aria-label="Un portátil abierto por dentro: ventilador, procesador, memoria, disco y batería sin polvo" viewBox="18 18 504 374" className="w-full overflow-clip">
      <path d="M32 32h488v358H32z" />
      <path {...LINEA} fill="#fff" d="M20 20h488v358H20z" />
      <path {...LINEA} fill="#66d9ef" d="M40 40h448v318H40z" />
      {[[31, 31], [497, 31], [31, 367], [497, 367]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" />)}
      {/* Tubo que lleva el calor del procesador al ventilador */}
      <path d="M215 118h110" stroke="#000" strokeWidth="26" /><path d="M213 118h114" stroke="#ffd93d" strokeWidth="18" />
      {/* Ventilador */}
      <circle {...LINEA} cx="140" cy="140" r="82" fill="#fff" />
      <g data-ventilador>
        {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => <path key={a} transform={`rotate(${a} 140 140)`} d="M134 120c-10-16-8-36 8-52 8 3 14 7 19 11-15 11-20 24-13 40z" />)}
        <circle {...LINEA} cx="140" cy="140" r="24" fill="#ffd93d" /><path {...LINEA} d="M132 140h16M140 132v16" />
      </g>
      {/* Procesador */}
      <path {...LINEA} fill="none" d="M340 76V62M360 76V62M380 76V62M340 176v-14M360 176v-14M380 176v-14M410 100h14M410 120h14M410 140h14" />
      <path {...LINEA} data-chip fill="#fff" d="M320 78h84v84h-84z" />
      <path {...LINEA} strokeWidth="3" fill="none" d="M336 94h52v52h-52z" />
      <path {...LINEA} data-calor opacity="0" fill="none" strokeWidth="5" d="M348 134c-7-9 7-15 0-26M362 134c-7-9 7-15 0-26M376 134c-7-9 7-15 0-26" />
      {/* Memoria, disco y batería */}
      <path {...LINEA} fill="#ff6b9d" d="M440 66h32v136h-32z" /><path {...LINEA} fill="#000" d="M449 80h14v22h-14zM449 116h14v22h-14zM449 152h14v22h-14z" />
      <path {...LINEA} fill="#ffd93d" d="M346 228h126v112H346z" /><circle {...LINEA} cx="400" cy="284" r="34" fill="#fff" /><circle cx="400" cy="284" r="7" /><path {...LINEA} strokeWidth="6" d="M452 322l-34-26" />
      <path {...LINEA} fill="#fff" d="M58 248h262v92H58z" /><path {...LINEA} fill="#d0d0d0" d="M72 262h50v64H72zM134 262h50v64h-50zM196 262h50v64h-50zM258 262h48v64h-48z" />
      {/* Polvo */}
      {POLVO.map(([x, y, t, giro]) => (
        <g key={`${x}-${y}`} data-mota opacity="0" transform={`translate(${x} ${y})`}>
          <g><path d={MOTA} transform={`rotate(${giro}) scale(${t})`} fill="#a6a6a6" stroke="#000" strokeWidth="2.5" vectorEffect="non-scaling-stroke" /></g>
        </g>
      ))}
      {/* Brocha */}
      <g data-brocha opacity="0">
        <g>
          <path {...LINEA} fill="#ff6b9d" d="M-9 210h18l5 150c0 14-28 14-28 0z" />
          <path {...LINEA} fill="#d0d0d0" d="M-30 176h60v36h-60z" />
          <path {...LINEA} fill="#fff" d="M-30 176c-10-46-8-84 0-128 6 8 8 8 14-2 6 12 10 12 16 0 6 12 10 12 16 0 6 10 8 10 14 2 8 44 10 82 0 128z" />
          <path {...LINEA} strokeWidth="3" fill="none" d="M-15 160V90M0 160V80M15 160V90" />
        </g>
      </g>
    </svg>
  );
}

export default function Limpieza() {
  const raiz = useRef(null);
  useEscena(raiz, montar);
  return (
    <Seccion id="mantenimiento" titulo={`Mantenimiento de computadores por ${PRECIO.texto}`}>
      <div ref={raiz} className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-14">
        <div>
          <p className="text-ud-cuerpo text-pretty">El polvo tapa la ventilación, y un equipo caliente se vuelve lento y se daña antes. El mantenimiento limpia el computador por dentro, mejora su temperatura y permite detectar una falla a tiempo.</p>
          <p className="mt-7 text-2xl leading-snug font-semibold">Pide una visita si tu computador:</p>
          <ul className="mt-4 divide-y-3 divide-negro border-3 border-negro bg-lienzo shadow-dura-6">
            {SENALES.map((s) => (
              <li key={s} className="flex">
                <span aria-hidden="true" className="flex w-13 shrink-0 items-center justify-center border-r-3 border-negro bg-chicle text-2xl font-bold">!</span>
                <span className="px-4 py-3.5 text-lg leading-snug font-semibold">{s}</span>
              </li>
            ))}
          </ul>
          <Boton href={SERVICIO_PRINCIPAL.href} className="mt-9">{SERVICIO_PRINCIPAL.boton}</Boton>
        </div>
        <div data-interior className="lg:sticky lg:top-[calc(var(--nav-hueco)+1.5rem)]">
          <p data-estado className="w-fit border-3 border-b-0 border-negro bg-amarillo px-3 py-1.5 font-tecnica text-[0.9rem] font-bold">Limpio</p>
          <Interior />
        </div>
      </div>
    </Seccion>
  );
}
