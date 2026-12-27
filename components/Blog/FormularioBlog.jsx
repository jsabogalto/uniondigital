"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import DonateButton from "@/components/DonateButton/DonateButton";
import { borrarBlog, guardarBlog } from "@/app/panel-ud/acciones";
import { LIMITES, RUTA_PANEL, SITIO, aSlug } from "@/lib/blog/config";
import { revisarSeo } from "@/lib/blog/seo";
import Editor from "./Editor";
import EditorPreguntas from "./EditorPreguntas";
import { subirImagen } from "./subirImagen";

/* Pantalla para escribir: contenido a la izquierda, publicación y SEO a la derecha */

function Campo({ id, label, ayuda, error, valor, onChange, limite, filas, ...props }) {
  const Tag = filas ? "textarea" : "input";
  return (
    <div>
      <div className="flex justify-between gap-3">
        <label htmlFor={id} className="text-small font-semibold">{label}</label>
        {limite && (
          <span className={`text-caption tabular-nums ${valor.length > limite ? "font-bold" : "text-tinta-suave"}`}>
            {valor.length}/{limite}
          </span>
        )}
      </div>
      <Tag
        id={id}
        rows={filas}
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || ayuda ? `${id}-nota` : undefined}
        className="mt-1.5 block w-full bg-blanco text-body"
        {...props}
      />
      {(error || ayuda) && (
        <p id={`${id}-nota`} className={`text-small mt-1 ${error ? "font-semibold" : "text-tinta-suave"}`}>{error ? `⚠ ${error}` : ayuda}</p>
      )}
    </div>
  );
}

export default function FormularioBlog({ blog, tipos, categorias }) {
  const [d, setD] = useState(() => ({
    tipo: blog.tipo,
    titulo: blog.titulo,
    slug: blog.slug,
    resumen: blog.resumen,
    contenido: blog.contenido,
    preguntas: blog.preguntas ?? [],
    metaTitulo: blog.metaTitulo,
    metaDescripcion: blog.metaDescripcion,
    palabraClave: blog.palabraClave,
    etiquetas: blog.etiquetas.join(", "),
    categoria: blog.categoria,
    autor: blog.autor,
    portada: blog.portada,
  }));
  const [estado, setEstado] = useState(blog.estado);
  const [slugVivo, setSlugVivo] = useState(blog.slug); // el que está guardado
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState("");
  const [sinGuardar, setSinGuardar] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [ocupado, startTransition] = useTransition();

  const set = (cambio) => {
    setD((x) => ({ ...x, ...cambio }));
    setErrores((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in cambio))));
    setAviso("");
    setSinGuardar(true);
  };

  // Avisa antes de cerrar la pestaña con cambios sin guardar
  useEffect(() => {
    if (!sinGuardar) return;
    const avisar = (e) => e.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [sinGuardar]);

  const guardar = (nuevoEstado) =>
    startTransition(async () => {
      setAviso("");
      try {
        const r = await guardarBlog(blog._id, { ...d, etiquetas: d.etiquetas.split(",") }, nuevoEstado);
        setErrores(r.errores ?? {});
        setAviso(r.mensaje);
        if (!r.ok) return;
        setEstado(r.blog.estado);
        setSlugVivo(r.blog.slug);
        setD((x) => ({ ...x, slug: r.blog.slug }));
        setSinGuardar(false);
      } catch {
        setAviso("No se pudo guardar: revisa tu conexión o vuelve a entrar. Tu texto sigue aquí.");
      }
    });

  const alElegirPortada = async (e) => {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    setSubiendo(true);
    try {
      set({ portada: { ...(await subirImagen(blog._id, archivo)), alt: d.portada?.alt ?? "" } });
    } catch (error) {
      setErrores((x) => ({ ...x, portada: error.message }));
    } finally {
      setSubiendo(false);
    }
  };

  const puntos = useMemo(() => revisarSeo(d), [d]);
  const bien = puntos.filter((p) => p.ok).length;
  const publicado = estado === "publicado";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={RUTA_PANEL} className="link-accent">← Publicaciones</Link>
        <p className="text-small">
          <span className={`rounded-pill px-3 py-1 font-semibold ${publicado ? "bg-menta-200" : "bg-concreto"}`}>{publicado ? "Publicado" : "Borrador"}</span>
          {sinGuardar && <span className="ml-3">Cambios sin guardar</span>}
        </p>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
        {/* ── Contenido ── */}
        <div className="grid min-w-0 content-start gap-5">
          <Campo id="b-titulo" label="Título (es el H1 de la página)" valor={d.titulo} onChange={(titulo) => set({ titulo })} limite={LIMITES.titulo} error={errores.titulo} />
          <Campo id="b-resumen" label="Resumen" ayuda="Aparece debajo del título y en la lista del blog." valor={d.resumen} onChange={(resumen) => set({ resumen })} limite={LIMITES.resumen} error={errores.resumen} filas={2} />
          <div>
            <Editor blogId={blog._id} inicial={blog.contenido} onCambio={(contenido) => set({ contenido })} invalido={Boolean(errores.contenido)} />
            {errores.contenido && <p className="text-small mt-1 font-semibold">⚠ {errores.contenido}</p>}
          </div>
          <EditorPreguntas preguntas={d.preguntas} onCambio={(preguntas) => set({ preguntas })} error={errores.preguntas} />
        </div>

        {/* ── Publicación y SEO ── */}
        <aside className="grid content-start gap-5">
          <section aria-label="Publicar" className="rounded-card bg-menta-200 p-5">
            <div className="flex flex-wrap gap-2">
              <DonateButton as="button" size="sm" fill="#1a1a1a" color="#fff" disabled={ocupado || subiendo} onClick={() => guardar("publicado")}>
                {ocupado ? "Guardando…" : publicado ? "Actualizar" : "Publicar"}
              </DonateButton>
              <DonateButton as="button" size="sm" disabled={ocupado || subiendo} onClick={() => guardar("borrador")}>
                {publicado ? "Despublicar" : "Guardar borrador"}
              </DonateButton>
            </div>
            <p role="status" className="text-small mt-2 font-semibold empty:hidden">{aviso}</p>
            <p className="text-small mt-3 flex flex-wrap gap-x-4 gap-y-2">
              <Link href={`${RUTA_PANEL}/vista?id=${blog._id}`} target="_blank" className="link-accent">Vista previa de lo guardado</Link>
              {publicado && <a href={`/blog/${slugVivo}`} target="_blank" className="link-accent">Ver en el sitio</a>}
            </p>
          </section>

          <section aria-label="Portada" className="grid gap-3 rounded-card bg-blanco p-5">
            <p className="text-small font-semibold">Imagen de portada</p>
            {d.portada && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={d.portada.url} alt="" width={d.portada.ancho} height={d.portada.alto} className="aspect-[16/9] h-auto w-full rounded-input object-cover" />
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={alElegirPortada} disabled={subiendo} aria-label="Elegir imagen de portada" className="text-small w-full" />
            {subiendo && <p role="status" className="text-small">Subiendo…</p>}
            {d.portada && <Campo id="b-portada-alt" label="Descripción de la portada" valor={d.portada.alt} onChange={(alt) => set({ portada: { ...d.portada, alt } })} maxLength={160} />}
            {errores.portada && <p role="alert" className="text-small font-semibold">⚠ {errores.portada}</p>}
          </section>

          <section aria-label="Organización" className="grid gap-4 rounded-card bg-blanco p-5">
            <div>
              <label htmlFor="b-categoria" className="text-small font-semibold">Categoría</label>
              <select id="b-categoria" value={d.categoria} onChange={(e) => set({ categoria: e.target.value })} className="mt-1.5 w-full text-body">
                <option value="">Elige una</option>
                {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
              {errores.categoria && <p className="text-small mt-1 font-semibold">⚠ {errores.categoria}</p>}
            </div>
            <div>
              <label htmlFor="b-tipo" className="text-small font-semibold">Tipo</label>
              <select id="b-tipo" value={d.tipo} onChange={(e) => set({ tipo: e.target.value })} className="mt-1.5 w-full text-body">
                {tipos.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
              </select>
            </div>
            <Campo id="b-etiquetas" label="Palabras clave relacionadas" ayuda="Separadas por comas." valor={d.etiquetas} onChange={(etiquetas) => set({ etiquetas })} />
            <Campo id="b-autor" label="Autor" valor={d.autor} onChange={(autor) => set({ autor })} maxLength={80} />
          </section>

          <section aria-label="SEO" className="grid gap-4 rounded-card bg-cielo-100 p-5">
            <h2 className="text-h3">Google</h2>
            <Campo id="b-clave" label="Frase que buscaría la gente" valor={d.palabraClave} onChange={(palabraClave) => set({ palabraClave })} placeholder="qué hacer con un computador viejo" />
            <Campo id="b-slug" label="Dirección de la página" valor={d.slug} onChange={(slug) => set({ slug })} onBlur={() => set({ slug: aSlug(d.slug || d.titulo) })} error={errores.slug} />
            <Campo id="b-meta-titulo" label="Título para Google" ayuda="Vacío: usa el título." valor={d.metaTitulo} onChange={(metaTitulo) => set({ metaTitulo })} limite={LIMITES.metaTitulo} />
            <Campo id="b-meta-desc" label="Descripción para Google" ayuda="Vacía: usa el resumen." valor={d.metaDescripcion} onChange={(metaDescripcion) => set({ metaDescripcion })} limite={LIMITES.metaDescripcion} filas={3} />

            <div className="rounded-input bg-blanco p-4 break-words">
              <p className="text-caption text-tinta-suave">{SITIO.replace(/^https?:\/\//, "")} › blog › {d.slug}</p>
              <p className="mt-1 text-lg leading-snug text-[#1a0dab]">{d.metaTitulo || d.titulo}</p>
              <p className="text-small mt-1">{(d.metaDescripcion || d.resumen || "Escribe una descripción…").slice(0, 160)}</p>
            </div>

            <div>
              <p className="font-semibold">Revisión: {bien} de {puntos.length}</p>
              <ul className="text-small mt-2 grid gap-1.5">
                {puntos.map((p) => (
                  <li key={p.texto} className="flex gap-2">
                    <span aria-hidden="true" className="w-4 shrink-0 text-center font-bold">{p.ok ? "✓" : "○"}</span>
                    <span className={p.ok ? "text-tinta-suave" : ""}><span className="sr-only">{p.ok ? "Listo: " : "Pendiente: "}</span>{p.texto}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section aria-label="Borrar" className="text-small px-1">
            {confirmar ? (
              <p>
                Se borran el texto y sus imágenes, sin forma de recuperarlos.{" "}
                <button type="button" disabled={ocupado} onClick={() => { setSinGuardar(false); startTransition(() => borrarBlog(blog._id)); }} className="link-accent font-semibold">Sí, borrar</button>{" · "}
                <button type="button" onClick={() => setConfirmar(false)} className="link-accent">Cancelar</button>
              </p>
            ) : (
              <button type="button" onClick={() => setConfirmar(true)} className="link-accent">Borrar publicación</button>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
