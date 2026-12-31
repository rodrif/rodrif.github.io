import type { ReactNode } from "react";
import type { FigureId } from "../figure-ids";

const INK = "#0f172a";
const LINE = "#334155";
const RED = "#dc2626";
const BLUE = "#0284c7";
const GREEN = "#15803d";
const AMBER = "#f59e0b";
const LIME = "#65a30d";

type Anchor = "start" | "middle" | "end";
const T = ({ x, y, children, size = 15, bold = false, fill = INK, anchor = "middle" }: { x: number; y: number; children: ReactNode; size?: number; bold?: boolean; fill?: string; anchor?: Anchor }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={bold ? 700 : 500} fill={fill}>
    {children}
  </text>
);
const Box = ({ x, y, w, h, label, sub, fill = "#ffffff", stroke = LINE, dashed = false }: { x: number; y: number; w: number; h: number; label: string; sub?: string; fill?: string; stroke?: string; dashed?: boolean }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={8} fill={fill} stroke={stroke} strokeWidth={2.5} strokeDasharray={dashed ? "7 5" : undefined} />
    <T x={x + w / 2} y={y + h / 2 + (sub ? -2 : 5)} bold>
      {label}
    </T>
    {sub && (
      <T x={x + w / 2} y={y + h / 2 + 16} size={13}>
        {sub}
      </T>
    )}
  </g>
);
const P = ({ d, color = LINE, w = 4, dash }: { d: string; color?: string; w?: number; dash?: string }) => <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash} />;
const Dot = ({ x, y, fill = INK, r = 6 }: { x: number; y: number; fill?: string; r?: number }) => <circle cx={x} cy={y} r={r} fill={fill} stroke="#ffffff" strokeWidth={2} />;
const Arrow = ({ x1, y1, x2, y2, color = LINE }: { x1: number; y1: number; x2: number; y2: number; color?: string }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const at = (t: number) => `${(x2 - 11 * Math.cos(a + t)).toFixed(1)} ${(y2 - 11 * Math.sin(a + t)).toFixed(1)}`;
  return <P d={`M${x1} ${y1}L${x2} ${y2}M${at(0.5)}L${x2} ${y2}L${at(-0.5)}`} color={color} w={3} />;
};
const Meter = ({ x, y, value }: { x: number; y: number; value: string }) => (
  <g>
    <rect x={x - 48} y={y - 26} width={96} height={52} rx={8} fill={AMBER} stroke={INK} strokeWidth={2} />
    <rect x={x - 39} y={y - 17} width={78} height={34} rx={4} fill="#052e16" />
    <T x={x} y={y + 6} size={17} bold fill="#86efac">
      {value}
    </T>
  </g>
);
const Resistor = ({ x, y, label, missing = false }: { x: number; y: number; label: string; missing?: boolean }) => (
  <g>
    <rect x={x - 13} y={y - 26} width={26} height={52} rx={4} fill={missing ? "#ffffff" : "#fde68a"} stroke={missing ? RED : LINE} strokeWidth={2.5} strokeDasharray={missing ? "5 4" : undefined} />
    <T x={x} y={y + 46} size={14} bold fill={missing ? RED : INK}>
      {label}
    </T>
  </g>
);
/* Bits dibujados como escalones. */
const steps = (bits: number[], x: number, w: number, y0: number, y1: number) => bits.map((b, i) => `${i ? "L" : "M"}${x + i * w} ${b ? y1 : y0}L${x + (i + 1) * w} ${b ? y1 : y0}`).join("");
const BITS = [0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0];

const FIGURES: Record<FigureId, { title: string; h: number; art: ReactNode }> = {
  agua: {
    title: "El agua en altura empuja, la manguera angosta frena y el chorro es lo que pasa",
    h: 210,
    art: (
      <>
        <rect x={40} y={24} width={110} height={92} rx={6} fill="#e0f2fe" stroke={LINE} strokeWidth={3} />
        <rect x={42} y={48} width={106} height={66} fill="#7dd3fc" />
        <P d="M95 116V170H215" color="#38bdf8" w={16} />
        <P d="M215 170H285" color="#38bdf8" w={6} />
        <P d="M285 170H372" color="#38bdf8" w={16} />
        <P d="M372 170Q412 170 418 198" color="#38bdf8" w={8} />
        <rect x={211} y={152} width={78} height={36} rx={6} fill="none" stroke={LINE} strokeWidth={3} />
        <Arrow x1={22} y1={50} x2={22} y2={168} />
        <T x={168} y={64} anchor="start" bold>
          Tensión
        </T>
        <T x={168} y={83} anchor="start" size={14}>
          la altura: cuánto empuja
        </T>
        <T x={250} y={124} bold>
          Resistencia
        </T>
        <T x={250} y={142} size={14}>
          lo angosto
        </T>
        <T x={404} y={124} bold>
          Corriente
        </T>
        <T x={404} y={142} size={14}>
          lo que pasa
        </T>
      </>
    ),
  },
  "medir-tension": {
    title: "Tester en voltios: punta negra en la chapa, punta roja en el cable que llega a la lámpara, llave puesta",
    h: 240,
    art: (
      <>
        <Box x={20} y={80} w={84} h={60} label="Batería" fill="#e0f2fe" />
        <P d="M62 80V40H180M226 40H350V74" />
        <P d="M180 40H226" color={GREEN} w={6} />
        <T x={203} y={24} bold fill={GREEN}>
          Llave ON
        </T>
        <circle cx={350} cy={100} r={26} fill="#fde047" stroke={LINE} strokeWidth={3} />
        <T x={350} y={105} size={13} bold>
          Lámpara
        </T>
        <P d="M350 126V206M62 140V206" />
        <P d="M20 206H460" color="#475569" w={9} />
        <T x={424} y={230} bold>
          Chapa
        </T>
        <Meter x={215} y={124} value="12,4 V" />
        <P d="M245 98Q290 60 344 60" color={RED} w={3.5} />
        <Dot x={350} y={60} fill={RED} r={8} />
        <P d="M190 150V198" color={INK} w={3.5} />
        <Dot x={190} y={204} r={8} />
      </>
    ),
  },
  "medir-resistencia": {
    title: "Tester en ohmios: una punta en cada extremo del cable, sin llave. Sano, casi cero. Cortado, OL",
    h: 230,
    art: (
      <>
        <T x={120} y={24} bold>
          Cable sano
        </T>
        <T x={360} y={24} bold>
          Cable cortado
        </T>
        <P d="M30 60H210" color={BLUE} w={7} />
        <P d="M270 60H345M375 60H450" color={BLUE} w={7} />
        <T x={360} y={66} size={20} bold fill={RED}>
          ✕
        </T>
        <Meter x={120} y={140} value="0,1 Ω" />
        <Meter x={360} y={140} value="OL" />
        {[30, 270].map((x) => (
          <g key={x}>
            <P d={`M${x + 62} 114Q${x + 20} 100 ${x} 68`} color={RED} w={3.5} />
            <P d={`M${x + 118} 114Q${x + 160} 100 ${x + 180} 68`} color={INK} w={3.5} />
            <Dot x={x} y={60} fill={RED} r={8} />
            <Dot x={x + 180} y={60} r={8} />
          </g>
        ))}
        <T x={240} y={208}>
          Siempre con la llave cortada
        </T>
      </>
    ),
  },
  conector: {
    title: "Un conector abierto: de un lado el cableado, del otro la pieza, con los pines numerados",
    h: 210,
    art: (
      <>
        <rect x={150} y={50} width={56} height={110} rx={6} fill="#e2e8f0" stroke={LINE} strokeWidth={2.5} />
        <rect x={270} y={50} width={56} height={110} rx={6} fill="#fef3c7" stroke={LINE} strokeWidth={2.5} />
        <rect x={326} y={40} width={124} height={130} rx={8} fill="#ffffff" stroke={LINE} strokeWidth={2.5} />
        <T x={388} y={110} bold>
          Pieza
        </T>
        {([["#111827", "#facc15"], ["#f8fafc", null], ["#15803d", "#f8fafc"]] as [string, string | null][]).map(([color, stripe], i) => {
          const y = 74 + i * 31;
          return (
            <g key={y}>
              <P d={`M20 ${y}H150`} color={INK} w={9} />
              <P d={`M20 ${y}H150`} color={color} w={6} />
              {stripe && <P d={`M20 ${y}H150`} color={stripe} w={2} dash="8 8" />}
              <Dot x={198} y={y} />
              <Dot x={278} y={y} />
              <T x={172} y={y + 5} bold>
                {i + 1}
              </T>
              <T x={302} y={y + 5} bold>
                {i + 1}
              </T>
            </g>
          );
        })}
        <T x={110} y={196} bold>
          Lado del cableado
        </T>
        <T x={345} y={196} bold>
          Lado de la pieza
        </T>
        <T x={238} y={30} size={14}>
          desenchufado
        </T>
      </>
    ),
  },
  rele: {
    title: "Relé: una corriente chica atrae la llave y deja pasar una corriente grande",
    h: 220,
    art: (
      <>
        <rect x={130} y={24} width={220} height={150} rx={10} fill="#f8fafc" stroke={LINE} strokeWidth={2.5} strokeDasharray="8 5" />
        <P d="M20 70H180" color={BLUE} w={3} />
        <P d="M20 130H180" color={BLUE} w={3} />
        <rect x={166} y={64} width={32} height={72} rx={5} fill="#bae6fd" stroke={BLUE} strokeWidth={2.5} />
        {[78, 92, 106, 120].map((y) => (
          <P key={y} d={`M166 ${y}H198`} color={BLUE} w={2.5} />
        ))}
        <P d="M206 100H238" color={BLUE} w={2.5} dash="4 5" />
        <P d="M290 24V66M290 134V174" color={RED} w={8} />
        <P d="M290 66L262 128" color={RED} w={8} />
        <Dot x={290} y={66} r={8} />
        <Dot x={290} y={134} r={8} />
        <Arrow x1={440} y1={40} x2={440} y2={160} color={RED} />
        <T x={72} y={56} bold fill={BLUE}>
          Orden
        </T>
        <T x={72} y={154} size={14} fill={BLUE}>
          corriente chica
        </T>
        <T x={392} y={92} bold fill={RED}>
          Trabajo
        </T>
        <T x={392} y={111} size={14} fill={RED}>
          grande
        </T>
        <T x={240} y={202}>
          La bobina atrae la llave: ahí se oye el clic
        </T>
      </>
    ),
  },
  "tres-fallas": {
    title: "Tres cables: uno cortado, uno que toca la chapa y uno con un punto sulfatado",
    h: 260,
    art: (
      <>
        <T x={12} y={38} anchor="start" bold>
          Cortado
        </T>
        <P d="M130 34H270M306 34H440" color={BLUE} w={7} />
        <T x={288} y={41} size={20} bold fill={RED}>
          ✕
        </T>
        <T x={288} y={68} size={14}>
          no pasa nada
        </T>
        <T x={12} y={118} anchor="start" bold>
          A masa
        </T>
        <P d="M130 114H440" color={BLUE} w={7} />
        <P d="M288 114V148" color={RED} w={6} />
        <P d="M130 152H440" color="#475569" w={8} />
        <T x={390} y={176} size={14}>
          vuelve por la chapa
        </T>
        <T x={12} y={218} anchor="start" bold>
          Mal contacto
        </T>
        <P d="M130 214H440" color={BLUE} w={7} />
        <circle cx={288} cy={214} r={15} fill="#86efac" stroke={GREEN} strokeWidth={2.5} strokeDasharray="4 3" />
        <T x={288} y={250} size={14}>
          pasa, pero poco
        </T>
      </>
    ),
  },
  "pantalla-osc": {
    title: "Pantalla de osciloscopio: voltios hacia arriba, tiempo hacia la derecha",
    h: 240,
    art: (
      <>
        <rect x={64} y={14} width={390} height={180} rx={8} fill="#020617" />
        {Array.from({ length: 12 }, (_, i) => (
          <P key={`v${i}`} d={`M${97 + i * 30} 14V194`} color={LINE} w={1} />
        ))}
        {Array.from({ length: 5 }, (_, i) => (
          <P key={`h${i}`} d={`M64 ${44 + i * 30}H454`} color={LINE} w={1} />
        ))}
        <P d={steps([0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0], 64, 30, 164, 74)} color="#4ade80" w={3} />
        <Arrow x1={44} y1={190} x2={44} y2={24} />
        <Arrow x1={70} y1={214} x2={440} y2={214} />
        <T x={22} y={110} bold>
          V
        </T>
        <T x={250} y={235} bold>
          Tiempo
        </T>
        <T x={446} y={68} anchor="end" size={14} fill="#e2e8f0">
          5 V
        </T>
        <T x={446} y={184} anchor="end" size={14} fill="#e2e8f0">
          0 V
        </T>
      </>
    ),
  },
  central: {
    title: "Los sensores informan, la central decide y los actuadores hacen",
    h: 190,
    art: (
      <>
        <Box x={12} y={16} w={122} h={44} label="Temperatura" fill="#dcfce7" />
        <Box x={12} y={70} w={122} h={44} label="Posición" fill="#dcfce7" />
        <Box x={12} y={124} w={122} h={44} label="Velocidad" fill="#dcfce7" />
        <Box x={190} y={50} w={104} h={84} label="Central" sub="decide" fill="#e0e7ff" />
        <Box x={350} y={16} w={118} h={44} label="Inyector" fill="#fee2e2" />
        <Box x={350} y={70} w={118} h={44} label="Ventilador" fill="#fee2e2" />
        <Box x={350} y={124} w={118} h={44} label="Motor eléctrico" fill="#fee2e2" />
        <Arrow x1={136} y1={38} x2={186} y2={74} />
        <Arrow x1={136} y1={92} x2={186} y2={92} />
        <Arrow x1={136} y1={146} x2={186} y2={110} />
        <Arrow x1={296} y1={74} x2={346} y2={38} />
        <Arrow x1={296} y1={92} x2={346} y2={92} />
        <Arrow x1={296} y1={110} x2={346} y2={146} />
        <T x={73} y={187} size={14}>
          sensores
        </T>
        <T x={409} y={187} size={14}>
          actuadores
        </T>
      </>
    ),
  },
  divisor: {
    title: "Escala de una señal de 0 a 5 voltios: los extremos son una falla y el medio es normal",
    h: 210,
    art: (
      <>
        <rect x={90} y={16} width={46} height={176} fill="#bbf7d0" stroke={LINE} strokeWidth={2} />
        <rect x={90} y={16} width={46} height={18} fill="#fca5a5" stroke={LINE} strokeWidth={2} />
        <rect x={90} y={174} width={46} height={18} fill="#fca5a5" stroke={LINE} strokeWidth={2} />
        <T x={78} y={30} anchor="end" bold>
          5 V
        </T>
        <T x={78} y={190} anchor="end" bold>
          0 V
        </T>
        <T x={78} y={48} anchor="end" size={13}>
          4,5
        </T>
        <T x={78} y={172} anchor="end" size={13}>
          0,5
        </T>
        <T x={156} y={30} anchor="start" bold fill="#b91c1c">
          Extremo: circuito abierto
        </T>
        <T x={156} y={98} anchor="start" bold fill={GREEN}>
          Zona de trabajo
        </T>
        <T x={156} y={118} anchor="start" size={14}>
          la central cree lo que ve,
        </T>
        <T x={156} y={136} anchor="start" size={14}>
          aunque el sensor mienta
        </T>
        <T x={156} y={189} anchor="start" bold fill="#b91c1c">
          Extremo: circuito a masa
        </T>
      </>
    ),
  },
  "conector-diagnostico": {
    title: "Conector de diagnóstico de 16 pines: 4 masa, 6 CAN-H, 7 línea K, 14 CAN-L y 16 batería",
    h: 220,
    art: (
      <>
        <path d="M60 40H420L396 160H84Z" fill="#e2e8f0" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
        {Array.from({ length: 16 }, (_, i) => {
          const pin = i + 1;
          const x = 97 + (i % 8) * 41;
          const y = i < 8 ? 76 : 126;
          const color = { 4: "#111827", 6: "#ffffff", 7: BLUE, 14: RED, 16: "#db2777" }[pin];
          return (
            <g key={pin}>
              <rect x={x - 14} y={y - 15} width={28} height={30} rx={4} fill={color ?? "#cbd5e1"} stroke={LINE} strokeWidth={color ? 2.5 : 1} />
              <T x={x} y={y + 5} size={14} bold fill={!color ? "#475569" : pin === 6 ? INK : "#ffffff"}>
                {pin}
              </T>
            </g>
          );
        })}
        <T x={220} y={26} size={14} bold>
          4 masa
        </T>
        <T x={302} y={26} size={14} bold>
          6 CAN-H
        </T>
        <T x={388} y={26} size={14} bold>
          7 línea K
        </T>
        <T x={302} y={184} size={14} bold>
          14 CAN-L
        </T>
        <T x={394} y={184} size={14} bold>
          16 batería
        </T>
        <T x={240} y={210} size={14}>
          Los demás pines cambian según el auto
        </T>
      </>
    ),
  },
  bus: {
    title: "Antes, un cable por cada dato. Con una red, todos los módulos comparten dos cables",
    h: 260,
    art: (
      <>
        <T x={12} y={22} anchor="start" bold>
          Antes
        </T>
        {[["Motor", 80], ["Tablero", 200], ["ABS", 320], ["Dirección", 430]].map(([n, x]) => (
          <g key={n}>
            <rect x={Number(x) - 42} y={34} width={84} height={28} rx={6} fill="#ffffff" stroke={LINE} strokeWidth={2} />
            <T x={Number(x)} y={53} size={14} bold>
              {n}
            </T>
          </g>
        ))}
        {[[60, 180, 78], [70, 300, 86], [80, 410, 94], [190, 310, 102], [200, 420, 110], [320, 430, 118]].map(([a, b, y]) => (
          <P key={y} d={`M${a} 62V${y}H${b}V62`} color="#94a3b8" w={2.5} />
        ))}
        <T x={12} y={152} anchor="start" bold>
          Con una red
        </T>
        {[["Motor", 80], ["Tablero", 200], ["ABS", 320], ["Dirección", 430]].map(([n, x]) => (
          <g key={n}>
            <rect x={Number(x) - 42} y={164} width={84} height={28} rx={6} fill="#ffffff" stroke={LINE} strokeWidth={2} />
            <T x={Number(x)} y={183} size={14} bold>
              {n}
            </T>
            <P d={`M${Number(x) - 7} 192V222`} color={INK} w={5} />
            <P d={`M${Number(x) - 7} 192V222`} color="#f8fafc" w={2.5} />
            <P d={`M${Number(x) + 7} 192V238`} color={RED} w={4} />
          </g>
        ))}
        <P d="M40 222H460" color={INK} w={7} />
        <P d="M40 222H460" color="#f8fafc" w={4} />
        <P d="M40 238H460" color={RED} w={6} />
      </>
    ),
  },
  espejo: {
    title: "CAN-H sube de 2,5 a 3,5 voltios mientras CAN-L baja de 2,5 a 1,5",
    h: 220,
    art: (
      <>
        {([["3,5 V", 40], ["2,5 V", 105], ["1,5 V", 170]] as [string, number][]).map(([v, y]) => (
          <g key={v}>
            <P d={`M66 ${y}H410`} color="#cbd5e1" w={1.5} />
            <T x={58} y={y + 5} anchor="end" size={14}>
              {v}
            </T>
          </g>
        ))}
        <P d={steps(BITS, 70, 28, 103, 40)} color={LINE} w={7} />
        <P d={steps(BITS, 70, 28, 103, 40)} color="#f8fafc" w={3.5} />
        <P d={steps(BITS, 70, 28, 107, 170)} color={RED} />
        <T x={412} y={62} anchor="start" size={14} bold>
          CAN-H
        </T>
        <T x={412} y={158} anchor="start" size={14} bold fill={RED}>
          CAN-L
        </T>
        <T x={140} y={208} size={14}>
          transmite
        </T>
        <T x={280} y={208} size={14}>
          reposo: juntos en 2,5 V
        </T>
      </>
    ),
  },
  resistencias: {
    title: "Una resistencia de 120 ohmios en cada punta: el tester ve las dos en paralelo y marca cerca de 60",
    h: 230,
    art: (
      <>
        <P d="M50 50H430" color={INK} w={7} />
        <P d="M50 50H430" color="#f8fafc" w={4} />
        <P d="M50 126H430" color={RED} w={6} />
        <P d="M50 50V62M50 114V126M430 50V62M430 114V126" />
        <Resistor x={50} y={88} label="" />
        <Resistor x={430} y={88} label="" />
        <T x={72} y={84} anchor="start" bold>
          120 Ω
        </T>
        <T x={72} y={102} anchor="start" size={13}>
          en el motor
        </T>
        <T x={408} y={84} anchor="end" bold>
          120 Ω
        </T>
        <T x={408} y={102} anchor="end" size={13}>
          en el ABS
        </T>
        <T x={240} y={32} bold>
          CAN-H
        </T>
        <T x={330} y={146} bold fill={RED}>
          CAN-L
        </T>
        <Meter x={240} y={196} value="60 Ω" />
        <P d="M214 170V58" color={RED} w={3} />
        <P d="M266 170V134" color={INK} w={3} />
        <Dot x={214} y={50} fill={RED} r={8} />
        <Dot x={266} y={126} r={8} />
      </>
    ),
  },
  "quien-falta": {
    title: "Tres módulos se quejan del mismo: ese es el que falta",
    h: 220,
    art: (
      <>
        <Box x={16} y={20} w={104} h={42} label="Motor" />
        <Box x={16} y={88} w={104} h={42} label="Tablero" />
        <Box x={16} y={156} w={104} h={42} label="Dirección" />
        <Box x={350} y={80} w={114} h={58} label="Airbag" sub="no se lo oye" fill="#fef2f2" stroke={RED} dashed />
        <Arrow x1={126} y1={42} x2={342} y2={94} color={RED} />
        <Arrow x1={126} y1={109} x2={342} y2={109} color={RED} />
        <Arrow x1={126} y1={176} x2={342} y2={124} color={RED} />
        <T x={246} y={48} size={14}>
          “no lo escucho”
        </T>
        <T x={246} y={188} size={14}>
          “no lo escucho”
        </T>
      </>
    ),
  },
  "dos-redes": {
    title: "El tablero está en la red del motor y en la de carrocería, y pasa los datos de una a la otra",
    h: 230,
    art: (
      <>
        <Box x={12} y={20} w={96} h={40} label="Motor" />
        <Box x={12} y={94} w={96} h={40} label="ABS" />
        <Box x={12} y={168} w={96} h={40} label="Dirección" />
        <Box x={190} y={78} w={110} h={72} label="Tablero" sub="intermediario" fill="#fef3c7" />
        <Box x={366} y={44} w={102} h={46} label="Carrocería" />
        <Box x={352} y={138} w={116} h={46} label="Inmovilizador" />
        <P d="M108 34H142M108 108H142M108 182H142M142 34V182M142 108H190" color={INK} w={6} />
        <P d="M108 34H142M108 108H142M108 182H142M142 34V182M142 108H190" color="#f8fafc" w={3.5} />
        <P d="M108 46H154M108 120H154M108 194H154M154 46V194M154 120H190" color={RED} />
        <P d="M300 114H328M328 67V161M328 67H366M328 161H352" color={LIME} w={6} />
        <T x={236} y={200} size={14} bold>
          rápida, dos cables
        </T>
        <T x={392} y={222} size={14} bold fill="#3f6212">
          lenta, un cable
        </T>
      </>
    ),
  },
  "linea-k": {
    title: "Tres caminos del escáner: por la red del motor, por la línea K y a través del módulo de carrocería",
    h: 230,
    art: (
      <>
        <Box x={12} y={84} w={90} h={56} label="Escáner" fill="#1e293b" />
        <T x={57} y={117} bold fill="#ffffff">
          Escáner
        </T>
        <Box x={186} y={12} w={130} h={40} label="Motor" />
        <Box x={186} y={72} w={130} h={56} label="ABS, dirección," sub="airbag" />
        <Box x={186} y={156} w={130} h={44} label="Carrocería" />
        <Box x={366} y={134} w={104} h={36} label="Tablero" />
        <Box x={362} y={184} w={112} h={36} label="Inmovilizador" />
        <P d="M57 84V32H186" color={RED} w={4.5} />
        <P d="M102 104H186M144 104V178H186" color={BLUE} w={4.5} />
        <P d="M316 178H340M340 152V202M340 152H366M340 202H362" color={LIME} w={4.5} />
        <T x={122} y={24} size={14} bold fill={RED}>
          CAN
        </T>
        <T x={134} y={96} size={14} bold fill={BLUE}>
          línea K
        </T>
        <T x={400} y={122} size={14} bold fill="#3f6212">
          red de carrocería
        </T>
      </>
    ),
  },
  ruido: {
    title: "Un pico de ruido entra igual en los dos cables, y la diferencia entre ellos no cambia",
    h: 230,
    art: (
      <>
        <P d="M30 60H190L205 26L220 60H330" color={LINE} w={6} />
        <P d="M30 60H190L205 26L220 60H330" color="#f8fafc" w={3} />
        <P d="M30 126H190L205 92L220 126H330" color={RED} />
        <P d="M30 196H330" color={GREEN} w={5} />
        <T x={344} y={58} anchor="start" bold>
          CAN-H
        </T>
        <T x={344} y={124} anchor="start" bold fill={RED}>
          CAN-L
        </T>
        <T x={344} y={192} anchor="start" bold fill={GREEN}>
          Diferencia
        </T>
        <T x={344} y={210} anchor="start" size={14} fill={GREEN}>
          siempre 2 V
        </T>
        <T x={205} y={16} size={14}>
          ruido
        </T>
        <P d="M205 140V182" color="#94a3b8" w={2} dash="4 5" />
      </>
    ),
  },
  rebote: {
    title: "Con las dos resistencias la señal es limpia. Sin una, rebota y tarda en volver",
    h: 210,
    art: (
      <>
        <T x={120} y={24} bold>
          Con las dos
        </T>
        <P d="M20 150H60L66 60H140L148 146L156 150H220" color={GREEN} />
        <T x={360} y={24} bold>
          Falta una
        </T>
        <P d="M260 150H300L304 40L312 76L320 50L328 68L336 58H380C390 58 388 176 398 170C406 132 412 166 420 158C426 144 434 154 460 150" color={RED} />
        <T x={120} y={186} size={14}>
          vuelve rápido al reposo
        </T>
        <T x={360} y={186} size={14}>
          rebota y queda sin margen
        </T>
      </>
    ),
  },
  mensaje: {
    title: "Partes de un mensaje CAN: inicio, identificador, control, datos, verificación, confirmación y fin",
    h: 150,
    art: (
      <>
        {([["Inicio", 10, 20, "#e2e8f0"], ["Identificador", 30, 104, "#ddd6fe"], ["Control", 134, 40, "#e2e8f0"], ["Datos", 174, 150, "#bbf7d0"], ["Verificación", 324, 88, "#fde68a"], ["ACK", 412, 28, "#fecaca"], ["Fin", 440, 30, "#e2e8f0"]] as [string, number, number, string][]).map(([name, x, w, fill], i) => (
          <g key={name}>
            <rect x={x} y={50} width={w} height={46} fill={fill} stroke={LINE} strokeWidth={2} />
            {w > 80 ? (
              <T x={x + w / 2} y={78} size={14} bold>
                {name}
              </T>
            ) : (
              <>
                <P d={`M${x + w / 2} ${i % 2 ? 98 : 48}V${i % 2 ? 108 : 38}`} w={1.5} />
                <T x={x + w / 2 + (i === 0 ? 10 : 0)} y={i % 2 ? 124 : 32} size={14}>
                  {name}
                </T>
              </>
            )}
          </g>
        ))}
        <T x={249} y={122} size={14}>
          hasta 8 bytes
        </T>
      </>
    ),
  },
  arbitraje: {
    title: "Dos módulos empiezan juntos: el que manda un 1 y ve un 0 se calla",
    h: 230,
    art: (
      <>
        {(
          [
            ["Módulo A", [0, 1, 1, 0, 1, 0, 0], 26, GREEN],
            ["Módulo B", [0, 1, 1, 1], 92, RED],
            ["En el cable", [0, 1, 1, 0, 1, 0, 0], 158, INK],
          ] as [string, number[], number, string][]
        ).map(([name, bits, y, color]) => (
          <g key={name}>
            <T x={104} y={y + 27} anchor="end" bold fill={color}>
              {name}
            </T>
            <P d={steps(bits, 118, 42, y + 38, y + 6)} color={color} />
            {bits.map((b, i) => (
              <T key={i} x={139 + i * 42} y={y + (b ? 24 : 30)} size={13}>
                {b}
              </T>
            ))}
          </g>
        ))}
        <P d="M244 20V214" color="#94a3b8" w={2} dash="5 5" />
        <P d="M286 20V214" color="#94a3b8" w={2} dash="5 5" />
        <T x={298} y={122} anchor="start" bold fill={RED}>
          se calla
        </T>
        <T x={265} y={226} size={14}>
          acá se decide
        </T>
      </>
    ),
  },
  estados: {
    title: "Con más errores, un módulo pasa de activo a pasivo y después se anula",
    h: 150,
    art: (
      <>
        <Box x={12} y={40} w={116} h={56} label="Activo" sub="0 a 127" fill="#dcfce7" />
        <Box x={182} y={40} w={116} h={56} label="Pasivo" sub="128 a 255" fill="#fef9c3" />
        <Box x={352} y={40} w={116} h={56} label="Anulado" sub="más de 255" fill="#fee2e2" />
        <Arrow x1={132} y1={56} x2={178} y2={56} color={RED} />
        <Arrow x1={178} y1={82} x2={132} y2={82} color={GREEN} />
        <Arrow x1={302} y1={68} x2={348} y2={68} color={RED} />
        <P d="M410 98V126H70V108" color={GREEN} w={3} dash="7 6" />
        <T x={240} y={144} size={14}>
          vuelve si la red queda tranquila
        </T>
        <T x={240} y={24} size={14}>
          errores: suman hacia la derecha
        </T>
      </>
    ),
  },
  dividir: {
    title: "Desconectar el conector intermedio parte la red en dos: la mitad que sigue en cero tiene el problema",
    h: 220,
    art: (
      <>
        <T x={110} y={24} bold>
          Vano motor
        </T>
        <T x={370} y={24} bold>
          Habitáculo
        </T>
        <P d="M30 100H212M268 100H450" color={INK} w={7} />
        <P d="M30 100H212M268 100H450" color="#f8fafc" w={4} />
        <P d="M30 116H212M268 116H450" color={RED} w={5} />
        <P d="M120 100V116" color={RED} w={12} />
        <T x={120} y={90} size={14} bold fill={RED}>
          se tocan
        </T>
        <rect x={208} y={84} width={24} height={48} rx={4} fill="#fff7ed" stroke="#b45309" strokeWidth={2.5} strokeDasharray="5 4" />
        <rect x={250} y={84} width={24} height={48} rx={4} fill="#fff7ed" stroke="#b45309" strokeWidth={2.5} strokeDasharray="5 4" />
        <T x={241} y={68} size={14}>
          separado
        </T>
        <Meter x={110} y={168} value="0,4 Ω" />
        <Meter x={370} y={168} value="110 Ω" />
        <P d="M110 142V124M370 142V124" color={INK} w={3} />
        <T x={110} y={214} size={14} bold fill={RED}>
          acá está
        </T>
        <T x={370} y={214} size={14} bold fill={GREEN}>
          este lado, sano
        </T>
      </>
    ),
  },
};

export function Figure({ id }: { id: FigureId }) {
  const { title, h, art } = FIGURES[id];
  return (
    <figure className="space-y-2">
      <div className="rounded-xl bg-white p-1.5 sm:p-3 shadow-sm ring-1 ring-slate-200">
        <svg viewBox={`0 0 480 ${h}`} role="img" aria-label={title} className="mx-auto block h-auto w-full max-w-xl">
          {art}
        </svg>
      </div>
      <figcaption className="text-sm leading-relaxed text-slate-600">{title}.</figcaption>
    </figure>
  );
}
