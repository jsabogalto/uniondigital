/* Etiqueta — nombre corto en letra técnica, dentro de su cajita */
export default function Etiqueta({ as: Tag = "span", fondo = "bg-lienzo", className = "", children, ...props }) {
  return (
    <Tag {...props} className={`inline-block border-3 border-negro px-3.5 py-2 font-tecnica text-[0.9rem] leading-tight font-bold whitespace-nowrap shadow-dura-3 ${fondo} ${className}`}>
      {children}
    </Tag>
  );
}
