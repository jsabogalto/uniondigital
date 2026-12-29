import Link from "next/link";

/* Boton — primario: cian. secundario: blanco. Al pasar el cursor cae sobre su sombra */
const VARIANTES = { primario: "bg-cian rounded-[6px]", secundario: "bg-lienzo" };

export function Flecha({ className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" className={`size-5 shrink-0 ${className}`}>
      <path d="M2 10h15M10.5 3.5 17 10l-6.5 6.5" />
    </svg>
  );
}

export default function Boton({ href, variante = "primario", chico = false, className = "", children, ...props }) {
  const talla = chico ? "min-h-12 px-4 py-1.5 text-base font-semibold shadow-dura-3" : "min-h-16 px-7 py-3.5 text-[1.1rem] leading-tight font-bold shadow-dura-4 [--caida:4px]";
  const clases = `oprimible inline-flex items-center justify-center gap-2.5 border-3 border-negro font-ud text-negro disabled:border-[#595959] disabled:opacity-65 disabled:shadow-none ${talla} ${VARIANTES[variante]} ${className}`;
  if (!href) return <button {...props} className={clases}>{children}</button>;
  return <Link href={href} {...props} className={clases}>{children}<Flecha /></Link>;
}
