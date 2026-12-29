/* Compu — el computador personaje, dibujado con formas planas y borde negro.
   CompuGrande: la portada, con brazos y piernas. Sus pupilas ([data-pupila]) siguen el cursor.
   CompuViajero: el del recorrido; cambia según la etapa (0 a 4). */

const TRAZO = { stroke: "#000", strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" };

/* Brazo o pierna: una línea de color con contorno negro */
function Tubo({ d, color }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#000" strokeWidth="24" />
      <path d={d} stroke={color} strokeWidth="16" />
    </g>
  );
}

export function CompuGrande({ className = "" }) {
  return (
    <svg role="img" aria-label="Un computador con brazos y piernas que saluda" viewBox="0 0 480 500" className={className}>
      {/* Sombra dura del cuerpo */}
      <path d="M92 72h300v206H92zM70 278h344l28 62H42z" fill="#000" transform="translate(10 10)" />
      <Tubo d="M186 336v84" color="#66d9ef" />
      <Tubo d="M298 336v84" color="#66d9ef" />
      <path {...TRAZO} fill="#ff6b9d" d="M200 414h-36c-24 0-36 16-36 36h72zM312 414h-36c-24 0-36 16-36 36h72z" />
      <path {...TRAZO} fill="#fff" d="M122 450h84v13h-84zM234 450h84v13h-84z" />
      <Tubo d="M96 206C52 214 36 250 62 280" color="#66d9ef" />
      <circle {...TRAZO} cx="66" cy="286" r="19" fill="#fff" />
      <g data-saluda>
        <Tubo d="M388 190C430 184 446 146 432 104" color="#66d9ef" />
        <path {...TRAZO} fill="#fff" d="M410 100c-4-20 4-22 9-8l-2-30c0-12 13-12 14 0l2 22 3-28c1-12 14-11 13 1l-2 30 8-16c6-10 17-4 12 7l-13 32c-8 18-38 18-44-10z" />
      </g>
      {/* Pantalla */}
      <path {...TRAZO} fill="#66d9ef" d="M88 68h300v206H88z" />
      <path {...TRAZO} fill="#fff" d="M108 88h260v166H108z" />
      <path fill="#ff6b9d" d="M128 190h34v16h-34zM314 190h34v16h-34z" />
      <g data-ojos>
        <ellipse {...TRAZO} cx="192" cy="150" rx="27" ry="34" fill="#fff" />
        <ellipse {...TRAZO} cx="284" cy="150" rx="27" ry="34" fill="#fff" />
        <g data-pupila><circle cx="196" cy="154" r="13" /><circle cx="200" cy="149" r="4" fill="#fff" /></g>
        <g data-pupila><circle cx="288" cy="154" r="13" /><circle cx="292" cy="149" r="4" fill="#fff" /></g>
      </g>
      <path {...TRAZO} fill="#ff6b9d" d="M206 200h64c0 38-64 38-64 0z" />
      {/* Teclado */}
      <path {...TRAZO} fill="#ffd93d" d="M66 274h344l28 62H38z" />
      <path {...TRAZO} strokeWidth="9" strokeLinecap="butt" strokeDasharray="20 7" fill="none" d="M92 290h298M84 306h312" />
      <path {...TRAZO} strokeWidth="9" strokeLinecap="butt" fill="none" d="M168 322h140" />
    </svg>
  );
}

const PANTALLA = "M20 26h100v66H20z";
const BASE = "M12 92h116l8 22H4z";

const ETAPAS = [
  // Guardado: apagado, dormido y con telaraña
  <>
    <path {...TRAZO} fill="#d0d0d0" d={PANTALLA} />
    <path {...TRAZO} fill="#d0d0d0" d={BASE} />
    <path {...TRAZO} fill="none" d="M42 58q8 8 16 0M82 58q8 8 16 0M62 76h16" />
    <path fill="none" stroke="#000" strokeWidth="2" d="M96 26c2 10 10 18 24 20M108 26c1 5 5 9 12 10M120 26 100 44" />
  </>,
  // Recogido: dentro de una caja
  <>
    <path {...TRAZO} fill="#d0d0d0" d="M28 14h84v66H28z" />
    <circle cx="54" cy="40" r="6" /><circle cx="88" cy="40" r="6" />
    <path {...TRAZO} fill="none" d="M64 54q7 5 14 0" />
    <path {...TRAZO} fill="#ffd93d" d="M12 66h116v52H12z" />
    <path {...TRAZO} fill="#fff" d="M60 66h20v22H60z" />
    <path {...TRAZO} fill="#ffd93d" d="M12 66 2 52h32l8 14zM128 66l10-14h-32l-8 14z" />
  </>,
  // Reparado: con curita y guiño
  <>
    <path {...TRAZO} fill="#fff" d={PANTALLA} />
    <path {...TRAZO} fill="#66d9ef" d={BASE} />
    <circle cx="50" cy="56" r="6" />
    <path {...TRAZO} fill="none" d="M80 58q8-9 16 0M56 72q14 12 28 0" />
    <g transform="rotate(-35 108 32)"><path {...TRAZO} strokeWidth="3" fill="#ff6b9d" d="M90 24h36v16H90z" /><path fill="#fff" d="M102 26h12v12h-12z" /></g>
  </>,
  // Entregado: con moño de regalo
  <>
    <path {...TRAZO} fill="#66d9ef" d={PANTALLA} />
    <path {...TRAZO} fill="#ffd93d" d={BASE} />
    <circle cx="48" cy="54" r="6" /><circle cx="92" cy="54" r="6" />
    <path {...TRAZO} fill="#fff" d="M54 66h32c0 18-32 18-32 0z" />
    <path {...TRAZO} strokeWidth="3" fill="#ff6b9d" d="M70 20 46 6v28zM70 20l24-14v28zM63 13h14v14H63z" />
  </>,
  // Aprendiendo: con birrete
  <>
    <path {...TRAZO} fill="#66d9ef" d={PANTALLA} />
    <path {...TRAZO} fill="#ffd93d" d={BASE} />
    <circle cx="48" cy="58" r="6" /><circle cx="92" cy="58" r="6" />
    <path {...TRAZO} fill="#ff6b9d" d="M54 70h32c0 18-32 18-32 0z" />
    <path {...TRAZO} strokeWidth="3" fill="#000" d="M70 2 118 20 70 38 22 20z" />
    <path d="M104 24v20" stroke="#000" strokeWidth="3" /><path {...TRAZO} strokeWidth="3" fill="#ffd93d" d="M99 42h10v12H99z" />
  </>,
];

export function CompuViajero({ etapa, className = "" }) {
  return <svg aria-hidden="true" viewBox="0 0 140 122" className={className}>{ETAPAS[etapa]}</svg>;
}
