"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CajaDibujada from "@/components/CajaDibujada/CajaDibujada";
import DonateButton from "@/components/DonateButton/DonateButton";
import { STICKER_ICONS } from "@/components/Icons/Icons";
import MapaDireccion from "./MapaDireccion";
import { roughLines } from "@/lib/rough";
import { COLORS, MOTION, PRESETS } from "@/lib/tokens";
import {
  CARGADORES,
  EQUIPOS,
  ETAPAS,
  MAX_CANTIDAD,
  MAX_FOTOS,
  ORIGENES,
  PESO_MAXIMO,
  enviarDonacion,
  nuevaSolicitud,
  prepararFoto,
  validarPaso,
} from "@/lib/donacion";

/* ─────────────────────────────────────────────────────────────────────────────
   FormularioDonacion — formulario por pasos.

   Personal:    contacto → dirección → equipos → foto → origen
   Empresarial: contacto → empresa → dirección → equipos → foto → origen

   Opciones, validaciones y envío: lib/donacion.js
───────────────────────────────────────────────────────────────────────────── */

const PASOS = {
  personal: ["contacto", "direccion", "equipos", "foto", "origen"],
  empresa: ["contacto", "empresa", "direccion", "equipos", "foto", "origen"],
};

const TITULOS = {
  contacto: "¿Quién nos entrega los equipos?",
  empresa: "Datos de la empresa",
  direccion: "¿Dónde los recogemos?",
  equipos: "¿Qué vas a donar?",
  foto: "Muéstranos los equipos",
  origen: "¿Cómo nos encontraste?",
};

const VACIO = {
  tipo: "",
  nombre: "",
  apellido: "",
  telefono: "",
  telefono2: "",
  correo: "",
  correo2: "",
  empresa: "",
  nit: "",
  direccion: "",
  punto: null, // { lat, lng, direccion }
  cantidades: {}, // { "Portátiles": 10 }
  otro: false,
  otroTexto: "",
  cargadores: "",
  indicaciones: "",
  fotos: [], // [{ blob, tipo, nombre, vista }]
  origen: "",
  autorizo: false,
  sitioWeb: "",
};

/* ── Dibujos: todos de una sola línea ──────────────────────────────────────── */
const ICONOS = {
  "Portátiles": STICKER_ICONS.laptop,
  "Computadores de escritorio": [
    "M5 14C16 13 30 13 41 14C42.4 14.2 43 15 43 16.4L42.6 37C42.6 38.4 42 39 40.6 39L5.4 39.4C4 39.4 3.4 38.6 3.4 37.2L3 16.4C3 15 3.6 14.2 5 14Z",
    "M23 40V50M13 51C20 50.4 26 50.4 33 51",
    "M49 14C53 13.6 57 13.6 60 14L60.4 51C57 51.6 52 51.6 48.6 51Z",
    "M53 21H56",
  ],
  Tablets: [
    "M16 6C27 5.4 38 5.4 48 6C50 6.2 51 7.2 51 9L51.4 55C51.4 57 50.4 58 48.6 58L15.6 58.4C13.8 58.4 12.8 57.4 12.8 55.6L12.6 9C12.6 7.2 14 6.2 16 6Z",
    "M13 48.6C26 48 38 48 51 48.6M31 53.4H33",
  ],
  "Todo en uno": [
    "M8 8C24 7.4 40 7.4 56 8C57.6 8.2 58.4 9 58.4 10.6L58 45C58 46.6 57.2 47.4 55.6 47.4L8.6 47.8C7 47.8 6 47 6 45.4L5.6 10.6C5.6 9 6.4 8.2 8 8Z",
    "M6 37.4C23 36.8 41 36.8 58 37.4M31 42.4H33",
    "M26 48L23 57.4M38 48L41 57.4M17 57.6C27 57 37 57 47 57.6",
  ],
  Monitores: STICKER_ICONS.monitor,
  Servidores: [
    "M9 8C24 7.4 40 7.4 55 8L55.4 22C40 22.6 24 22.6 8.6 22Z",
    "M9 25C24 24.4 40 24.4 55 25L55.4 39C40 39.6 24 39.6 8.6 39Z",
    "M9 42C24 41.4 40 41.4 55 42L55.4 56C40 56.6 24 56.6 8.6 56Z",
    "M15 15H18M15 32H18M15 49H18M34 15H48M34 32H48M34 49H48",
  ],
  Celulares: [
    "M22 5C29 4.4 36 4.4 42 5C44 5.2 45 6.2 45 8L45.4 56C45.4 58 44.4 59 42.6 59L21.6 59.4C19.8 59.4 18.8 58.4 18.8 56.6L18.6 8C18.6 6.2 20 5.2 22 5Z",
    "M28 11H36M30.6 53H33.4",
  ],
  Otro: [
    "M8 20L32 8L56 20L55.6 46L32 57.4L8.4 46Z",
    "M8 20L32 31.4L56 20M32 31.4V57.4M20 14L44 25.6V34",
  ],
};
/* Botones de cantidad: círculo dibujado con − o + */
const CIRCULO = "M20 4C29 3.8 36.1 11 36 20C36.1 29 29 36.1 20 36C11 36.1 3.9 29 4 20C3.9 11 11 4.1 20 4Z";
const MENOS = [CIRCULO, "M13 20.2C17.6 19.8 22.4 19.8 27 20.2"];
const MAS = [...MENOS, "M20.2 13C19.8 17.6 19.8 22.4 20.2 27"];
const CAMARA = [
  "M8 20C12 19.6 16 19.8 20 19.6L25 12H39L44 19.6C48 19.8 52 19.6 56 20C57.4 20.2 58 21 58 22.4L57.6 49C57.6 50.6 57 51.2 55.4 51.2L8.6 51.6C7 51.6 6.4 50.8 6.4 49.4L6 22.4C6 21 6.6 20.2 8 20Z",
  "M32 25C38 25 42.4 29.4 42.4 35C42.4 40.8 38 45 32 45C26 45 21.6 40.8 21.6 35C21.6 29.4 26 25 32 25Z",
];
const TRAMOS = [3, 14, 25, 36, 47, 58].map((seed) => roughLines(["M3 5H97"], seed, 5, 1.4)[0]);
const MANCHA = "M50 5C75.5 4.4 95.3 24.6 95 50C95.3 75.4 75.6 95.4 50 95C24.4 95.4 4.6 75.5 5 50C4.7 24.5 24.5 5.3 50 5Z";
const CHULO = "M29 53C34 57 39.4 62 44 67C52 55 62 44 73 34";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const conMovimiento = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── Piezas ────────────────────────────────────────────────────────────────── */
const FOCO =
  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-tinta has-focus-visible:outline-dashed";

/* Tecla dibujada: principal = negra, secundaria = blanca que se pone negra al oprimir */
function Boton({ secundario = false, children, ...props }) {
  return (
    <DonateButton
      as="button"
      size="sm"
      seed={secundario ? 4 : 9}
      {...(secundario ? {} : { fill: COLORS.tinta, color: COLORS.blanco })}
      {...props}
    >
      {children}
    </DonateButton>
  );
}

/* Ícono dentro de una mancha de color */
function Sticker({ icon, bg, className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={`overflow-visible ${className}`}>
      <path d={MANCHA} fill={bg} stroke={COLORS.tinta} strokeWidth={3} />
      <g transform="translate(20 20) scale(0.94)" fill="none" stroke={COLORS.tinta} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
        {STICKER_ICONS[icon].map((d, i) => <path key={i} d={d} />)}
      </g>
    </svg>
  );
}

/* Opción dibujada (checkbox o radio): se rellena de color al elegirla */
function Opcion({ type, name, label, checked, onChange, seed, color = COLORS.sol[200], paths, className = "" }) {
  return (
    <CajaDibujada
      as="label"
      fill={checked ? color : COLORS.blanco}
      strokeWidth={checked ? 2.6 : 2}
      radius={16}
      seed={seed}
      className={`flex min-h-12 items-center gap-3 px-4 py-2.5 leading-tight font-medium transition-transform duration-200 ease-press hover:-rotate-1 active:scale-95 ${FOCO} ${className}`}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="absolute inset-0 size-full opacity-0" />
      {paths && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="size-7 shrink-0 overflow-visible">
          {paths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={COLORS.tinta} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </svg>
      )}
      <span>{label}</span>
    </CajaDibujada>
  );
}

/* Equipo con su cantidad (tarjeta en celular, fila desde 640 px): − 10 + (también se puede escribir el número) */
function Contador({ equipo, cantidad, onCantidad, seed, conError }) {
  const poner = (n) => onCantidad(Math.min(MAX_CANTIDAD, Math.max(0, n)));
  const boton = (paths, etiqueta, paso, disabled) => (
    <button
      type="button"
      onClick={() => poner(cantidad + paso)}
      disabled={disabled}
      aria-label={`${etiqueta}: ${equipo}`}
      className="size-9 shrink-0 touch-manipulation transition-transform duration-200 ease-press hover:scale-110 active:scale-90 disabled:pointer-events-none disabled:opacity-35 sm:size-10 xl:size-9"
    >
      <svg aria-hidden="true" viewBox="0 0 40 40" className="size-full overflow-visible">
        {paths.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={COLORS.tinta} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </svg>
    </button>
  );
  return (
    <CajaDibujada
      as="div"
      fill={cantidad ? COLORS.sol[200] : COLORS.blanco}
      strokeWidth={cantidad ? 2.6 : 2}
      radius={16}
      seed={seed}
      className="flex min-h-14 flex-col items-center justify-center gap-1.5 px-1.5 py-3 text-center sm:flex-row sm:gap-2.5 sm:px-3 sm:py-2 sm:text-left"
    >
      <svg aria-hidden="true" viewBox="0 0 64 64" className="size-7 shrink-0 overflow-visible">
        {ICONOS[equipo].map((d, i) => (
          <path key={i} d={d} fill="none" stroke={COLORS.tinta} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </svg>
      <span className="text-small flex min-h-9 min-w-0 items-center leading-tight font-medium sm:min-h-0 sm:flex-1">{equipo}</span>
      <div className="flex shrink-0 items-center">
        {boton(MENOS, "Quitar uno", -1, cantidad === 0)}
        <input
          name="equipos"
          inputMode="numeric"
          autoComplete="off"
          maxLength={3}
          value={cantidad}
          onChange={(e) => poner(Number(e.target.value.replace(/\D/g, "")))}
          onFocus={(e) => e.target.select()}
          aria-label={`Cantidad: ${equipo}`}
          aria-describedby={conError ? "don-equipos-error" : undefined}
          className="w-8 border-0 bg-transparent p-0 text-center text-body font-bold sm:w-10"
        />
        {boton(MAS, "Agregar uno", 1, cantidad >= MAX_CANTIDAD)}
      </div>
    </CajaDibujada>
  );
}

function MensajeError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="text-small mt-1.5 font-semibold">
      <span aria-hidden="true">⚠ </span>
      {children}
    </p>
  );
}

function Campo({ campo, label, ayuda, datos, errores, set, ...props }) {
  const id = `don-${campo}`;
  const error = errores[campo];
  return (
    <div>
      <label htmlFor={id} className="text-small font-semibold">{label}</label>
      <input
        id={id}
        value={datos[campo]}
        onChange={(e) => set({ [campo]: e.target.value })}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-1.5 w-full text-body"
        {...props}
      />
      {ayuda && !error && <p className="text-small mt-1 text-tinta-suave">{ayuda}</p>}
      <MensajeError id={`${id}-error`}>{error}</MensajeError>
    </div>
  );
}

function Grupo({ titulo, oculto, error, errorId, children, className = "" }) {
  return (
    <fieldset aria-describedby={error ? errorId : undefined} className={className}>
      <legend className={oculto ? "sr-only" : "text-small mb-2 font-semibold"}>{titulo}</legend>
      {children}
      <MensajeError id={errorId}>{error}</MensajeError>
    </fieldset>
  );
}

/* ── Formulario ────────────────────────────────────────────────────────────── */
export default function FormularioDonacion({ tituloId = "donar-titulo" }) {
  const [datos, setDatos] = useState(VACIO);
  const [indice, setIndice] = useState(-1); // -1 = elegir tipo de donación
  const [errores, setErrores] = useState({});
  const [fase, setFase] = useState("llenando"); // llenando | enviando | listo | fallo
  const [fallo, setFallo] = useState(null); // { etapa, mensaje }

  const cajaRef = useRef(null);
  const vistaRef = useRef(null);
  const tituloRef = useRef(null);
  const chuloRef = useRef(null);
  const solicitudRef = useRef("");
  const direccionRef = useRef(1); // hacia dónde se mueve la transición
  const montadoRef = useRef(false);

  const pasos = PASOS[datos.tipo] ?? [];
  const paso = pasos[indice];
  const esUltimo = indice === pasos.length - 1;
  const pantalla = fase === "listo" || fase === "fallo" ? fase : (paso ?? "tipo");

  const set = (cambio) => {
    setDatos((d) => ({ ...d, ...cambio }));
    setErrores((e) => {
      const resto = { ...e };
      Object.keys(cambio).forEach((k) => delete resto[k]);
      return resto;
    });
  };

  /* Transición entre pasos + foco en el título (lectores de pantalla y teclado) */
  useIsoLayoutEffect(() => {
    if (!montadoRef.current) {
      montadoRef.current = true;
      return;
    }
    tituloRef.current?.focus({ preventScroll: true });
    const caja = cajaRef.current;
    const nav = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (caja.getBoundingClientRect().top < nav) caja.scrollIntoView({ block: "start" });
    ScrollTrigger.refresh(); // el alto cambió: recalcula las animaciones de abajo

    if (!conMovimiento()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        vistaRef.current,
        { x: 36 * direccionRef.current, opacity: 0 },
        { x: 0, opacity: 1, duration: MOTION.dur.base, ease: MOTION.ease.out, clearProps: "transform,opacity" }
      );
      if (chuloRef.current) gsap.fromTo(chuloRef.current, PRESETS.pop.from, { ...PRESETS.pop.to, delay: 0.15 });
    });
    return () => ctx.revert();
  }, [pantalla]);

  const elegirTipo = (tipo) => {
    direccionRef.current = 1;
    set({ tipo });
    setIndice(0);
  };

  const atras = () => {
    direccionRef.current = -1;
    setErrores({});
    setIndice((i) => i - 1);
  };

  const enviar = async () => {
    solicitudRef.current ||= nuevaSolicitud();
    setFase("enviando");
    try {
      await enviarDonacion(datos, solicitudRef.current);
      setFase("listo");
    } catch (error) {
      setFallo({ etapa: error.etapa ?? "enviar", mensaje: error.message });
      setFase("fallo");
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (fase === "enviando" || !paso) return;
    const nuevos = validarPaso(paso, datos);
    setErrores(nuevos);
    const primero = Object.keys(nuevos)[0];
    if (primero) {
      (document.getElementById(`don-${primero}`) ?? cajaRef.current.querySelector(`[name="${primero}"]`))?.focus();
      return;
    }
    direccionRef.current = 1;
    if (esUltimo) enviar();
    else setIndice((i) => i + 1);
  };

  const campo = { datos, errores, set };

  return (
    <div ref={cajaRef} className="w-full min-w-0 overflow-x-clip">
      <div ref={vistaRef}>
        {pantalla === "tipo" && (
          <>
            <h2 ref={tituloRef} tabIndex={-1} id={tituloId} className="text-h2  outline-none text-4xl">¿Dónde donar tu computador?</h2>
            <p className="text-lead mt-3">Aquí recibimos tu computador sin importar el estado, funcione o no.<br />Elige una opción para agendar la recolección gratis.</p>
            <div className="mt-7 grid gap-4 lg:grid-cols-2">
              {[
                ["personal", "Donación personal", "heart", COLORS.rosa[200], COLORS.rosa[50]],
                ["empresa", "Donación empresarial", "school", COLORS.cielo[200], COLORS.cielo[50]],
              ].map(([tipo, label, icon, bg, fondo], i) => (
                <DonateButton
                  key={tipo}
                  as="button"
                  size="card"
                  onClick={() => elegirTipo(tipo)}
                  fill={fondo}
                  pressedFill={bg}
                  pressedColor={COLORS.tinta}
                  seed={33 + i * 8}
                  contentClassName="flex items-center gap-4 lg:flex-col"
                >
                  <Sticker
                    icon={icon}
                    bg={bg}
                    className="size-16 shrink-0 transition-transform duration-300 ease-pop group-hover:scale-110 group-hover:-rotate-8 lg:size-24"
                  />
                  <span className="text-h3 font-titulo font-normal">{label}</span>
                </DonateButton>
              ))}
            </div>
          </>
        )}

        {paso && (fase === "llenando" || fase === "enviando") && (
          <form onSubmit={onSubmit} noValidate>
            {/* Progreso */}
            <div aria-hidden="true" className="flex gap-1.5">
              {pasos.map((p, i) => (
                <svg key={p} viewBox="0 0 100 10" preserveAspectRatio="none" className="h-2.5 w-0 min-w-0 flex-1 overflow-visible">
                  <path
                    d={TRAMOS[i]}
                    fill="none"
                    stroke={i <= indice ? COLORS.tinta : COLORS.concreto}
                    strokeWidth={5}
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                  />
                </svg>
              ))}
            </div>
            <p className="text-small mt-3 text-tinta-suave">
              Paso {indice + 1} de {pasos.length} · Donación {datos.tipo === "empresa" ? "empresarial" : "personal"}
            </p>
            <h2 ref={tituloRef} tabIndex={-1} id={tituloId} className="text-h2 text-4xl mt-1 outline-none">{TITULOS[paso]}</h2>

            <div className="mt-5">
              {paso === "contacto" && (
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                  <Campo campo="nombre" label="Nombre" autoComplete="given-name" maxLength={60} {...campo} />
                  <Campo campo="apellido" label="Apellido" autoComplete="family-name" maxLength={60} {...campo} />
                  <Campo campo="telefono" label="Teléfono" type="tel" autoComplete="tel" maxLength={20} placeholder="300 000 0000" {...campo} />
                  <Campo campo="telefono2" label="Confirma tu teléfono" type="tel" autoComplete="off" maxLength={20} placeholder="300 000 0000" {...campo} />
                  <Campo campo="correo" label="Correo electrónico" type="email" autoComplete="email" maxLength={120} placeholder="nombre@gmail.com" {...campo} />
                  <Campo campo="correo2" label="Confirma tu correo" type="email" autoComplete="off" maxLength={120} placeholder="nombre@gmail.com" {...campo} />
                </div>
              )}

              {paso === "empresa" && (
                <div className="grid gap-4">
                  <Campo campo="empresa" label="Nombre legal de la empresa" autoComplete="organization" maxLength={120} placeholder="Mi Empresa S.A.S." {...campo} />
                  <Campo campo="nit" label="NIT" inputMode="numeric" autoComplete="off" maxLength={16} placeholder="900123456-8" ayuda="Con el dígito de verificación, el que va después del guion." {...campo} />
                </div>
              )}

              {paso === "direccion" && (
                <>
                  <Campo
                    campo="direccion"
                    label="Dirección, barrio y ciudad"
                    autoComplete="street-address"
                    maxLength={160}
                    placeholder="Calle 45 # 12-30, Chapinero, Bogotá"
                    {...campo}
                  />
                  <MapaDireccion direccion={datos.direccion} punto={datos.punto} onPunto={(punto) => set({ punto })} />
                </>
              )}

              {paso === "equipos" && (
                <>
                  <Grupo titulo="Equipos que vas a donar y cantidad de cada uno" oculto error={errores.equipos} errorId="don-equipos-error">
                    <div className="grid gap-2.5 min-[22rem]:max-sm:grid-cols-2 xl:grid-cols-2">
                      {EQUIPOS.map((equipo, i) => (
                        <Contador
                          key={equipo}
                          equipo={equipo}
                          cantidad={datos.cantidades[equipo] ?? 0}
                          onCantidad={(n) => {
                            set({ cantidades: { ...datos.cantidades, [equipo]: n } });
                            setErrores(({ equipos, ...resto }) => resto);
                          }}
                          seed={80 + i * 5}
                          conError={Boolean(errores.equipos)}
                        />
                      ))}
                      <Opcion
                        type="checkbox"
                        name="otro"
                        label="Otro"
                        paths={ICONOS.Otro}
                        seed={118}
                        checked={datos.otro}
                        onChange={(e) => {
                          set({ otro: e.target.checked });
                          setErrores(({ equipos, otroTexto, ...resto }) => resto);
                        }}
                        className="text-small min-h-14 !gap-2.5 !px-3 max-sm:flex-col max-sm:justify-center max-sm:text-center"
                      />
                    </div>
                    {datos.otro && (
                      <div className="mt-3">
                        <Campo campo="otroTexto" label="¿Qué más vas a donar?" autoFocus maxLength={200} placeholder="Una impresora y dos teclados" {...campo} />
                      </div>
                    )}
                  </Grupo>
                  <Grupo titulo="¿Los equipos tienen cargador?" error={errores.cargadores} errorId="don-cargadores-error" className="mt-5">
                    <div className="flex flex-wrap gap-2.5">
                      {CARGADORES.map((c, i) => (
                        <Opcion key={c} type="radio" name="cargadores" label={c} color={COLORS.cielo[200]} seed={125 + i * 5} checked={datos.cargadores === c} onChange={() => set({ cargadores: c })} />
                      ))}
                    </div>
                  </Grupo>
                  <div className="mt-5">
                    <label htmlFor="don-indicaciones" className="text-small font-semibold">
                      Indicaciones para recogerlos <span className="font-normal">(opcional)</span>
                    </label>
                    <p id="don-indicaciones-ayuda" className="text-small mt-0.5 text-tinta-suave">
                      Horario, número de apartamento u oficina y por quién preguntar.
                    </p>
                    <textarea
                      id="don-indicaciones"
                      name="indicaciones"
                      rows={3}
                      maxLength={400}
                      value={datos.indicaciones}
                      onChange={(e) => set({ indicaciones: e.target.value })}
                      aria-describedby="don-indicaciones-ayuda"
                      placeholder="Torre 2, apto 501. Lunes a viernes de 8 a. m. a 12 m. Preguntar por Marta en portería."
                      className="mt-1.5 block w-full resize-y text-body"
                    />
                  </div>
                </>
              )}

              {paso === "foto" && <PasoFotos fotos={datos.fotos} error={errores.fotos} set={set} setErrores={setErrores} />}

              {paso === "origen" && (
                <>
                  <Grupo titulo="¿Cómo nos encontraste?" oculto error={errores.origen} errorId="don-origen-error">
                    <div className="grid gap-2.5 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
                      {ORIGENES.map((o, i) => (
                        <Opcion key={o} type="radio" name="origen" label={o} color={COLORS.menta[200]} seed={150 + i * 5} checked={datos.origen === o} onChange={() => set({ origen: o })} className="justify-center" />
                      ))}
                    </div>
                  </Grupo>
                  <label className="text-small mt-6 flex items-start gap-3">
                    <input type="checkbox" name="autorizo" checked={datos.autorizo} onChange={(e) => set({ autorizo: e.target.checked })} className="mt-0.5 size-5 shrink-0 accent-tinta" />
                    <span>Autorizo a la Fundación Unión Digital a usar mis datos para coordinar la recolección y enviar el certificado.</span>
                  </label>
                  <MensajeError>{errores.autorizo}</MensajeError>
                  {/* Trampa para bots: las personas no la ven */}
                  <div aria-hidden="true" className="absolute -left-[9999px]">
                    <input name="sitio_web" tabIndex={-1} autoComplete="off" value={datos.sitioWeb} onChange={(e) => set({ sitioWeb: e.target.value })} />
                  </div>
                </>
              )}
            </div>

            <div className="mt-7 flex items-center justify-between gap-3">
              <Boton secundario onClick={atras} disabled={fase === "enviando"}>Atrás</Boton>
              <Boton type="submit" disabled={fase === "enviando"}>
                {fase === "enviando" ? "Enviando…" : esUltimo ? "Enviar donación" : "Siguiente"}
              </Boton>
            </div>
            <p role="status" className="text-small mt-3 text-right empty:hidden">
              {fase === "enviando" ? "No cierres esta página: estamos subiendo tus fotos." : ""}
            </p>
          </form>
        )}

        {pantalla === "listo" && (
          <div className="text-center">
            <svg ref={chuloRef} aria-hidden="true" viewBox="0 0 100 100" className="mx-auto size-32 overflow-visible">
              <path d={MANCHA} fill={COLORS.menta[200]} stroke={COLORS.tinta} strokeWidth={3} />
              <path d={CHULO} fill="none" stroke={COLORS.tinta} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h2 ref={tituloRef} tabIndex={-1} id={tituloId} className="text-h2 mt-5 outline-none">¡Recibimos tu donación!</h2>
            <p className="text-lead mx-auto mt-4 max-w-md">
              Espera nuestras instrucciones: te contactaremos por teléfono o correo para coordinar la recolección.
            </p>
            <p className="mx-auto mt-4 max-w-md">
              Te enviaremos {datos.tipo === "empresa" ? "el certificado de donación de tu empresa" : "tu certificado de donación"} entre
              5 y 7 días hábiles después del día de la recolección.
            </p>
            <p className="text-small mt-5 text-tinta-suave">Número de solicitud: <strong>{solicitudRef.current}</strong></p>
          </div>
        )}

        {pantalla === "fallo" && (
          <div>
            <h2 ref={tituloRef} tabIndex={-1} id={tituloId} className="text-h2 outline-none">Tu donación no se completó</h2>
            <p role="alert" className="text-lead mt-3">{fallo.mensaje}</p>
            <ol className="mt-5 grid gap-2.5">
              {ETAPAS.map(({ id, label }, i) => {
                const donde = Math.max(0, ETAPAS.findIndex((e) => e.id === fallo.etapa));
                const estado = i < donde ? "Listo" : i === donde ? "Aquí se detuvo" : "Pendiente";
                return (
                  <li key={id} className={`flex items-center gap-3 rounded-input px-3 py-2 ${i === donde ? "bg-rosa-100 font-semibold" : ""}`}>
                    <span aria-hidden="true" className="w-5 text-center">{i < donde ? "✓" : i === donde ? "✕" : "·"}</span>
                    <span className="flex-1">{label}</span>
                    <span className="text-small">{estado}</span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-5">Tus datos siguen aquí. Puedes reintentar: la solicitud no se va a duplicar.</p>
            <div className="mt-6 flex flex-wrap justify-between gap-3">
              <Boton secundario onClick={() => { direccionRef.current = -1; setFase("llenando"); }}>Revisar mis datos</Boton>
              <Boton onClick={() => { direccionRef.current = 1; enviar(); }}>Reintentar</Boton>
            </div>
          </div>
        )}
      </div>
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
        className="absolute -top-2 -right-2 flex size-8 items-center justify-center rounded-pill border-2 border-tinta bg-blanco font-bold transition-transform duration-200 ease-press hover:scale-110 active:scale-95"
      >
        <span aria-hidden="true">✕</span>
      </button>
    </li>
  );
}

function PasoFotos({ fotos, error, set, setErrores }) {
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
        <ul className="mb-4 grid grid-cols-3 gap-3 pt-2 pr-2 sm:grid-cols-5 md:grid-cols-3 lg:grid-cols-5">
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
        <CajaDibujada
          as="label"
          fill={fotos.length ? COLORS.menta[50] : COLORS.sol[50]}
          strokeWidth={2.4}
          radius={24}
          seed={64}
          className={`flex flex-col items-center justify-center gap-2 p-5 text-center ${fotos.length ? "min-h-32" : "min-h-56"} ${FOCO}`}
        >
          {/* Sin "capture": iPhone y Android ofrecen cámara, galería o archivos */}
          <input
            id="don-fotos"
            type="file"
            multiple
            accept="image/*,.heic,.heif"
            onChange={onChange}
            disabled={preparando}
            aria-label="Fotos de los equipos"
            className="absolute inset-0 size-full opacity-0"
          />
          <svg aria-hidden="true" viewBox="0 0 64 64" className={`overflow-visible ${fotos.length ? "size-10" : "size-16"}`}>
            {CAMARA.map((d, i) => <path key={i} d={d} fill="none" stroke={COLORS.tinta} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />)}
          </svg>
          <span className="font-semibold">
            {preparando ? "Preparando tus fotos…" : fotos.length ? "Agregar más fotos" : "Toma o elige fotos"}
          </span>
          {!fotos.length && !preparando && <span className="text-small">Hasta {MAX_FOTOS}, de cualquier tamaño y formato de imagen.</span>}
        </CajaDibujada>
      )}
      <p role="status" className="text-small mt-2 empty:hidden">
        {fotos.length ? `${fotos.length} de ${MAX_FOTOS} fotos listas` : ""}
      </p>
      <MensajeError id="don-fotos-error">{error}</MensajeError>
    </div>
  );
}