"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MapaDireccion from "@/components/FormularioDonacion/MapaDireccion";
import { STICKER_ICONS } from "@/components/Icons/Icons";
import { CompuViajero } from "@/components/Inicio/Compu";
import Boton, { Flecha } from "@/components/ui/Boton";
import { AYUDA, CAMPO, CHECK, Campo, ETIQUETA, Icono, MensajeError, PasoFotos } from "@/components/ui/Formulario";
import Titulo from "@/components/ui/Titulo";
import { recibirEnMantenimiento } from "@/lib/diagnostico";
import { ENLACES_SERVICIO, PRECIO } from "@/lib/mantenimiento";
import { MARCAS, MEJORAS, SERVICIOS, SIN_MARCA, enviarReparacion, nuevaSolicitud, validarPaso } from "@/lib/reparacion";
import { MOTION, PRESETS } from "@/lib/tokens";
import Lista from "./Lista";

/* ─────────────────────────────────────────────────────────────────────────────
   FormularioServicio — solicitud de mantenimiento, reparación o actualización, por pasos.
   Se puede empezar de tres formas: eligiendo aquí el servicio, con un enlace de ENLACES_SERVICIO
   (los botones de los planes) o desde el diagnóstico gratis, que ya trae descrito el daño.

   Títulos, textos, opciones y envío: lib/reparacion.js
───────────────────────────────────────────────────────────────────────────── */

const CORREO = "uniondigitaldonaciones@gmail.com";
const ENLACE = "font-semibold text-enlace underline decoration-2 underline-offset-4";

const TARJETAS = [
  { id: "mantenimiento", icon: "fan", fondo: "bg-amarillo" },
  { id: "dano", icon: "repair", fondo: "bg-chicle" },
  { id: "actualizacion", icon: "ram", fondo: "bg-cian" },
];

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

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* Resumen del último paso */
function Resumen({ datos }) {
  const filas = [
    ["Servicio", SERVICIOS[datos.servicio].titulo],
    ["Precio", datos.servicio === "mantenimiento" ? `${PRECIO.texto} por equipo` : "Según cotización"],
    ["Contacto", `${datos.nombre.trim()} · ${datos.telefono.trim()}`],
    ["Dirección", datos.direccion.trim()],
    ["Equipo", `${datos.marca || SIN_MARCA} · ${datos.fotos.length} ${datos.fotos.length === 1 ? "foto" : "fotos"}`],
  ];
  if (datos.servicio === "actualizacion") filas.push(["Mejoras", MEJORAS.filter(({ id }) => datos[id]).map(({ id, corto }) => `${corto} ${datos[id]}`).join(", ")]);
  if (datos.servicio === "dano") filas.push(["Daño", datos.dano.trim()]);
  return (
    <dl className="divide-y-3 divide-negro border-3 border-negro">
      {filas.map(([campo, valor]) => (
        <div key={campo} className="grid grid-cols-[6.75rem_minmax(0,1fr)]">
          <dt className="flex items-center border-r-3 border-negro bg-amarillo px-3 py-2 font-tecnica text-[0.85rem] font-bold">{campo}</dt>
          <dd className="px-3 py-2 leading-snug font-semibold"><span className="line-clamp-3 break-words">{valor}</span></dd>
        </div>
      ))}
    </dl>
  );
}

export default function FormularioServicio({ tituloId }) {
  const [datos, setDatos] = useState(VACIO);
  const [indice, setIndice] = useState(-1); // -1 = elegir el servicio
  const [errores, setErrores] = useState({});
  const [fase, setFase] = useState("llenando"); // llenando | enviando | listo | fallo
  const [fallo, setFallo] = useState("");
  const [solicitud, setSolicitud] = useState(""); // se conserva al reintentar: así no se duplica
  const [conEnlace, setConEnlace] = useState(false); // pegar el enlace en vez de ver el mapa

  const cajaRef = useRef(null);
  const vistaRef = useRef(null);
  const tituloRef = useRef(null);
  const compuRef = useRef(null);
  const sentidoRef = useRef(1); // hacia dónde se mueve la transición
  const montadoRef = useRef(false);
  const llegadaRef = useRef(false); // el diagnóstico y la dirección solo se miran al llegar

  const servicio = SERVICIOS[datos.servicio];
  const pasos = servicio?.pasos ?? [];
  const actual = pasos[indice];
  const paso = actual?.id;
  const esUltimo = indice === pasos.length - 1;
  const enviando = fase === "enviando";
  const pantalla = fase === "listo" || fase === "fallo" ? fase : (paso ?? "servicio");

  const set = (cambio) => {
    setDatos((d) => ({ ...d, ...cambio }));
    setErrores((e) => {
      const resto = { ...e };
      Object.keys(cambio).forEach((k) => delete resto[k]);
      return resto;
    });
  };

  /* Entre pasos: el foco pasa al título (teclado y lectores de pantalla) y los campos entran de lado */
  useIsoLayoutEffect(() => {
    if (!montadoRef.current) {
      montadoRef.current = true;
      return;
    }
    tituloRef.current?.focus({ preventScroll: true });
    const caja = cajaRef.current;
    const nav = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (caja.getBoundingClientRect().top < nav) caja.scrollIntoView({ block: "start" });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(vistaRef.current, { x: 36 * sentidoRef.current, opacity: 0 }, { x: 0, opacity: 1, duration: MOTION.dur.base, ease: MOTION.ease.out, clearProps: "transform,opacity" });
      if (compuRef.current) gsap.fromTo(compuRef.current, PRESETS.pop.from, { ...PRESETS.pop.to, delay: 0.15 });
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

  /* Botones de los planes: abren el formulario en ese servicio sin borrar lo que ya se escribió */
  useEffect(() => {
    if (enviando) return;
    const abrir = (id, dano) => {
      sentidoRef.current = 1;
      const terminado = fase === "listo";
      if (id === datos.servicio && indice >= 0 && !terminado) return;
      setDatos((d) => ({ ...(terminado ? VACIO : d), servicio: id, ...(dano && { dano }) }));
      if (terminado) setSolicitud("");
      setErrores({});
      setFase("llenando");
      setIndice(0);
    };
    const alPulsar = (e) => {
      const id = ENLACES_SERVICIO[e.target.closest?.("a[href]")?.hash];
      if (id) abrir(id);
    };
    const alCambiar = () => ENLACES_SERVICIO[window.location.hash] && abrir(ENLACES_SERVICIO[window.location.hash]);
    document.addEventListener("click", alPulsar);
    window.addEventListener("hashchange", alCambiar);
    const cuadro = requestAnimationFrame(() => {
      if (llegadaRef.current) return;
      llegadaRef.current = true;
      const previo = recibirEnMantenimiento(); // quien viene del diagnóstico gratis
      if (SERVICIOS[previo?.servicio]) abrir(previo.servicio, previo.dano);
      else alCambiar();
    });
    return () => {
      document.removeEventListener("click", alPulsar);
      window.removeEventListener("hashchange", alCambiar);
      cancelAnimationFrame(cuadro);
    };
  }, [datos.servicio, indice, fase, enviando]);

  const elegir = (id) => {
    sentidoRef.current = 1;
    set({ servicio: id });
    setIndice(0);
  };

  const atras = () => {
    sentidoRef.current = -1;
    setErrores({});
    setIndice((i) => i - 1);
  };

  const enviar = async () => {
    const numero = solicitud || nuevaSolicitud();
    setSolicitud(numero);
    setFase("enviando");
    try {
      await enviarReparacion(datos, numero);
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
    sentidoRef.current = 1;
    if (esUltimo) enviar();
    else setIndice((i) => i + 1);
  };

  const campo = { prefijo: "rep", datos, errores, set };
  const titulo = { ref: tituloRef, tabIndex: -1, id: tituloId };
  const TITULO = "text-[1.75rem]! leading-tight! outline-none sm:text-[2rem]!";

  return (
    <div ref={cajaRef} className="@container w-full min-w-0">
      <div ref={vistaRef}>
        {pantalla === "servicio" && (
          <>
            <Titulo {...titulo} className={TITULO}>¿Qué necesita tu computador?</Titulo>
            <p className="mt-3 text-ud-cuerpo text-pretty">Elige una opción para agendar la visita o pedir tu cotización.</p>
            <div className="mt-6 grid gap-5">
              {TARJETAS.map(({ id, icon, fondo }) => (
                <button key={id} type="button" onClick={() => elegir(id)} className={`oprimible flex min-h-24 items-center gap-4 border-3 border-negro p-3.5 text-left shadow-dura-6 [--caida:6px] @md:p-4 ${fondo}`}>
                  <span className="flex size-14 shrink-0 items-center justify-center border-3 border-negro bg-lienzo @md:size-16"><Icono paths={STICKER_ICONS[icon]} className="size-9 @md:size-10" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[1.35rem] leading-tight font-bold @md:text-[1.5rem]">{SERVICIOS[id].titulo}</span>
                    <span className="mt-1 block leading-snug">{SERVICIOS[id].descripcion}</span>
                  </span>
                  <Flecha />
                </button>
              ))}
            </div>
          </>
        )}

        {paso && (fase === "llenando" || enviando) && (
          <form onSubmit={onSubmit} noValidate>
            <p className="font-tecnica text-[0.9rem] font-bold">Paso {indice + 1} de {pasos.length} · {servicio.titulo}</p>
            <div aria-hidden="true" className="mt-2 flex h-4 divide-x-3 divide-negro border-3 border-negro">
              {pasos.map((p, i) => <span key={p.id} className={`flex-1 ${i < indice ? "bg-cian" : i === indice ? "bg-amarillo" : ""}`} />)}
            </div>
            <Titulo {...titulo} className={`mt-5 ${TITULO}`}>{actual.titulo}</Titulo>
            <p className="mt-2 text-lg leading-snug text-pretty">{actual.texto}</p>

            <div className="mt-6">
              {paso === "contacto" && (
                <div className="grid items-start gap-5 @md:grid-cols-2">
                  <div className="@md:col-span-2"><Campo campo="nombre" label="Nombre" autoComplete="name" maxLength={80} {...campo} /></div>
                  <Campo campo="telefono" label="Teléfono" type="tel" autoComplete="tel" maxLength={20} placeholder="300 000 0000" {...campo} />
                  <Campo campo="telefono2" label="Repite el teléfono" type="tel" autoComplete="off" maxLength={20} placeholder="300 000 0000" {...campo} />
                </div>
              )}

              {paso === "direccion" && (
                <>
                  <Campo campo="direccion" label="Dirección, barrio y ciudad" autoComplete="street-address" maxLength={160} placeholder="Calle 45 # 12-30, Chapinero, Bogotá" {...campo} />
                  {conEnlace ? (
                    <div className="mt-5">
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
                    <MapaDireccion direccion={datos.direccion} punto={datos.punto} onPunto={(punto) => set({ punto })} marco="mt-5 border-3 border-negro bg-cemento shadow-dura-3" nota={AYUDA} />
                  )}
                  <button type="button" onClick={() => setConEnlace((v) => !v)} className={`mt-4 text-left ${ENLACE}`}>
                    {conEnlace ? "Volver al mapa" : "Prefiero pegar mi enlace de Google Maps"}
                  </button>
                </>
              )}

              {paso === "equipo" && (
                <div className="grid gap-6">
                  <div>
                    <label htmlFor="rep-marca" className={ETIQUETA}>Marca <span className="font-normal">(opcional)</span></label>
                    <Lista
                      id="rep-marca"
                      valor={datos.marca}
                      opciones={[{ valor: "", texto: SIN_MARCA }, ...MARCAS.map((m) => ({ valor: m, texto: m }))]}
                      onCambio={(marca) => set({ marca })}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <p className={`mb-2 ${ETIQUETA}`}>Foto del computador</p>
                    <PasoFotos prefijo="rep" nombre="Fotos del computador" fotos={datos.fotos} error={errores.fotos} set={set} setErrores={setErrores} />
                  </div>
                </div>
              )}

              {paso === "dano" && (
                <div>
                  <label htmlFor="rep-dano" className={ETIQUETA}>Describe el daño</label>
                  <textarea
                    id="rep-dano"
                    rows={6}
                    maxLength={800}
                    value={datos.dano}
                    onChange={(e) => set({ dano: e.target.value })}
                    aria-invalid={errores.dano ? true : undefined}
                    aria-describedby={errores.dano ? "rep-dano-error" : undefined}
                    placeholder="Desde ayer no enciende. Se le cayó agua en el teclado y solo parpadea la luz de carga."
                    className={`${CAMPO} resize-y`}
                  />
                  <MensajeError id="rep-dano-error">{errores.dano}</MensajeError>
                </div>
              )}

              {paso === "mejora" && (
                <>
                  <div className="divide-y-3 divide-negro border-3 border-negro">
                    {MEJORAS.map(({ id, titulo: nombre, mejora, valores }) => (
                      <div key={id} className="grid items-center gap-x-5 gap-y-3 p-4 @md:grid-cols-[minmax(0,1fr)_11rem]">
                        <div>
                          <label htmlFor={`rep-${id}`} className={ETIQUETA}>{nombre}</label>
                          <p id={`rep-${id}-mejora`} className="mt-1 leading-snug">{mejora}</p>
                        </div>
                        <Lista
                          id={`rep-${id}`}
                          valor={datos[id]}
                          opciones={[{ valor: "", texto: "Sin cambio" }, ...valores.map((v) => ({ valor: v, texto: v }))]}
                          onCambio={(v) => {
                            set({ [id]: v });
                            setErrores(({ ram, ...resto }) => resto);
                          }}
                          describe={`rep-${id}-mejora${errores.ram ? " rep-mejora-error" : ""}`}
                        />
                      </div>
                    ))}
                  </div>
                  <MensajeError id="rep-mejora-error">{errores.ram}</MensajeError>
                </>
              )}

              {paso === "confirmar" && (
                <>
                  <Resumen datos={datos} />
                  <label className="mt-6 flex items-start gap-3 leading-snug">
                    <input
                      id="rep-autorizo"
                      type="checkbox"
                      checked={datos.autorizo}
                      onChange={(e) => set({ autorizo: e.target.checked })}
                      aria-describedby={errores.autorizo ? "rep-autorizo-error" : undefined}
                      className={`size-7 shrink-0 appearance-none border-3 border-negro bg-lienzo ${CHECK}`}
                    />
                    <span>
                      Autorizo a Unión Digital, de la Fundación Ambiental Reciclando Unidos, a usar mis datos solo para esta solicitud. Puedo pedir que
                      los corrijan o borren en <span className="wrap-anywhere">{CORREO}</span>.
                    </span>
                  </label>
                  <MensajeError id="rep-autorizo-error">{errores.autorizo}</MensajeError>
                  {/* Trampa para bots: las personas no la ven */}
                  <div aria-hidden="true" className="absolute -left-[9999px]">
                    <input name="sitio_web" tabIndex={-1} autoComplete="off" value={datos.sitioWeb} onChange={(e) => set({ sitioWeb: e.target.value })} />
                  </div>
                </>
              )}
            </div>

            <div className="mt-8 flex items-center justify-between gap-3">
              <Boton type="button" variante="secundario" onClick={atras} disabled={enviando}>Atrás</Boton>
              <Boton type="submit" disabled={enviando}>{enviando ? "Enviando…" : esUltimo ? "Enviar solicitud" : "Siguiente"}</Boton>
            </div>
            <p role="status" className="mt-3 text-right font-semibold empty:hidden">{enviando ? "No cierres esta página: estamos subiendo tus fotos." : ""}</p>
            <p className="mt-7 border-t-3 border-negro pt-4 leading-snug text-pretty"><strong>{actual.beneficio[0]}.</strong> {actual.beneficio[1]}</p>
          </form>
        )}

        {pantalla === "listo" && (
          <div role="status">
            <div ref={compuRef} className="w-36"><CompuViajero etapa={2} className="w-full" /></div>
            <Titulo {...titulo} className={`mt-5 ${TITULO}`}>¡Recibimos tu solicitud!</Titulo>
            <p className="mt-3 text-ud-cuerpo text-pretty">Te llamaremos o te escribiremos por WhatsApp para acordar la visita.</p>
            <p className="mt-6 w-fit border-3 border-negro bg-amarillo px-3 py-2 font-tecnica text-[0.9rem] font-bold">Solicitud {solicitud}</p>
          </div>
        )}

        {pantalla === "fallo" && (
          <>
            <Titulo {...titulo} className={TITULO}>Tu solicitud no se envió</Titulo>
            <p role="alert" className="mt-4 border-3 border-negro bg-chicle px-4 py-3 leading-snug font-bold">{fallo}</p>
            <p className="mt-4 text-ud-cuerpo text-pretty">Tus datos siguen aquí. Puedes reintentar: la solicitud no se va a duplicar.</p>
            <div className="mt-6 flex flex-wrap justify-between gap-4">
              <Boton type="button" variante="secundario" onClick={() => { sentidoRef.current = -1; setFase("llenando"); }}>Revisar mis datos</Boton>
              <Boton type="button" onClick={() => { sentidoRef.current = 1; enviar(); }}>Reintentar</Boton>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
