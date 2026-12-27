import { STICKER_ICONS } from "@/components/Icons/Icons";

/* Mancha casi redonda, de una sola línea. El seed cambia un poco su forma */
function mancha(seed) {
  let s = seed * 7919 + 17;
  const azar = () => {
    s = (s * 16807) % 2147483647;
    return (s / 2147483647) * 2 - 1;
  };
  const n = 8;
  const puntos = Array.from({ length: n }, (_, i) => {
    const angulo = (i / n) * Math.PI * 2;
    const radio = 45 + azar() * 1.5;
    return [50 + Math.cos(angulo) * radio, 50 + Math.sin(angulo) * radio];
  });
  // Curva suave que pasa por todos los puntos
  const p = (i) => puntos[(i + n) % n];
  const f = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`; // redondeado: servidor y navegador dan lo mismo
  const k = 0.1875;
  return (
    `M${f(...p(0))}` +
    puntos
      .map((a, i) => {
        const [antes, b, despues] = [p(i - 1), p(i + 1), p(i + 2)];
        return `C${f(a[0] + (b[0] - antes[0]) * k, a[1] + (b[1] - antes[1]) * k)} ${f(b[0] - (despues[0] - a[0]) * k, b[1] - (despues[1] - a[1]) * k)} ${f(...b)}`;
      })
      .join("") +
    "Z"
  );
}

/**
 * RoughSticker — Mancha de color con un ícono de línea adentro.
 * Todo dibujado con una sola línea limpia. Íconos: STICKER_ICONS (components/Icons/Icons.jsx).
 *
 * Props
 *  icon       'repair' | 'recycle' | 'laptop' | 'book' | 'cap' | 'heart' | 'school' | 'cloud' | 'plant'…
 *  bg         Color de la mancha (hex o variable CSS)
 *  iconColor  Color del dibujo del ícono (por defecto negro)
 *  seed       Número entero: cambia la forma de la mancha
 *  className  Tamaño y posición (ej. "size-24")
 *  ...props   data-*, style, etc. (útil para animarlo con GSAP)
 */
export default function RoughSticker({
  icon,
  bg = "#f0befa",
  iconColor = "#000",
  seed = 5,
  className = "",
  ...props
}) {
  const paths = STICKER_ICONS[icon];
  if (!paths) return null;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 100 100"
      className={`overflow-visible ${className}`}
      {...props}
    >
      <path d={mancha(seed)} style={{ fill: bg }} stroke="#000" strokeWidth={3} />
      <g
        transform="translate(20 20) scale(0.94)"
        fill="none"
        stroke={iconColor}
        strokeWidth={3.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}