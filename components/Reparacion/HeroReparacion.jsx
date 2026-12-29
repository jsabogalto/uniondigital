"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import DonateButton from "@/components/DonateButton/DonateButton";
import MapaDireccion from "@/components/FormularioDonacion/MapaDireccion";
import { STICKER_ICONS } from "@/components/Icons/Icons";
import { recibirEnMantenimiento } from "@/lib/diagnostico";
import { roughLines } from "@/lib/rough";
import { COLORS, MOTION, PRESETS } from "@/lib/tokens";
import { MARCAS, MEJORAS, SERVICIOS, SIN_MARCA, enviarReparacion, nuevaSolicitud, validarPaso } from "@/lib/reparacion";
import Lista from "./Lista";
import PasoFotos from "./PasoFotos";

/* ─────────────────────────────────────────────────────────────────────────────
   HeroReparacion — todo el Hero es el formulario. En computador ocupa la mitad
   del alto de la pantalla, con los campos a lo ancho; en celular y tableta mide
   solo lo que necesita. En cada paso cambian el título, el texto y el beneficio
   (izquierda), y los campos (derecha). El color del panel depende del servicio.

   Títulos, textos, beneficios, opciones y envío: lib/reparacion.js
───────────────────────────────────────────────────────────────────────────── */

const H1 = "Mantenimiento y reparación de computadores en Bogotá";
const CORREO = "uniondigitaldonaciones@gmail.com";

const LISTA = [
  "Vamos a tu casa u oficina en Bogotá",
  "Reparamos computadores de todas las marcas",
  "Ampliamos la memoria RAM y cambiamos el disco",
  "Todos los servicios tienen garantía",
];

const TARJETAS = [
  { id: "actualizacion", icon: "ram", color: COLORS.sol[200], fondo: COLORS.sol[50] },
  { id: "dano", icon: "repair", color: COLORS.rosa[200], fondo: COLORS.rosa[50] },
  { id: "mantenimiento", icon: "fan", color: COLORS.menta[200], fondo: COLORS.menta[50] },
];
const COLOR_MEJORA = { ram: "bg-sol-100", ssd: "bg-cielo-100", m2: "bg-menta-100" };

const VACIO = {
  servicio: "",
  nombre: "",
  telefono: "",
  telefono2: "",
  direccion: "",
  punto: null, // { lat, lng, direccion }
  enlace: "", // enlace de Google Maps que pega la persona
  marca: "",
  fotos: [], // [{ blob, tipo, nombre, vista }]
  dano: "",
  ram: "",
  ssd: "",
  m2: "",
  autorizo: false,
  sitioWeb: "",
};

/* Título del paso */
const TITULO = "font-titulo text-3xl leading-[1.1] font-normal text-balance sm:text-4xl lg:text-3xl xl:text-4xl";

const TRAMOS = [3, 14, 25, 36, 47].map((seed) => roughLines(["M3 5H97"], seed, 5, 1.4)[0]);
const MANCHA = "M50 5C75.5 4.4 95.3 24.6 95 50C95.3 75.4 75.6 95.4 50 95C24.4 95.4 4.6 75.5 5 50C4.7 24.5 24.5 5.3 50 5Z";
const CHULO = "M29 53C34 57 39.4 62 44 67C52 55 62 44 73 34";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const conMovimiento = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── Piezas ────────────────────────────────────────────────────────────────── */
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

function MensajeError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-base leading-snug font-semibold md:text-sm">
      <span aria-hidden="true">⚠ </span>
      {children}
    </p>
  );
}

function Campo({ campo, label, ayuda, datos, errores, set, ...props }) {
  const id = `rep-${campo}`;
  const error = errores[campo];
  return (
    <div>
      <label htmlFor={id} className="text-base font-semibold md:text-sm">{label}</label>
      <input
        id={id}
        value={datos[campo]}
        onChange={(e) => set({ [campo]: e.target.value })}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-1.5 w-full text-body"
        {...props}
      />
      {ayuda && !error && <p className="mt-1 text-base leading-snug text-tinta-suave md:text-sm">{ayuda}</p>}
      <MensajeError id={`${id}-error`}>{error}</MensajeError>
    </div>
  );
}

function Chulo({ className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={`overflow-visible ${className}`}>
      <path d={MANCHA} fill={COLORS.blanco} stroke={COLORS.tinta} strokeWidth={6} />
      <path d={CHULO} fill="none" stroke={COLORS.tinta} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* Resumen del último paso */
function Resumen({ datos }) {
  const filas = [
    ["Servicio", SERVICIOS[datos.servicio].titulo],
    ["Contacto", `${datos.nombre.trim()} · ${datos.telefono.trim()}`],
    ["Dirección", datos.direccion.trim()],
    ["Equipo", `${datos.marca || SIN_MARCA} · ${datos.fotos.length} ${datos.fotos.length === 1 ? "foto" : "fotos"}`],
  ];
  if (datos.servicio === "actualizacion") filas.push(["Mejoras", MEJORAS.filter(({ id }) => datos[id]).map(({ id, corto }) => `${corto} ${datos[id]}`).join(", ")]);
  if (datos.servicio === "dano") filas.push(["Daño", datos.dano.trim()]);
  return (
    <dl className="grid gap-2 text-base leading-snug md:gap-1.5 md:text-sm">
      {filas.map(([campo, valor]) => (
        <div key={campo} className="grid grid-cols-[5.2rem_minmax(0,1fr)] md:grid-cols-[4.6rem_minmax(0,1fr)] gap-3">
          <dt className="text-tinta-suave">{campo}</dt>
          <dd className="line-clamp-2 font-semibold break-words">{valor}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ── Hero ──────────────────────────────────────────────────────────────────── */
export default function HeroReparacion({ lista = LISTA }) {
  const [datos, setDatos] = useState(VACIO);
  const [indice, setIndice] = useState(-1); // -1 = elegir el servicio
  const [errores, setErrores] = useState({});
  const [fase, setFase] = useState("llenando"); // llenando | enviando | listo | fallo
  const [fallo, setFallo] = useState("");
  const [conEnlace, setConEnlace] = useState(false); // pegar el enlace en vez de ver el mapa

  const cajaRef = useRef(null);
  const textoRef = useRef(null);
  const camposRef = useRef(null);
  const tituloRef = useRef(null);
  const chuloRef = useRef(null);
  const solicitudRef = useRef("");
  const direccionRef = useRef(1); // hacia dónde se mueve la transición
  const montadoRef = useRef(false);

  const servicio = SERVICIOS[datos.servicio];
  const pasos = servicio?.pasos ?? [];
  const actual = pasos[indice];
  const paso = actual?.id;
  const esUltimo = indice === pasos.length - 1;
  const enviando = fase === "enviando";
  const pantalla = fase === "listo" || fase === "fallo" ? fase : (paso ?? "servicio");

  const cara =
    fase === "listo"
      ? { titulo: "¡Recibimos tu solicitud!", texto: "Te llamaremos o te escribiremos por WhatsApp para acordar la visita y el valor del servicio." }
      : fase === "fallo"
        ? { titulo: "Tu solicitud no se envió", texto: fallo }
        : actual;

  const set = (cambio) => {
    setDatos((d) => ({ ...d, ...cambio }));
    setErrores((e) => {
      const resto = { ...e };
      Object.keys(cambio).forEach((k) => delete resto[k]);
      return resto;
    });
  };

  /* El texto sube desde abajo y los campos entran de lado, en cada paso */
  useIsoLayoutEffect(() => {
    const primera = !montadoRef.current;
    montadoRef.current = true;
    if (!primera) {
      tituloRef.current?.focus({ preventScroll: true });
      const caja = cajaRef.current;
      const nav = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      if (caja.getBoundingClientRect().top < nav) caja.scrollIntoView({ block: "start" });
      ScrollTrigger.refresh();
    }
    if (!conMovimiento()) return;
    const ctx = gsap.context(() => {
      const suben = gsap.utils.toArray("[data-sube]", textoRef.current).filter((el) => !primera || !el.matches("h1"));
      gsap.set(suben, { visibility: "visible" });
      gsap.from(suben, { y: 46, opacity: 0, duration: 0.75, ease: MOTION.ease.out, stagger: 0.09, delay: primera ? 0.2 : 0, clearProps: "transform,opacity" });
      if (primera) return;
      gsap.from(camposRef.current, { x: 36 * direccionRef.current, opacity: 0, duration: MOTION.dur.base, ease: MOTION.ease.out, clearProps: "transform,opacity" });
      if (chuloRef.current) gsap.fromTo(chuloRef.current, PRESETS.pop.from, { ...PRESETS.pop.to, delay: 0.15 });
    });
    return () => ctx.revert();
  }, [pantalla]);

  /* Quien viene del diagnóstico gratis empieza con el servicio elegido */
  useEffect(() => {
    const cuadro = requestAnimationFrame(() => {
      const previo = recibirEnMantenimiento();
      if (!SERVICIOS[previo?.servicio]) return;
      setDatos((d) => ({ ...d, servicio: previo.servicio, dano: previo.dano }));
      setIndice(0);
    });
    return () => cancelAnimationFrame(cuadro);
  }, []);

  const elegir = (id) => {
    direccionRef.current = 1;
    set({ servicio: id });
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
      await enviarReparacion(datos, solicitudRef.current);
      setFase("listo");
    } catch (error) {
      setFallo(error.message);
      setFase("fallo");
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (enviando || !paso) return;
    const nuevos = validarPaso(paso, datos);
    setErrores(nuevos);
    const primero = Object.keys(nuevos)[0];
    if (primero) {
      document.getElementById(`rep-${primero}`)?.focus();
      return;
    }
    direccionRef.current = 1;
    if (esUltimo) enviar();
    else setIndice((i) => i + 1);
  };

  const campo = { datos, errores, set };
  const color = TARJETAS.find((t) => t.id === datos.servicio && indice >= 0)?.color ?? COLORS.cielo[200];

  return (
    <section ref={cajaRef} id="solicitar" aria-label="Solicita tu reparación a domicilio" className="container-site overflow-x-clip text-tinta">
      <div
        className="grid gap-3 rounded-card p-2.5 pt-3.5 transition-colors duration-700 ease-soft sm:p-6 md:rounded-panel lg:min-h-[max(50svh,25.5rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] lg:content-stretch lg:gap-7 lg:p-5 xl:gap-9"
        style={{ background: color }}
      >
        {/* ── Título, texto y beneficio del paso ── */}
        <div ref={textoRef} key={pantalla} className="flex min-w-0 flex-col justify-center max-sm:px-1 lg:pl-3">
          {cara ? (
            <>
              <h1 className="mb-1.5 font-sans text-sm leading-snug font-semibold lg:mb-2">{H1}</h1>
              <h2 ref={tituloRef} tabIndex={-1} data-sube className={`${TITULO} outline-none`}>{cara.titulo}</h2>
              <p data-sube role={fase === "fallo" ? "alert" : undefined} className="mt-2 text-lg leading-normal text-pretty lg:mt-3 lg:text-base">{cara.texto}</p>
              {cara.beneficio && (
                <div data-sube className="mt-2 flex items-start gap-2.5 sm:mt-3 sm:gap-3 lg:mt-5">
                  <Chulo className="size-6 shrink-0 sm:mt-0.5 lg:size-8" />
                  <div className="min-w-0">
                    <p className="text-lg leading-snug font-bold">{cara.beneficio[0]}</p>
                    <p className="text-base leading-snug sm:leading-normal">{cara.beneficio[1]}</p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <h1 ref={tituloRef} tabIndex={-1} data-sube className={`${TITULO} outline-none`}>{H1}</h1>
              <p data-sube className="mt-2 text-lg leading-normal text-pretty motion-safe:invisible lg:mt-3 lg:text-base">Un servicio profesional de la fundación, a domicilio. Con lo que pagas nos ayudas a financiar la donación de computadores a niños y colegios.</p>
              <ul className="mt-3 grid gap-2 pb-1 lg:gap-1.5 lg:pb-0">
                {lista.map((texto) => (
                  <li key={texto} data-sube className="flex items-start gap-2.5 text-lg leading-snug font-medium motion-safe:invisible lg:text-base">
                    <Chulo className="size-6 shrink-0" />
                    {texto}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* ── Campos del paso ── */}
        <div className="flex min-w-0 flex-col justify-center overflow-x-clip rounded-card bg-blanco p-3 sm:p-6 md:p-5">
          <div ref={camposRef} key={pantalla}>
            {pantalla === "servicio" && (
              <>
                <h2 className="font-titulo text-2xl leading-tight font-normal sm:text-3xl md:text-2xl">¿Qué necesita tu computador?</h2>
                <p className="mt-1.5 text-lg leading-snug md:mt-1 md:text-base">Pulsa una de estas opciones para empezar tu solicitud.</p>
                <div className="mt-4 grid gap-3 md:mt-3 md:gap-2.5 md:grid-cols-3">
                  {TARJETAS.map(({ id, icon, color: tono, fondo }, i) => (
                    <DonateButton
                      key={id}
                      as="button"
                      size="card"
                      onClick={() => elegir(id)}
                      fill={fondo}
                      pressedFill={tono}
                      pressedColor={COLORS.tinta}
                      seed={33 + i * 8}
                      className="w-[calc(100%-6px)] justify-start! px-3! py-3! text-left sm:px-5! md:items-start! md:px-4! md:py-3!"
                      contentClassName="relative flex w-full items-center gap-3 sm:gap-4 md:flex-col md:items-start md:gap-2"
                    >
                      <Sticker icon={icon} bg={tono} className="size-12 shrink-0 transition-transform duration-300 ease-pop group-hover:scale-110 group-hover:-rotate-8 sm:size-14 md:size-12" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-titulo text-xl leading-tight font-normal text-balance sm:text-2xl md:text-xl">{SERVICIOS[id].titulo}</span>
                        <span className="mt-1 block text-base leading-snug font-normal md:text-[0.95rem]">{SERVICIOS[id].descripcion}</span>
                      </span>
                      {/* Flecha: indica que se puede pulsar */}
                      <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" className="size-7 shrink-0 transition-transform duration-300 ease-pop group-hover:translate-x-1 md:absolute md:top-2 md:right-0">
                        <path d="M5 16.6C11 15.6 19 16.4 26.6 15.8" />
                        <path d="M18.4 7.6C20.6 11 23.4 13.8 27 15.8C23.6 17.8 20.4 20.8 18.6 24.6" />
                      </svg>
                    </DonateButton>
                  ))}
                </div>
              </>
            )}

            {paso && (fase === "llenando" || enviando) && (
              <form onSubmit={onSubmit} noValidate>
                {/* Progreso */}
                <div aria-hidden="true" className="flex gap-1.5">
                  {pasos.map((p, i) => (
                    <svg key={p.id} viewBox="0 0 100 10" preserveAspectRatio="none" className="h-2.5 w-0 min-w-0 flex-1 overflow-visible">
                      <path d={TRAMOS[i]} fill="none" stroke={i <= indice ? COLORS.tinta : COLORS.concreto} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
                    </svg>
                  ))}
                </div>
                <p className="mt-2 text-base text-tinta-suave md:text-sm">Paso {indice + 1} de {pasos.length} · {servicio.titulo}</p>

                <div className="mt-2.5 grid gap-3 sm:mt-3 sm:gap-4">
                  {paso === "contacto" && (
                    <div className="grid gap-3 sm:gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
                      <Campo campo="nombre" label="Nombre" autoComplete="name" maxLength={80} {...campo} />
                      <div className="grid grid-cols-2 items-start gap-3 sm:gap-4">
                        <Campo campo="telefono" label="Teléfono" type="tel" autoComplete="tel" maxLength={20} placeholder="300 000 0000" {...campo} />
                        <Campo campo="telefono2" label="Repite el teléfono" type="tel" autoComplete="off" maxLength={20} placeholder="300 000 0000" {...campo} />
                      </div>
                    </div>
                  )}

                  {paso === "direccion" && (
                    <div className="md:grid md:grid-cols-2 md:gap-x-5">
                      <Campo campo="direccion" label="Dirección, barrio y ciudad" autoComplete="street-address" maxLength={160} placeholder="Calle 45 # 12-30, Chapinero, Bogotá" {...campo} />
                      {conEnlace ? (
                        <div className="max-md:mt-4 md:row-span-2">
                          <Campo
                            campo="enlace"
                            label="Enlace de Google Maps (opcional)"
                            ayuda="En Google Maps toca Compartir, copia el enlace y pégalo aquí."
                            inputMode="url"
                            autoComplete="off"
                            maxLength={1200}
                            placeholder="https://maps.app.goo.gl/…"
                            {...campo}
                          />
                        </div>
                      ) : (
                        // El mapa se ajusta al alto de la pantalla
                        <div className="[&_.h-52]:h-[clamp(6rem,22svh,15rem)] max-sm:[&_.h-52]:h-[clamp(5rem,16svh,9rem)] md:row-span-2 md:[&_.h-52]:h-34 md:[&>div]:mt-0">
                          <MapaDireccion direccion={datos.direccion} punto={datos.punto} onPunto={(punto) => set({ punto })} />
                        </div>
                      )}
                      <button type="button" onClick={() => setConEnlace((v) => !v)} className="link-accent mt-3 text-base md:text-sm w-fit self-start text-left font-semibold">
                        {conEnlace ? "Volver al mapa" : "Prefiero pegar mi enlace de Google Maps"}
                      </button>
                    </div>
                  )}

                  {paso === "equipo" && (
                    <div className="grid gap-3 sm:gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
                      <div>
                        <label htmlFor="rep-marca" className="text-base font-semibold md:text-sm">Marca <span className="font-normal">(opcional)</span></label>
                        <Lista
                          id="rep-marca"
                          valor={datos.marca}
                          opciones={[{ valor: "", texto: SIN_MARCA }, ...MARCAS.map((m) => ({ valor: m, texto: m }))]}
                          onCambio={(marca) => set({ marca })}
                          className="mt-1.5"
                        />
                      </div>
                      <div>
                        <p className="mb-1.5 text-base font-semibold md:text-sm">Foto del computador <span className="font-normal">(hasta 5)</span></p>
                        <PasoFotos fotos={datos.fotos} set={set} setErrores={setErrores} />
                        <MensajeError id="rep-fotos-error">{errores.fotos}</MensajeError>
                      </div>
                    </div>
                  )}

                  {paso === "dano" && (
                    <div>
                      <label htmlFor="rep-dano" className="text-base font-semibold md:text-sm">Describe el daño</label>
                      <textarea
                        id="rep-dano"
                        maxLength={800}
                        value={datos.dano}
                        onChange={(e) => set({ dano: e.target.value })}
                        aria-invalid={errores.dano ? true : undefined}
                        aria-describedby={errores.dano ? "rep-dano-error" : undefined}
                        placeholder="Desde ayer no enciende. Se le cayó agua en el teclado y solo parpadea la luz de carga."
                        className="mt-1.5 block h-[clamp(7rem,24svh,13rem)] w-full resize-none md:h-30 text-body"
                      />
                      <MensajeError id="rep-dano-error">{errores.dano}</MensajeError>
                    </div>
                  )}

                  {paso === "mejora" && (
                    <div className="grid gap-2 md:grid-cols-3">
                      {MEJORAS.map(({ id, titulo, mejora, valores }) => (
                        <div key={id} className={`grid grid-cols-[minmax(0,1fr)_8.8rem] items-center gap-x-3 gap-y-1 rounded-[1.1rem] px-3 py-2 sm:grid-cols-[minmax(0,1fr)_9rem] sm:px-4 md:flex md:flex-col md:items-stretch md:gap-1.5 md:p-3.5 ${COLOR_MEJORA[id]}`}>
                          <label htmlFor={`rep-${id}`} className="text-lg leading-tight font-bold sm:self-end md:self-start">{titulo}</label>
                          <p id={`rep-${id}-mejora`} className="text-base leading-snug md:text-sm max-sm:order-last max-sm:col-span-2 sm:col-start-1 sm:row-start-2 sm:self-start md:flex-1">{mejora}</p>
                          <Lista
                            id={`rep-${id}`}
                            valor={datos[id]}
                            opciones={[{ valor: "", texto: "Sin cambio" }, ...valores.map((v) => ({ valor: v, texto: v }))]}
                            onCambio={(v) => {
                              set({ [id]: v });
                              setErrores(({ ram, ...resto }) => resto);
                            }}
                            describe={`rep-${id}-mejora${errores.ram ? " rep-mejora-error" : ""}`}
                            className="w-full sm:col-start-2 sm:row-span-2 sm:row-start-1"
                          />
                        </div>
                      ))}
                      <div className="md:col-span-3 empty:hidden"><MensajeError id="rep-mejora-error">{errores.ram}</MensajeError></div>
                    </div>
                  )}

                  {paso === "confirmar" && (
                    <div className="grid gap-3 sm:gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-6">
                      <Resumen datos={datos} />
                      <div>
                        <label className="flex items-start gap-3 text-base leading-snug md:text-sm">
                          <input
                            id="rep-autorizo"
                            type="checkbox"
                            checked={datos.autorizo}
                            onChange={(e) => set({ autorizo: e.target.checked })}
                            aria-describedby={errores.autorizo ? "rep-autorizo-error" : undefined}
                            className="mt-0.5 size-5 shrink-0 accent-tinta"
                          />
                          <span>
                            Autorizo a Unión Digital, de la Fundación Ambiental Reciclando Unidos, a usar mis datos solo para esta solicitud. Puedo
                            pedir que los corrijan o borren en <span className="wrap-anywhere">{CORREO}</span>.
                          </span>
                        </label>
                        <MensajeError id="rep-autorizo-error">{errores.autorizo}</MensajeError>
                        {/* Trampa para bots: las personas no la ven */}
                        <div aria-hidden="true" className="absolute -left-[9999px]">
                          <input name="sitio_web" tabIndex={-1} autoComplete="off" value={datos.sitioWeb} onChange={(e) => set({ sitioWeb: e.target.value })} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 sm:mt-4">
                  <Boton secundario onClick={atras} disabled={enviando}>Atrás</Boton>
                  <Boton type="submit" disabled={enviando}>{enviando ? "Enviando…" : esUltimo ? "Enviar solicitud" : "Siguiente"}</Boton>
                </div>
                <p role="status" className="text-small mt-2 text-right empty:hidden">{enviando ? "No cierres esta página: estamos subiendo tus fotos." : ""}</p>
              </form>
            )}

            {pantalla === "listo" && (
              <div className="py-4 text-center">
                <svg ref={chuloRef} aria-hidden="true" viewBox="0 0 100 100" className="mx-auto size-36 overflow-visible">
                  <path d={MANCHA} fill={color} stroke={COLORS.tinta} strokeWidth={3} />
                  <path d={CHULO} fill="none" stroke={COLORS.tinta} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <p className="text-body mt-6">Número de solicitud: <strong>{solicitudRef.current}</strong></p>
              </div>
            )}

            {pantalla === "fallo" && (
              <>
                <p className="text-lead">Tus datos siguen aquí. Puedes reintentar: la solicitud no se va a duplicar.</p>
                <div className="mt-6 flex flex-wrap justify-between gap-3">
                  <Boton secundario onClick={() => { direccionRef.current = -1; setFase("llenando"); }}>Revisar mis datos</Boton>
                  <Boton onClick={() => { direccionRef.current = 1; enviar(); }}>Reintentar</Boton>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}