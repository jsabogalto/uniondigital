import Seccion from "@/components/ui/Seccion";
import Tarjeta from "@/components/ui/Tarjeta";
import { Marca } from "@/components/ui/Titulo";
import { FUNDACION } from "@/lib/sitio";

/* QuienesSomos — la historia en una tarjeta ancha, con la ficha legal al pie */
const FICHA = [
  ["Nombre legal", FUNDACION.nombre],
  ["NIT", FUNDACION.nit],
  ["Régimen", "Tributario Especial"],
  ["Sede", `${FUNDACION.direccion.calle}, ${FUNDACION.direccion.ciudad}, ${FUNDACION.direccion.departamento}`],
];
const CIAN = "from-cian to-cian";
const CHICLE = "from-chicle to-chicle";

export default function QuienesSomos() {
  return (
    <Seccion id="quienes-somos" titulo="Quiénes somos">
      <Tarjeta grande className="relative mt-6">
        <span aria-hidden="true" className="cinta -top-4 right-10 rotate-[-8deg] lg:right-20" />
        <div className="space-y-5 p-5 text-[1.2rem] leading-[1.8] text-pretty sm:p-8 lg:p-10 lg:text-[1.35rem]">
          <p>
            En las zonas rurales encontramos <Marca>muchas ganas y pocos equipos</Marca>. En la ciudad pasaba lo contrario: había computadores <Marca color={CHICLE}>guardados o camino a la basura</Marca>. <strong className="font-bold">Decidimos unir esas dos realidades.</strong>
          </p>
          <p>
            Pronto entendimos que entregar un computador no era suficiente. Por eso los niños también <Marca color={CIAN}>lo abren, conocen sus partes y aprenden a armarlo</Marca>. Cuando entienden la tecnología, pueden cuidarla, enseñarla y crear con ella.
          </p>
        </div>
        <dl className="grid gap-[3px] border-t-3 border-negro bg-negro sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_1fr_1.5fr]">
          {FICHA.map(([dato, valor]) => (
            <div key={dato} className="bg-lienzo px-5 py-4 sm:px-6">
              <dt className="font-tecnica text-[0.9rem]">{dato}</dt>
              <dd className="leading-snug font-bold text-pretty">{valor}</dd>
            </div>
          ))}
        </dl>
      </Tarjeta>
    </Seccion>
  );
}
