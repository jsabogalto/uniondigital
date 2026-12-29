"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { subirImagen } from "./subirImagen";
import "./contenido.css";

/* ─────────────────────────────────────────────────────────────────────────────
   Editor — editor de texto (Tiptap). Entrega HTML con H2, H3, H4, listas, enlaces,
   tablas e imágenes. No hay botón H1 a propósito: el título del blog es el único H1.
───────────────────────────────────────────────────────────────────────────── */

const EXTENSIONES = [
  StarterKit.configure({
    heading: { levels: [2, 3, 4] },
    link: { openOnClick: false, autolink: true, defaultProtocol: "https", HTMLAttributes: { target: null, rel: null } },
  }),
  Image,
  TableKit.configure({ table: { resizable: false, renderWrapper: true } }),
];

function Boton({ activo, etiqueta, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      title={etiqueta}
      aria-pressed={activo}
      onMouseDown={(e) => e.preventDefault()} // no pierde la selección del texto
      className="min-h-10 min-w-10 rounded-input px-2.5 font-semibold hover:bg-concreto disabled:opacity-35 aria-pressed:bg-tinta aria-pressed:text-blanco"
      {...props}
    >
      {children}
    </button>
  );
}

export default function Editor({ blogId, inicial, onCambio, invalido }) {
  const editor = useEditor({
    extensions: EXTENSIONES,
    content: inicial,
    immediatelyRender: false, // el editor solo existe en el navegador
    editorProps: { attributes: { class: "contenido-blog", "aria-label": "Contenido del blog", role: "textbox", "aria-multiline": "true" } },
    onUpdate: ({ editor: e }) => onCambio(e.getHTML()),
  });

  if (!editor) return <div role="status" className="min-h-96 rounded-card bg-blanco p-6">Cargando editor…</div>;

  return (
    <div className={`rounded-card border-[1.5px] bg-blanco ${invalido ? "border-coral" : "border-tinta"}`}>
      <Barra editor={editor} blogId={blogId} />
      <EditorContent editor={editor} className="p-5 sm:p-8" />
    </div>
  );
}

/* Se monta cuando el editor ya existe */
function Barra({ editor, blogId }) {
  const archivoRef = useRef(null);
  const [enlace, setEnlace] = useState(null); // texto del enlace mientras se escribe, o null
  const [aviso, setAviso] = useState("");

  const est = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
        bloque: [2, 3, 4].find((level) => e.isActive("heading", { level })) ?? 0,
        negrita: e.isActive("bold"),
        cursiva: e.isActive("italic"),
        subrayado: e.isActive("underline"),
        vinetas: e.isActive("bulletList"),
        numeros: e.isActive("orderedList"),
        cita: e.isActive("blockquote"),
        enlace: e.isActive("link"),
        imagen: e.isActive("image"),
        tabla: e.isActive("table"),
        alt: e.isActive("image") ? (e.getAttributes("image").alt ?? "") : "",
        deshacer: e.can().undo(),
        rehacer: e.can().redo(),
      }),
  });

  const cmd = () => editor.chain().focus();

  const aplicarEnlace = () => {
    let href = enlace.trim();
    if (!href) cmd().extendMarkRange("link").unsetLink().run();
    else {
      if (/^\S+@\S+\.\S+$/.test(href)) href = `mailto:${href}`;
      else if (!/^(https?:|mailto:|tel:|\/|#)/.test(href)) href = `https://${href}`;
      if (editor.state.selection.empty && !est.enlace) cmd().insertContent({ type: "text", text: enlace.trim(), marks: [{ type: "link", attrs: { href } }] }).run();
      else cmd().extendMarkRange("link").setLink({ href }).run();
    }
    setEnlace(null);
  };

  const alElegirImagen = async (e) => {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    setAviso("Subiendo imagen…");
    try {
      const { url, ancho, alto } = await subirImagen(blogId, archivo);
      cmd().setImage({ src: url, alt: "", width: ancho, height: alto }).run();
      // Deja la imagen seleccionada para escribir su descripción de una vez
      editor.state.doc.descendants((nodo, p) => {
        if (nodo.type.name === "image" && nodo.attrs.src === url) editor.commands.setNodeSelection(p);
      });
      setAviso("Imagen lista. Describe lo que muestra.");
    } catch (error) {
      setAviso(error.message);
    }
  };

  return (
      <div role="toolbar" aria-label="Formato" className="sticky top-(--nav-h) z-10 rounded-t-card border-b border-concreto bg-blanco p-2">
        <div className="flex flex-wrap items-center gap-1">
          <Boton etiqueta="Párrafo" activo={est.bloque === 0 && !est.vinetas && !est.numeros && !est.imagen} onClick={() => cmd().setParagraph().run()}>¶</Boton>
          {[2, 3, 4].map((level) => (
            <Boton key={level} etiqueta={`Subtítulo H${level}`} activo={est.bloque === level} onClick={() => cmd().toggleHeading({ level }).run()}>H{level}</Boton>
          ))}
          <Boton etiqueta="Negrita" activo={est.negrita} onClick={() => cmd().toggleBold().run()}>B</Boton>
          <Boton etiqueta="Cursiva" activo={est.cursiva} onClick={() => cmd().toggleItalic().run()}><em>I</em></Boton>
          <Boton etiqueta="Subrayado" activo={est.subrayado} onClick={() => cmd().toggleUnderline().run()}><u>U</u></Boton>
          <Boton etiqueta="Lista con viñetas" activo={est.vinetas} onClick={() => cmd().toggleBulletList().run()}>• Lista</Boton>
          <Boton etiqueta="Lista numerada" activo={est.numeros} onClick={() => cmd().toggleOrderedList().run()}>1. Lista</Boton>
          <Boton etiqueta="Cita" activo={est.cita} onClick={() => cmd().toggleBlockquote().run()}>“ Cita</Boton>
          <Boton etiqueta="Enlace" activo={est.enlace} onClick={() => setEnlace(editor.getAttributes("link").href ?? "")}>Enlace</Boton>
          <Boton etiqueta="Insertar imagen" onClick={() => archivoRef.current.click()}>Imagen</Boton>
          <Boton etiqueta="Insertar tabla" disabled={est.tabla} onClick={() => cmd().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>Tabla</Boton>
          <Boton etiqueta="Deshacer" disabled={!est.deshacer} onClick={() => cmd().undo().run()}>↶</Boton>
          <Boton etiqueta="Rehacer" disabled={!est.rehacer} onClick={() => cmd().redo().run()}>↷</Boton>
          <input ref={archivoRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={alElegirImagen} className="hidden" aria-label="Archivo de imagen" />
        </div>

        {enlace !== null && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <label htmlFor="editor-enlace" className="text-small font-semibold">Enlace</label>
            <input
              id="editor-enlace"
              autoFocus
              value={enlace}
              onChange={(e) => setEnlace(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") { e.preventDefault(); aplicarEnlace(); }
                if (e.key === "Escape") setEnlace(null);
              }}
              placeholder="/mantenimiento-de-computadores-a-domicilio o https://…"
              className="min-w-0 flex-1 basis-56 text-body"
            />
            <Boton etiqueta="Aplicar enlace" onClick={aplicarEnlace}>{enlace.trim() ? "Aplicar" : "Quitar"}</Boton>
            <Boton etiqueta="Cancelar enlace" onClick={() => setEnlace(null)}>Cancelar</Boton>
          </div>
        )}

        {est.tabla && (
          <div role="group" aria-label="Tabla" className="text-small mt-2 flex flex-wrap items-center gap-1 border-t border-concreto pt-2">
            <Boton etiqueta="Agregar fila debajo" onClick={() => cmd().addRowAfter().run()}>+ Fila</Boton>
            <Boton etiqueta="Agregar columna a la derecha" onClick={() => cmd().addColumnAfter().run()}>+ Columna</Boton>
            <Boton etiqueta="Quitar esta fila" onClick={() => cmd().deleteRow().run()}>− Fila</Boton>
            <Boton etiqueta="Quitar esta columna" onClick={() => cmd().deleteColumn().run()}>− Columna</Boton>
            <Boton etiqueta="Usar o no la primera fila como encabezado" onClick={() => cmd().toggleHeaderRow().run()}>Encabezado</Boton>
            <Boton etiqueta="Borrar la tabla completa" onClick={() => cmd().deleteTable().run()}>Borrar tabla</Boton>
          </div>
        )}

        {est.imagen && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <label htmlFor="editor-alt" className="text-small font-semibold">Descripción de la imagen</label>
            <input
              id="editor-alt"
              value={est.alt}
              maxLength={160}
              onChange={(e) => editor.commands.updateAttributes("image", { alt: e.target.value })}
              placeholder="Estudiantes de Soacha usando computadores donados"
              className="min-w-0 flex-1 basis-56 text-body"
            />
          </div>
        )}
        <p role="status" className="text-small mt-1 px-1 empty:hidden">{aviso}</p>
      </div>
  );
}