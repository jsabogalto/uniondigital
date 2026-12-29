/* Despiece — un computador separado en sus partes. QueHacemos anima cada [data-capa] */
const CX = 160;
const CARAS = { cian: ["#66d9ef", "#fff", "#000"], amarillo: ["#ffd93d", "#fff", "#000"], chicle: ["#ff6b9d", "#fff", "#000"], blanco: ["#fff", "#d0d0d0", "#000"], gris: ["#d0d0d0", "#fff", "#000"] };

function Placa({ cx = CX, cy, w, d, g, color }) {
  const [x, y] = [w / 2, d / 2];
  const [arriba, frente, lado] = CARAS[color];
  return (
    <g stroke="#000" strokeWidth="3.5" strokeLinejoin="round">
      <path d={`M${cx - x} ${cy}L${cx} ${cy + y}V${cy + y + g}L${cx - x} ${cy + g}Z`} fill={frente} />
      <path d={`M${cx + x} ${cy}L${cx} ${cy + y}V${cy + y + g}L${cx + x} ${cy + g}Z`} fill={lado} />
      <path d={`M${cx} ${cy - y}L${cx + x} ${cy}L${cx} ${cy + y}L${cx - x} ${cy}Z`} fill={arriba} />
    </g>
  );
}

/* junto = cuánto se mueve cada capa para quedar armada con las demás */
const CAPAS = [
  { junto: 150, nombre: "Pantalla", y: 78, desde: 298, pieza: <><Placa cy={74} w={270} d={136} g={10} color="gris" /><path d="M160 20 268 74 160 128 52 74Z" fill="#66d9ef" stroke="#000" strokeWidth="3.5" /></> },
  { junto: 80, nombre: "Teclado", y: 162, desde: 298, pieza: <><Placa cy={156} w={270} d={136} g={10} color="amarillo" />{[0, 1, 2].map((f) => <path key={f} d={`M${70 + f * 24} ${152 + f * 12}l66 -33`} stroke="#000" strokeWidth="9" strokeDasharray="11 5" />)}</> },
  { junto: 0, nombre: "Memoria", y: 236, desde: 166, pieza: <Placa cx={112} cy={242} w={100} d={42} g={8} color="chicle" /> },
  { junto: -10, nombre: "Disco", y: 268, desde: 270, pieza: <Placa cx={216} cy={258} w={100} d={52} g={14} color="blanco" /> },
  { junto: -72, nombre: "Batería", y: 350, desde: 298, pieza: <><Placa cy={344} w={270} d={136} g={14} color="gris" /><Placa cy={346} w={150} d={66} g={8} color="cian" /></> },
];

export default function Despiece() {
  return (
    <svg data-despiece role="img" aria-label="Computador separado en pantalla, teclado, memoria, disco y batería" viewBox="18 0 424 432" className="mx-auto w-full max-w-[25rem]">
      {[...CAPAS].reverse().map((c) => <g key={c.nombre} data-capa={c.junto}>{c.pieza}</g>)}
      {CAPAS.map(({ nombre, y, desde }) => (
        <g key={nombre}>
          <path d={`M${desde} ${y}H334`} stroke="#000" strokeWidth="2.5" />
          <text x="340" y={y + 7} fontSize="22" fontWeight="700">{nombre}</text>
        </g>
      ))}
    </svg>
  );
}
