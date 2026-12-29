/* Titulo — encabezado del sitio. nivel es la jerarquía para Google; talla, el tamaño que se ve; caja, su recuadro */
const TALLAS = { hero: "text-ud-hero", h2: "text-ud-h2", h3: "text-ud-h3" };
const CAJA = "border-3 border-negro shadow-dura-4 text-[1.75rem] leading-tight tracking-[-0.5px] sm:text-[2rem]";
const CAJAS = {
  amarilla: `${CAJA} w-fit bg-amarillo px-4 py-2 uppercase lg:py-2.5`,
  barra: `${CAJA} bg-amarillo px-4 py-3 sm:px-5`,
  centrada: `${CAJA} bg-lienzo px-4 py-4 text-center sm:text-ud-h2 lg:py-5`,
};

export default function Titulo({ nivel: Tag = "h2", talla = Tag, caja, className = "", children, ...props }) {
  return <Tag {...props} className={`font-ud font-bold text-balance ${caja ? CAJAS[caja] : TALLAS[talla]} ${className}`}>{children}</Tag>;
}

/* Marca — resalta unas palabras con un bloque de color. Efectos la pinta al entrar en pantalla */
export function Marca({ color = "from-amarillo to-amarillo", children }) {
  return <span data-marca className={`box-decoration-clone bg-linear-to-r bg-[length:100%_78%] bg-[position:0_62%] bg-no-repeat px-1.5 ${color}`}>{children}</span>;
}
