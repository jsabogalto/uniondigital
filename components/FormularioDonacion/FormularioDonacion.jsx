"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STICKER_ICONS } from "@/components/Icons/Icons";
import { CompuViajero } from "@/components/Inicio/Compu";
import Boton, { Flecha } from "@/components/ui/Boton";
import { AYUDA, CAMPO, CHECK, Campo, ETIQUETA, Icono, MensajeError, Opcion, PasoFotos } from "@/components/ui/Formulario";
import Titulo from "@/components/ui/Titulo";
import MapaDireccion from "./MapaDireccion";
import { alPasarADonacion } from "@/lib/diagnostico";
import { MOTION, PRESETS } from "@/lib/tokens";
import {
  CARGADORES,
  EQUIPOS,
  ETAPAS,
  MAX_CANTIDAD,
  ORIGENES,
  enviarDonacion,
  nuevaSolicitud,
  validarPaso,
} from "@/lib/donacion";

/* ─────────────────────────────────────────────────────────────────────────────
   FormularioDonacion — formulario por pasos.

   Personal:    contacto → dirección → equipos → foto → origen
   Empresarial: contacto → empresa → dirección → equipos → foto → origen

   Arriba, un computador avanza con cada paso y cambia igual que en "Cómo donar".
   Un enlace a #donar-empresa abre de una vez la donación empresarial.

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
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const conMovimiento = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── Piezas ────────────────────────────────────────────────────────────────── */
/* El camino recorrido: el computador pasa de guardado a entregado mientras se llena el formulario */
function Avance({ indice, total }) {
  const parte = indice / total;
  return (
    <div aria-hidden="true" className="relative mr-10 ml-8 h-16 sm:mr-12 sm:ml-10 sm:h-20">
      <div className="absolute inset-x-0 bottom-1 h-4 overflow-clip border-3 border-negro bg-lienzo">
        <div className="size-full origin-left bg-chicle transition-transform duration-500 ease-out" style={{ transform: `scaleX(${parte})` }} />
      </div>
      <div className="absolute bottom-3 w-16 -translate-x-1/2 transition-[left] duration-500 ease-out sm:w-20" style={{ left: `${parte * 100}%` }}>
        <CompuViajero etapa={Math.min(3, Math.floor(parte * 4))} className="w-full" />
      </div>
    </div>
  );
}

/* Equipo con su cantidad: − 10 + (también se puede escribir el número) */
function Contador({ equipo, cantidad, onCantidad, conError }) {
  const poner = (n) => onCantidad(Math.min(MAX_CANTIDAD, Math.max(0, n)));
  const boton = (signo, etiqueta, paso, disabled) => (
    <button
      type="button"
      onClick={() => poner(cantidad + paso)}
      disabled={disabled}
      aria-label={`${etiqueta}: ${equipo}`}
      className="flex h-11 w-10 @md:w-11 shrink-0 touch-manipulation items-center justify-center font-tecnica text-2xl font-bold hover:bg-amarillo active:bg-cian disabled:bg-lienzo disabled:text-[#767676]"
    >
      <span aria-hidden="true">{signo}</span>
    </button>
  );
  return (
    <div className={`flex min-h-13 items-stretch border-3 border-negro ${cantidad ? "bg-cian" : "bg-lienzo"}`}>
      <span className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-1.5 leading-tight @md:gap-2.5 @md:px-3 font-semibold">
        <Icono paths={ICONOS[equipo]} className="size-6 max-[23.5rem]:hidden @md:size-7" />
        {equipo}
      </span>
      <div className="flex shrink-0 items-center divide-x-3 divide-negro border-l-3 border-negro bg-lienzo">
        {boton("−", "Quitar uno", -1, cantidad === 0)}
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
          className="h-11 w-9 @md:w-12 rounded-none! border-y-0! bg-transparent p-0! text-center font-tecnica text-base! font-bold"
        />
        {boton("+", "Agregar uno", 1, cantidad >= MAX_CANTIDAD)}
      </div>
    </div>
  );
}

function Grupo({ titulo, oculto, error, errorId, children, className = "" }) {
  return (
    <fieldset aria-describedby={error ? errorId : undefined} className={`min-w-0 ${className}`}>
      <legend className={oculto ? "sr-only" : `mb-3 ${ETIQUETA}`}>{titulo}</legend>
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
  const diagnosticoRef = useRef({}); // lo último que anotó el diagnóstico
  const montadoHashRef = useRef(false); // la dirección solo se mira al llegar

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

  /* Si el formulario cambia de alto, recalcula las animaciones de abajo */
  useEffect(() => {
    let espera;
    let alto = cajaRef.current.offsetHeight;
    const ro = new ResizeObserver(([{ target }]) => {
      if (target.offsetHeight === alto) return;
      alto = target.offsetHeight;
      clearTimeout(espera);
      espera = setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(cajaRef.current);
    return () => {
      clearTimeout(espera);
      ro.disconnect();
    };
  }, []);

  /* Los enlaces a #donar-empresa abren esa donación, si aún no se empezó otra */
  useEffect(() => {
    if (indice !== -1) return;
    const abrir = () => {
      setDatos((d) => ({ ...d, tipo: "empresa" }));
      setIndice(0);
    };
    const alPulsar = (e) => e.target.closest?.('a[href$="#donar-empresa"]') && abrir();
    document.addEventListener("click", alPulsar);
    const cuadro = requestAnimationFrame(() => !montadoHashRef.current && ((montadoHashRef.current = true), window.location.hash === "#donar-empresa") && abrir());
    return () => {
      document.removeEventListener("click", alPulsar);
      cancelAnimationFrame(cuadro);
    };
  }, [indice]);

  /* El diagnóstico gratis deja anotado el equipo y su estado. Nunca pisa lo que la persona escribió */
  useEffect(
    () =>
      alPasarADonacion((nuevo) => {
        const previo = diagnosticoRef.current;
        diagnosticoRef.current = nuevo;
        setDatos((d) => ({
          ...d,
          cantidades: d.cantidades === previo.cantidades || !Object.values(d.cantidades).some(Boolean) ? nuevo.cantidades : d.cantidades,
          indicaciones: d.indicaciones === previo.indicaciones || !d.indicaciones.trim() ? nuevo.indicaciones : d.indicaciones,
        }));
      }),
    []
  );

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
    <div ref={cajaRef} className="@container w-full min-w-0">
      <div ref={vistaRef}>
        {pantalla === "tipo" && (
          <>
            <Titulo ref={tituloRef} tabIndex={-1} id={tituloId} className="outline-none">¿Dónde donar tu computador?</Titulo>
            <p className="mt-3 text-ud-cuerpo text-pretty">Aquí recibimos tu computador sin importar el estado, funcione o no. Elige una opción para agendar la recolección gratis.</p>
            <div className="mt-6 grid gap-5 @md:grid-cols-2">
              {[
                ["personal", "Donación personal", "heart", "bg-chicle"],
                ["empresa", "Donación empresarial", "school", "bg-cian"],
              ].map(([tipo, label, icon, fondo]) => (
                <button key={tipo} type="button" onClick={() => elegirTipo(tipo)} className={`oprimible flex min-h-24 items-center gap-4 border-3 border-negro p-4 text-left shadow-dura-6 [--caida:6px] @md:min-h-52 @md:flex-col @md:items-start @md:justify-between @md:p-5 ${fondo}`}>
                  <span className="flex size-16 shrink-0 items-center justify-center border-3 border-negro bg-lienzo"><Icono paths={STICKER_ICONS[icon]} className="size-10" /></span>
                  <span className="flex w-full items-center justify-between gap-2 text-ud-h3 leading-tight! font-bold">
                    {label}
                    <Flecha />
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {paso && (fase === "llenando" || fase === "enviando") && (
          <form onSubmit={onSubmit} noValidate>
            <Avance indice={indice} total={pasos.length} />
            <p className="mt-4 font-tecnica text-[0.9rem] font-bold">
              Paso {indice + 1} de {pasos.length} · Donación {datos.tipo === "empresa" ? "empresarial" : "personal"}
            </p>
            <Titulo ref={tituloRef} tabIndex={-1} id={tituloId} className="mt-1 text-[2rem]! leading-tight! outline-none">{TITULOS[paso]}</Titulo>

            <div className="mt-5">
              {paso === "contacto" && (
                <div className="grid items-start gap-5 @md:grid-cols-2">
                  <Campo campo="nombre" label="Nombre" autoComplete="given-name" maxLength={60} {...campo} />
                  <Campo campo="apellido" label="Apellido" autoComplete="family-name" maxLength={60} {...campo} />
                  <Campo campo="telefono" label="Teléfono" type="tel" autoComplete="tel" maxLength={20} placeholder="300 000 0000" {...campo} />
                  <Campo campo="telefono2" label="Confirma tu teléfono" type="tel" autoComplete="off" maxLength={20} placeholder="300 000 0000" {...campo} />
                  <Campo campo="correo" label="Correo electrónico" type="email" autoComplete="email" maxLength={120} placeholder="nombre@gmail.com" {...campo} />
                  <Campo campo="correo2" label="Confirma tu correo" type="email" autoComplete="off" maxLength={120} placeholder="nombre@gmail.com" {...campo} />
                </div>
              )}

              {paso === "empresa" && (
                <div className="grid gap-5">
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
                  <MapaDireccion direccion={datos.direccion} punto={datos.punto} onPunto={(punto) => set({ punto })} marco="mt-5 border-3 border-negro bg-cemento shadow-dura-3" nota={AYUDA} />
                </>
              )}

              {paso === "equipos" && (
                <>
                  <Grupo titulo="Equipos que vas a donar y cantidad de cada uno" oculto error={errores.equipos} errorId="don-equipos-error">
                    <div className="grid gap-2.5">
                      {EQUIPOS.map((equipo) => (
                        <Contador
                          key={equipo}
                          equipo={equipo}
                          cantidad={datos.cantidades[equipo] ?? 0}
                          onCantidad={(n) => {
                            set({ cantidades: { ...datos.cantidades, [equipo]: n } });
                            setErrores(({ equipos, ...resto }) => resto);
                          }}
                          conError={Boolean(errores.equipos)}
                        />
                      ))}
                      <Opcion
                        type="checkbox"
                        name="otro"
                        label="Otro"
                        paths={ICONOS.Otro}
                        checked={datos.otro}
                        onChange={(e) => {
                          set({ otro: e.target.checked });
                          setErrores(({ equipos, otroTexto, ...resto }) => resto);
                        }}
                        className="gap-2.5! px-3!"
                      />
                    </div>
                    {datos.otro && (
                      <div className="mt-3">
                        <Campo campo="otroTexto" label="¿Qué más vas a donar?" autoFocus maxLength={200} placeholder="Una impresora y dos teclados" {...campo} />
                      </div>
                    )}
                  </Grupo>
                  <Grupo titulo="¿Los equipos tienen cargador?" error={errores.cargadores} errorId="don-cargadores-error" className="mt-7">
                    <div className="flex flex-wrap gap-3">
                      {CARGADORES.map((c) => (
                        <Opcion key={c} type="radio" name="cargadores" label={c} checked={datos.cargadores === c} onChange={() => set({ cargadores: c })} />
                      ))}
                    </div>
                  </Grupo>
                  <div className="mt-7">
                    <label htmlFor="don-indicaciones" className={ETIQUETA}>
                      Indicaciones para recogerlos <span className="font-normal">(opcional)</span>
                    </label>
                    <p id="don-indicaciones-ayuda" className={`mt-1 ${AYUDA}`}>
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
                      className={`${CAMPO} resize-y`}
                    />
                  </div>
                </>
              )}

              {paso === "foto" && <PasoFotos fotos={datos.fotos} error={errores.fotos} set={set} setErrores={setErrores} />}

              {paso === "origen" && (
                <>
                  <Grupo titulo="¿Cómo nos encontraste?" oculto error={errores.origen} errorId="don-origen-error">
                    <div className="grid gap-3 @md:grid-cols-3">
                      {ORIGENES.map((o) => (
                        <Opcion key={o} type="radio" name="origen" label={o} checked={datos.origen === o} onChange={() => set({ origen: o })} className="justify-center" />
                      ))}
                    </div>
                  </Grupo>
                  <label className="mt-7 flex items-start gap-3 leading-snug">
                    <input type="checkbox" name="autorizo" checked={datos.autorizo} onChange={(e) => set({ autorizo: e.target.checked })} className={`size-7 shrink-0 appearance-none border-3 border-negro bg-lienzo ${CHECK}`} />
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

            <div className="mt-8 flex items-center justify-between gap-3">
              <Boton type="button" variante="secundario" onClick={atras} disabled={fase === "enviando"}>Atrás</Boton>
              <Boton type="submit" disabled={fase === "enviando"}>
                {fase === "enviando" ? "Enviando…" : esUltimo ? "Enviar donación" : "Siguiente"}
              </Boton>
            </div>
            <p role="status" className="mt-3 text-right font-semibold empty:hidden">
              {fase === "enviando" ? "No cierres esta página: estamos subiendo tus fotos." : ""}
            </p>
          </form>
        )}

        {pantalla === "listo" && (
          <div>
            <div ref={chuloRef} className="w-36"><CompuViajero etapa={4} className="w-full" /></div>
            <Titulo ref={tituloRef} tabIndex={-1} id={tituloId} className="mt-5 outline-none">¡Recibimos tu donación!</Titulo>
            <p className="mt-3 text-ud-cuerpo text-pretty">Espera nuestras instrucciones: te contactaremos por teléfono o correo para coordinar la recolección.</p>
            <p className="mt-3 text-pretty">
              Te enviaremos {datos.tipo === "empresa" ? "el certificado de donación de tu empresa" : "tu certificado de donación"} entre
              5 y 7 días hábiles después del día de la recolección.
            </p>
            <p className="mt-6 w-fit border-3 border-negro bg-amarillo px-3 py-2 font-tecnica text-[0.9rem] font-bold">Solicitud {solicitudRef.current}</p>
          </div>
        )}

        {pantalla === "fallo" && (
          <div>
            <Titulo ref={tituloRef} tabIndex={-1} id={tituloId} className="outline-none">Tu donación no se completó</Titulo>
            <p role="alert" className="mt-3 text-ud-cuerpo">{fallo.mensaje}</p>
            <ol className="mt-5 divide-y-3 divide-negro border-3 border-negro">
              {ETAPAS.map(({ id, label }, i) => {
                const donde = Math.max(0, ETAPAS.findIndex((e) => e.id === fallo.etapa));
                const estado = i < donde ? "Listo" : i === donde ? "Aquí se detuvo" : "Pendiente";
                return (
                  <li key={id} className={`flex items-center gap-3 px-3 py-2.5 ${i === donde ? "bg-chicle font-bold" : ""}`}>
                    <span aria-hidden="true" className="w-5 text-center">{i < donde ? "✓" : i === donde ? "✕" : "·"}</span>
                    <span className="flex-1">{label}</span>
                    <span className="font-tecnica text-[0.9rem]">{estado}</span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-5">Tus datos siguen aquí. Puedes reintentar: la solicitud no se va a duplicar.</p>
            <div className="mt-6 flex flex-wrap justify-between gap-3">
              <Boton type="button" variante="secundario" onClick={() => { direccionRef.current = -1; setFase("llenando"); }}>Revisar mis datos</Boton>
              <Boton type="button" onClick={() => { direccionRef.current = 1; enviar(); }}>Reintentar</Boton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
