/* Tarjeta — caja de borde negro y sombra dura. Con data-sube nace oprimida y salta al entrar en pantalla (ver Efectos) */
export default function Tarjeta({ as: Tag = "div", fondo = "bg-lienzo", grande = false, className = "", children, ...props }) {
  return (
    <Tag data-sube={grande ? "8" : "6"} {...props} className={`border-3 border-negro ${grande ? "shadow-dura-8" : "shadow-dura-6"} ${fondo} ${className}`}>
      {children}
    </Tag>
  );
}
