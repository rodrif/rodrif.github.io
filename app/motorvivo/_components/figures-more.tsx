import type { MoreFigureId } from "../figure-ids";
import { AMBER, Arrow, BLUE, Box, Dot, GREEN, INK, LINE, Meter, P, RED, T, type Drawing } from "./figure-kit";

const wave = (x0: number, x1: number, y: number, amp: number, turns: number, shape: (v: number) => number = (v) => v) =>
  Array.from({ length: 121 }, (_, i) => `${i ? "L" : "M"}${(x0 + ((x1 - x0) * i) / 120).toFixed(1)} ${(y - amp * shape(Math.sin((2 * Math.PI * turns * i) / 120))).toFixed(1)}`).join("");
const square = (x: number, w: number, n: number, low: number, high: number, skip: number[] = []) => Array.from({ length: n }, (_, i) => (skip.includes(i) ? `${i ? "L" : "M"}${x + i * w} ${low}L${x + (i + 1) * w} ${low}` : `${i ? "L" : "M"}${x + i * w} ${low}V${high}H${x + (i + 0.5) * w}V${low}H${x + (i + 1) * w}`)).join("");
const Wheel = ({ x, broken = false }: { x: number; broken?: boolean }) => (
  <g>
    <circle cx={x} cy={96} r={62} fill="#e2e8f0" stroke={LINE} strokeWidth={3} />
    {Array.from({ length: 20 }, (_, i) => {
      const a = (i * Math.PI) / 10;
      const gone = broken && (i === 16 || i === 17);
      return <P key={i} d={`M${(x + 48 * Math.cos(a)).toFixed(1)} ${(96 + 48 * Math.sin(a)).toFixed(1)}L${(x + 59 * Math.cos(a)).toFixed(1)} ${(96 + 59 * Math.sin(a)).toFixed(1)}`} color={gone ? "#e2e8f0" : i % 2 ? RED : BLUE} w={9} />;
    })}
    <circle cx={x} cy={96} r={22} fill="#94a3b8" stroke={LINE} strokeWidth={3} />
    <rect x={x + 68} y={80} width={34} height={30} rx={4} fill={INK} />
  </g>
);
/* Cilindro en corte: `y` es la altura del pistón. */
const Cylinder = ({ x, y, intake = false, exhaust = false, fill = "#e0f2fe" }: { x: number; y: number; intake?: boolean; exhaust?: boolean; fill?: string }) => (
  <g>
    <rect x={x} y={40} width={70} height={y - 40} fill={fill} />
    <P d={`M${x} 40V150M${x + 70} 40V150M${x} 40H${x + 70}`} w={5} />
    <rect x={x + 3} y={y} width={64} height={26} rx={3} fill="#94a3b8" stroke={INK} strokeWidth={2} />
    <P d={`M${x + 35} ${y + 14}L${x + 35} 168`} w={7} color="#64748b" />
    {[
      [x + 18, intake],
      [x + 52, exhaust],
    ].map(([vx, open]) => (
      <P key={Number(vx)} d={`M${vx} ${open ? 26 : 18}V${open ? 54 : 44}M${Number(vx) - 11} ${open ? 54 : 44}H${Number(vx) + 11}`} w={4} color={INK} />
    ))}
  </g>
);
const Lamp = ({ x, y, on, label }: { x: number; y: number; on: "si" | "no" | "poco"; label: string }) => (
  <g>
    <circle cx={x} cy={y} r={17} fill={on === "si" ? "#facc15" : on === "poco" ? "#fef3c7" : "#e2e8f0"} stroke={LINE} strokeWidth={2.5} />
    <T x={x} y={y - 24} size={14} bold>
      {label}
    </T>
  </g>
);

export const moreFigures: Record<MoreFigureId, Drawing> = {
  acelerador: {
    title: "El pedal informa, la central decide, el motor mueve la mariposa y otro sensor confirma",
    h: 190,
    art: (
      <>
        <Box x={12} y={56} w={92} h={56} label="Pedal" sub="2 señales" fill="#dcfce7" />
        <Box x={164} y={44} w={104} h={80} label="Central" fill="#e0e7ff" />
        <Box x={326} y={16} w={142} h={44} label="Motor" fill="#fee2e2" />
        <circle cx={398} cy={124} r={36} fill="#f8fafc" stroke={LINE} strokeWidth={4} />
        <P d="M374 144L422 104" w={6} color={INK} />
        <T x={398} y={182} bold>
          Mariposa
        </T>
        <Arrow x1={108} y1={84} x2={160} y2={84} />
        <Arrow x1={272} y1={64} x2={322} y2={42} />
        <Arrow x1={398} y1={62} x2={398} y2={84} />
        <Arrow x1={358} y1={130} x2={272} y2={108} color={GREEN} />
        <T x={296} y={148} size={14} fill={GREEN}>
          2 señales
        </T>
        <T x={296} y={26} size={14}>
          orden
        </T>
      </>
    ),
  },
  "pedal-doble": {
    title: "Al pisar, la señal A sube de 1 a 4,5 voltios y la B, de 0,5 a 2,3: siempre la mitad",
    h: 210,
    art: (
      <>
        <P d="M60 20V170H410" w={3} />
        <P d="M60 139L400 31" color={RED} />
        <P d="M60 154L400 99" color={BLUE} />
        <T x={52} y={36} anchor="end" size={14}>
          4,5
        </T>
        <T x={52} y={104} anchor="end" size={14}>
          2,3
        </T>
        <T x={52} y={138} anchor="end" size={14}>
          1,0
        </T>
        <T x={52} y={160} anchor="end" size={14}>
          0,5
        </T>
        <T x={408} y={36} anchor="start" bold fill={RED}>
          A
        </T>
        <T x={408} y={104} anchor="start" bold fill={BLUE}>
          B
        </T>
        <T x={66} y={192} anchor="start" size={14}>
          suelto
        </T>
        <T x={400} y={192} anchor="end" size={14}>
          a fondo
        </T>
      </>
    ),
  },
  corona: {
    title: "La corona gira con la rueda y el sensor da un pulso por cada polo",
    h: 180,
    art: (
      <>
        <Wheel x={86} />
        <T x={86} y={101} size={13} bold>
          eje
        </T>
        <T x={172} y={132} size={14} bold>
          Sensor
        </T>
        <P d={square(230, 23, 10, 112, 62)} color={GREEN} />
        <T x={345} y={148} bold fill={GREEN}>
          pulsos parejos
        </T>
      </>
    ),
  },
  "corona-rota": {
    title: "Si falta un pedazo de corona, falta un pulso en cada vuelta, siempre en el mismo lugar",
    h: 180,
    art: (
      <>
        <Wheel x={86} broken />
        <T x={102} y={24} size={14} bold fill={RED}>
          dañada
        </T>
        <P d={square(230, 23, 10, 112, 62, [3, 8])} color={GREEN} />
        <T x={311} y={50} size={14} bold fill={RED}>
          falta
        </T>
        <T x={426} y={50} size={14} bold fill={RED}>
          falta
        </T>
        <T x={345} y={148} size={14}>
          una vuelta entre hueco y hueco
        </T>
      </>
    ),
  },
  "par-espejo": {
    title: "Las dos señales del volante se cruzan en 2,5 voltios y sumadas dan siempre 5",
    h: 210,
    art: (
      <>
        <P d="M60 20V170H410" w={3} />
        <P d="M235 20V170" color="#94a3b8" w={2} dash="5 5" />
        <P d="M66 136L404 46" color={RED} />
        <P d="M66 46L404 136" color={BLUE} />
        <Dot x={235} y={91} />
        <T x={52} y={52} anchor="end" size={14}>
          3,3
        </T>
        <T x={52} y={96} anchor="end" size={14}>
          2,5
        </T>
        <T x={52} y={141} anchor="end" size={14}>
          1,7
        </T>
        <T x={410} y={42} anchor="start" size={14} bold fill={RED}>
          principal
        </T>
        <T x={400} y={156} size={14} bold fill={BLUE}>
          secundaria
        </T>
        <T x={78} y={192} anchor="start" size={14}>
          izquierda
        </T>
        <T x={235} y={192} size={14} bold>
          derecho
        </T>
        <T x={400} y={192} anchor="end" size={14}>
          derecha
        </T>
      </>
    ),
  },
  "motor-trifasico": {
    title: "Tres bobinas unidas en el centro: entre dos cables, continuidad; contra la chapa, ninguna",
    h: 200,
    art: (
      <>
        <circle cx={130} cy={98} r={80} fill="#f1f5f9" stroke={LINE} strokeWidth={3} />
        <P d="M130 98L130 30M130 98L70 138M130 98L190 138" color={RED} w={6} />
        <Dot x={130} y={98} />
        {[["U", 130, 30], ["V", 70, 138], ["W", 190, 138]].map(([n, x, y]) => (
          <g key={n}>
            <circle cx={Number(x)} cy={Number(y)} r={14} fill="#ffffff" stroke={LINE} strokeWidth={2.5} />
            <T x={Number(x)} y={Number(y) + 5} bold>
              {n}
            </T>
          </g>
        ))}
        <Meter x={300} y={52} value="0,2 Ω" />
        <T x={358} y={58} anchor="start" size={14} bold>
          entre dos fases
        </T>
        <Meter x={300} y={140} value="OL" />
        <T x={358} y={146} anchor="start" size={14} bold>
          contra la chapa
        </T>
      </>
    ),
  },
  "cuatro-cilindros": {
    title: "Tres cilindros trabajan y uno no: el motor tiembla y la luz parpadea",
    h: 190,
    art: (
      <>
        {[1, 2, 3, 4].map((n) => {
          const x = 30 + (n - 1) * 112;
          const bad = n === 2;
          return (
            <g key={n}>
              <rect x={x} y={34} width={82} height={100} rx={6} fill={bad ? "#f1f5f9" : "#ffedd5"} stroke={bad ? RED : LINE} strokeWidth={3} strokeDasharray={bad ? "7 5" : undefined} />
              {!bad && <path d={`M${x + 41} 42L${x + 60} 66L${x + 52} 84H${x + 30}L${x + 22} 66Z`} fill="#f97316" />}
              <rect x={x + 5} y={90} width={72} height={28} rx={4} fill="#94a3b8" stroke={INK} strokeWidth={2} />
              <T x={x + 41} y={24} bold>
                {n}
              </T>
              <T x={x + 41} y={158} size={14} bold fill={bad ? RED : GREEN}>
                {bad ? "no explota" : "trabaja"}
              </T>
            </g>
          );
        })}
        <T x={240} y={184} size={14}>
          código P0302
        </T>
      </>
    ),
  },
  cruce: {
    title: "Se cruzan las bobinas 1 y 2: si la falla se muda, la culpable es la bobina",
    h: 220,
    art: (
      <>
        {[
          [0, "Antes", ["A", "B"], 1],
          [250, "Después", ["B", "A"], 2],
        ].map(([dx, title, coils, bad]) => (
          <g key={String(title)}>
            <T x={Number(dx) + 112} y={22} bold>
              {String(title)}
            </T>
            {[1, 2].map((n) => {
              const x = Number(dx) + 18 + (n - 1) * 104;
              const letter = (coils as string[])[n - 1];
              return (
                <g key={n}>
                  <rect x={x + 18} y={40} width={50} height={42} rx={6} fill={letter === "A" ? "#fecaca" : "#bbf7d0"} stroke={LINE} strokeWidth={2.5} />
                  <T x={x + 43} y={67} bold>
                    {letter}
                  </T>
                  <P d={`M${x + 43} 82V104`} />
                  <rect x={x} y={104} width={86} height={56} rx={6} fill="#ffffff" stroke={n === bad ? RED : LINE} strokeWidth={3} />
                  <T x={x + 43} y={128} size={14} bold>
                    Cilindro {n}
                  </T>
                  <T x={x + 43} y={148} size={14} fill={n === bad ? RED : GREEN}>
                    {n === bad ? "falla" : "bien"}
                  </T>
                </g>
              );
            })}
          </g>
        ))}
        <T x={240} y={200} bold>
          La falla siguió a la bobina A
        </T>
      </>
    ),
  },
  lazo: {
    title: "La central mide el aire, calcula la nafta, mira el escape y corrige",
    h: 190,
    art: (
      <>
        <Box x={12} y={22} w={104} h={50} label="Aire" sub="medido" fill="#e0f2fe" />
        <Box x={186} y={22} w={104} h={50} label="Central" sub="calcula" fill="#e0e7ff" />
        <Box x={360} y={22} w={108} h={50} label="Inyector" fill="#fee2e2" />
        <Box x={360} y={118} w={108} h={50} label="Motor" sub="quema" fill="#ffedd5" />
        <Box x={186} y={118} w={104} h={50} label="Sonda" sub="mira" fill="#dcfce7" />
        <Arrow x1={120} y1={47} x2={182} y2={47} />
        <Arrow x1={294} y1={47} x2={356} y2={47} />
        <Arrow x1={414} y1={76} x2={414} y2={114} />
        <Arrow x1={356} y1={143} x2={294} y2={143} />
        <Arrow x1={238} y1={114} x2={238} y2={76} color={GREEN} />
        <T x={176} y={100} size={14} bold fill={GREEN}>
          corrección
        </T>
      </>
    ),
  },
  "aire-falso": {
    title: "El aire que entra por una rajadura no pasa por el medidor: la central no lo cuenta",
    h: 190,
    art: (
      <>
        <P d="M12 70H468M12 130H250M290 130H468" w={5} />
        <Box x={70} y={48} w={86} h={104} label="Medidor" fill="#e0e7ff" />
        <P d="M206 74L226 126" w={6} color={INK} />
        <T x={216} y={56} size={14} bold>
          Mariposa
        </T>
        <Arrow x1={16} y1={100} x2={62} y2={100} color={BLUE} />
        <Arrow x1={162} y1={100} x2={200} y2={100} color={BLUE} />
        <Arrow x1={270} y1={172} x2={270} y2={112} color={RED} />
        <T x={284} y={164} anchor="start" size={14} bold fill={RED}>
          aire sin medir
        </T>
        <Arrow x1={300} y1={100} x2={400} y2={100} color={BLUE} />
        <T x={436} y={105} bold>
          motor
        </T>
      </>
    ),
  },
  "arranque-dos": {
    title: "El circuito chico da la orden al relé y el grande mueve el motor de arranque",
    h: 230,
    art: (
      <>
        <Box x={12} y={96} w={84} h={48} label="Batería" fill="#e0f2fe" />
        <P d="M54 96V34H124M206 34H262" color={BLUE} w={3} />
        <Box x={124} y={16} w={82} h={36} label="Llave" />
        <Box x={262} y={16} w={82} h={36} label="Botón" />
        <P d="M344 34H400V74" color={BLUE} w={3} />
        <rect x={352} y={74} width={112} height={92} rx={8} fill="#f8fafc" stroke={LINE} strokeWidth={2.5} />
        <T x={408} y={96} bold>
          Relé
        </T>
        <T x={408} y={116} size={13} fill={BLUE}>
          bobina: clic
        </T>
        <P d="M96 134H352" color={RED} w={8} />
        <P d="M360 146H456" color={RED} w={6} />
        <P d="M408 166V196H272" color={RED} w={8} />
        <Box x={180} y={176} w={92} h={42} label="Motor" fill="#fee2e2" />
        <T x={234} y={74} size={14} bold fill={BLUE}>
          chico: la orden
        </T>
        <T x={220} y={124} size={14} bold fill={RED}>
          grande: la fuerza
        </T>
      </>
    ),
  },
  caida: {
    title: "Un mal contacto en serie se queda con parte de la tensión, y a la pieza le llega menos",
    h: 200,
    art: (
      <>
        <P d="M30 60H180M224 60H330M400 60H450V160H30V60" />
        <circle cx={202} cy={60} r={20} fill="#86efac" stroke={GREEN} strokeWidth={3} strokeDasharray="5 3" />
        <Box x={330} y={38} w={70} h={44} label="Pieza" fill="#fef3c7" />
        <Box x={8} y={90} w={60} h={42} label="12 V" fill="#e0f2fe" />
        <Meter x={202} y={122} value="4 V" />
        <P d="M172 96L180 68" color={RED} w={3} />
        <P d="M232 96L224 68" color={INK} w={3} />
        <Meter x={365} y={122} value="8 V" />
        <P d="M335 96L330 72" color={RED} w={3} />
        <P d="M395 96L400 72" color={INK} w={3} />
        <T x={202} y={28} size={14} bold fill={GREEN}>
          mal contacto
        </T>
        <T x={240} y={188} size={14}>
          sin corriente circulando, el contacto marcaría 0
        </T>
      </>
    ),
  },
  "luces-ramas": {
    title: "Freno, bocina y arranque comparten un fusible; los giros tienen otro; el faro sale del alternador",
    h: 210,
    art: (
      <>
        <Box x={12} y={42} w={86} h={48} label="Batería" fill="#e0f2fe" />
        <Box x={146} y={18} w={76} h={38} label="10 A" fill="#fef3c7" />
        <Box x={146} y={78} w={76} h={38} label="5 A" fill="#fef3c7" />
        <P d="M98 66H122M122 37V97M122 37H146M122 97H146" />
        <Arrow x1={226} y1={37} x2={276} y2={37} />
        <Arrow x1={226} y1={97} x2={276} y2={97} />
        <T x={284} y={42} anchor="start" bold>
          freno, bocina, arranque
        </T>
        <T x={284} y={102} anchor="start" bold>
          giros
        </T>
        <Box x={12} y={146} w={110} h={46} label="Alternador" fill="#dcfce7" />
        <Arrow x1={126} y1={169} x2={276} y2={169} color={GREEN} />
        <T x={284} y={174} anchor="start" bold>
          faro y luz de atrás
        </T>
        <T x={200} y={158} size={13} fill={GREEN}>
          motor en marcha
        </T>
      </>
    ),
  },
  "masa-compartida": {
    title: "Con la masa común cortada, la corriente del freno busca salida a través de otra lámpara",
    h: 210,
    art: (
      <>
        <P d="M20 56H120V84M120 118V160H400V118M400 84V56H460" />
        <P d="M20 56H120V84M120 118V160H400V118M400 84V56H460" color={RED} w={2.5} dash="8 7" />
        <Lamp x={120} y={101} on="poco" label="" />
        <Lamp x={400} y={101} on="poco" label="" />
        <T x={150} y={106} anchor="start" bold>
          Freno
        </T>
        <T x={370} y={106} anchor="end" bold>
          Giro
        </T>
        <P d="M260 160V172M260 188V200" />
        <P d="M20 204H460" color="#475569" w={8} />
        <T x={276} y={186} anchor="start" bold fill={RED}>
          ✕ masa cortada
        </T>
        <T x={70} y={42} size={14}>
          entra
        </T>
        <T x={430} y={42} size={14}>
          sale
        </T>
      </>
    ),
  },
  carga: {
    title: "El alternador genera alterna; el regulador la endereza para la batería y limita la de las luces",
    h: 200,
    art: (
      <>
        <Box x={12} y={64} w={110} h={62} label="Alternador" sub="genera" fill="#dcfce7" />
        <Box x={206} y={64} w={104} h={62} label="Regulador" sub="y rectificador" fill="#e0e7ff" />
        <Box x={376} y={24} w={92} h={46} label="Batería" fill="#e0f2fe" />
        <Box x={376} y={122} w={92} h={46} label="Luces" fill="#fef3c7" />
        <P d="M122 80H206" color="#cbd5e1" w={6} />
        <P d="M122 110H206" color="#facc15" w={6} />
        <T x={164} y={70} size={14} bold>
          25 V~
        </T>
        <T x={150} y={134} anchor="end" size={14} bold>
          amarillo
        </T>
        <P d="M310 80H344V47H376" color={RED} w={5} />
        <P d="M160 110V152H376" color="#facc15" w={5} />
        <T x={352} y={94} anchor="start" size={14} bold fill={RED}>
          13,7 V
        </T>
        <T x={320} y={144} size={14} bold>
          12 a 13 V~
        </T>
        <P d="M258 126V188" w={4} />
        <P d="M226 190H290" color="#475569" w={7} />
        <T x={300} y={194} anchor="start" size={13}>
          masa: imprescindible
        </T>
      </>
    ),
  },
  cdi: {
    title: "El captador avisa, el módulo descarga, la bobina multiplica y la bujía da la chispa",
    h: 170,
    art: (
      <>
        <Box x={8} y={40} w={92} h={56} label="Captador" sub="avisa" fill="#dcfce7" />
        <Box x={130} y={40} w={92} h={56} label="CDI" sub="descarga" fill="#e0e7ff" />
        <Box x={252} y={40} w={92} h={56} label="Bobina" sub="multiplica" fill="#fef3c7" />
        <Box x={374} y={40} w={92} h={56} label="Bujía" sub="chispa" fill="#fee2e2" />
        <Arrow x1={102} y1={68} x2={128} y2={68} />
        <Arrow x1={224} y1={68} x2={250} y2={68} />
        <Arrow x1={346} y1={68} x2={372} y2={68} color={RED} />
        <T x={115} y={122} size={14} bold>
          0,7 V
        </T>
        <T x={237} y={122} size={14} bold>
          100 V
        </T>
        <T x={359} y={122} size={14} bold fill={RED}>
          miles de voltios
        </T>
        <T x={176} y={148} size={14}>
          mínimos, medidos en pico
        </T>
        <T x={176} y={26} size={14}>
          batería y masa
        </T>
      </>
    ),
  },
  pico: {
    title: "Un pulso muy corto: el tester común muestra el promedio y la función de pico, el máximo",
    h: 190,
    art: (
      <>
        <P d="M40 150H440" color="#94a3b8" w={2} />
        <P d="M40 150H120C134 150 138 40 142 40C146 40 150 176 158 160C164 148 170 150 180 150H300C314 150 318 40 322 40C326 40 330 176 338 160C344 148 350 150 360 150H440" color={GREEN} />
        <P d="M40 40H440" color={RED} w={2} dash="7 6" />
        <T x={240} y={32} bold fill={RED}>
          pico: 150 V
        </T>
        <P d="M40 144H440" color={BLUE} w={2} dash="3 5" />
        <T x={240} y={134} bold fill={BLUE}>
          promedio: casi 0
        </T>
        <T x={240} y={182} size={14}>
          una vuelta del motor
        </T>
        <Arrow x1={200} y1={164} x2={150} y2={164} />
        <Arrow x1={280} y1={164} x2={330} y2={164} />
      </>
    ),
  },
  fugas: {
    title: "Con aire comprimido: por dónde sale dice qué pieza pierde",
    h: 230,
    art: (
      <>
        <P d="M180 60V200M300 60V200" w={7} />
        <P d="M150 60H330" w={7} />
        <rect x={184} y={110} width={112} height={38} rx={4} fill="#94a3b8" stroke={INK} strokeWidth={2.5} />
        <P d="M184 120H296M184 130H296" color={INK} w={2} />
        <P d="M212 40V74M198 74H226M268 40V74M254 74H282" color={INK} w={5} />
        <Arrow x1={240} y1={16} x2={240} y2={92} color={BLUE} />
        <T x={240} y={12} size={14} bold fill={BLUE}>
          aire
        </T>
        <Arrow x1={196} y1={48} x2={120} y2={36} color={RED} />
        <T x={112} y={30} anchor="end" size={14} bold>
          carburador:
        </T>
        <T x={112} y={48} anchor="end" size={14}>
          admisión
        </T>
        <Arrow x1={284} y1={48} x2={350} y2={36} color={RED} />
        <T x={356} y={26} anchor="start" size={14} bold>
          escape:
        </T>
        <T x={356} y={44} anchor="start" size={14}>
          válvula
        </T>
        <Arrow x1={304} y1={66} x2={350} y2={86} color={RED} />
        <T x={356} y={92} anchor="start" size={14} bold>
          costado: junta
        </T>
        <Arrow x1={190} y1={154} x2={150} y2={196} color={RED} />
        <T x={142} y={206} anchor="end" size={14} bold>
          cárter: segmentos
        </T>
      </>
    ),
  },
  holgura: {
    title: "Holgura correcta, apretada y floja: solo la apretada no hace ruido, y es la que quema la válvula",
    h: 210,
    art: (
      <>
        {[
          ["Justa", 14, GREEN, "la lámina roza"],
          ["Apretada", 3, RED, "no entra: no cierra"],
          ["Floja", 26, AMBER, "sobra: hace tic-tic"],
        ].map(([name, gap, color, text], i) => {
          const x = 24 + i * 152;
          return (
            <g key={String(name)}>
              <T x={x + 64} y={22} bold>
                {String(name)}
              </T>
              <P d={`M${x + 20} 52H${x + 108}`} w={14} color="#94a3b8" />
              <rect x={x + 56} y={59} width={16} height={12} fill="#64748b" />
              <rect x={x + 58} y={71} width={12} height={Number(gap)} fill={String(color)} opacity={0.55} />
              <P d={`M${x + 64} ${71 + Number(gap)}V150M${x + 40} ${i === 1 ? 158 : 150}H${x + 88}`} w={7} color={INK} />
              <P d={`M${x + 16} 154H${x + 38}M${x + 90} 154H${x + 112}`} w={6} />
              <T x={x + 64} y={186} size={13} bold fill={i === 2 ? "#b45309" : String(color)}>
                {String(text)}
              </T>
            </g>
          );
        })}
      </>
    ),
  },
  desgaste: {
    title: "El cilindro se gasta arriba, donde trabajan los segmentos: medido solo abajo parece nuevo",
    h: 220,
    art: (
      <>
        <path d="M150 30H176V50Q164 76 176 120V200H150Z" fill="#94a3b8" stroke={INK} strokeWidth={2.5} />
        <path d="M330 30H304V50Q316 76 304 120V200H330Z" fill="#94a3b8" stroke={INK} strokeWidth={2.5} />
        <Arrow x1={240} y1={72} x2={174} y2={72} color={RED} />
        <Arrow x1={240} y1={72} x2={306} y2={72} color={RED} />
        <Arrow x1={240} y1={172} x2={180} y2={172} color={GREEN} />
        <Arrow x1={240} y1={172} x2={300} y2={172} color={GREEN} />
        <T x={344} y={70} anchor="start" bold fill={RED}>
          57,46 mm
        </T>
        <T x={344} y={88} anchor="start" size={14}>
          límite: 57,40
        </T>
        <T x={344} y={177} anchor="start" bold fill={GREEN}>
          57,31 mm
        </T>
        <T x={138} y={77} anchor="end" size={14} bold>
          arriba
        </T>
        <T x={138} y={177} anchor="end" size={14} bold>
          abajo
        </T>
      </>
    ),
  },
  parpadeo: {
    title: "Dos largos y un corto: 10 + 10 + 1, código 21",
    h: 160,
    art: (
      <>
        <P d="M20 110H40V50H150V110H190V50H300V110H340V50H376V110H460" color={AMBER} w={5} />
        <T x={95} y={86} bold>
          largo
        </T>
        <T x={245} y={86} bold>
          largo
        </T>
        <T x={358} y={40} bold>
          corto
        </T>
        <T x={95} y={140} bold>
          10
        </T>
        <T x={168} y={140}>
          +
        </T>
        <T x={245} y={140} bold>
          10
        </T>
        <T x={316} y={140}>
          +
        </T>
        <T x={358} y={140} bold>
          1
        </T>
        <T x={426} y={140} bold>
          = 21
        </T>
      </>
    ),
  },
  comparten: {
    title: "Tres sensores usan los mismos 5 voltios y la misma masa: un solo cable los apaga a todos",
    h: 200,
    art: (
      <>
        <Box x={12} y={40} w={104} h={110} label="Central" fill="#e0e7ff" />
        <P d="M116 60H440M116 134H440" color={RED} w={5} />
        <P d="M116 134H440" color={GREEN} w={5} />
        {["Presión", "Acelerador", "Aire"].map((n, i) => {
          const x = 158 + i * 104;
          return (
            <g key={n}>
              <P d={`M${x + 44} 60V80M${x + 44} 114V134`} />
              <Box x={x} y={78} w={90} h={38} label={n} />
            </g>
          );
        })}
        <T x={290} y={48} bold fill={RED}>
          5 V para los tres
        </T>
        <T x={290} y={158} bold fill={GREEN}>
          masa de los tres
        </T>
        <T x={240} y={190} size={14}>
          códigos 1, 8 y 9 juntos: buscá lo que comparten
        </T>
      </>
    ),
  },
  ntc: {
    title: "En un sensor de temperatura, la resistencia y la señal bajan al calentarse",
    h: 210,
    art: (
      <>
        <P d="M70 20V166H430" w={3} />
        <P d="M80 32C130 100 190 134 420 154" color={RED} />
        <T x={62} y={40} anchor="end" size={14}>
          mucha
        </T>
        <T x={62} y={160} anchor="end" size={14}>
          poca
        </T>
        <T x={86} y={190} anchor="start" size={14}>
          frío
        </T>
        <T x={420} y={190} anchor="end" size={14}>
          caliente
        </T>
        <Dot x={110} y={70} fill={BLUE} r={7} />
        <T x={124} y={68} anchor="start" bold fill={BLUE}>
          20 °C: 2,65 kΩ
        </T>
        <Dot x={390} y={152} fill={RED} r={7} />
        <T x={396} y={136} anchor="end" bold fill={RED}>
          100 °C: 220 Ω
        </T>
      </>
    ),
  },
  miente: {
    title: "El motor está caliente y el sensor dice 35 grados: es posible, así que no hay código",
    h: 190,
    art: (
      <>
        <Box x={12} y={50} w={118} h={76} label="Motor" sub="80 °C de verdad" fill="#fee2e2" />
        <Box x={186} y={50} w={96} h={76} label="Sensor" sub="dice 35 °C" fill="#fef9c3" />
        <Box x={344} y={50} w={124} h={76} label="Central" sub="le cree" fill="#e0e7ff" />
        <Arrow x1={134} y1={88} x2={182} y2={88} />
        <Arrow x1={286} y1={88} x2={340} y2={88} color={RED} />
        <T x={406} y={150} size={14} bold fill={RED}>
          pone nafta de más
        </T>
        <T x={406} y={170} size={14}>
          sin luz ni código
        </T>
        <T x={130} y={30} bold>
          ¿Qué debería decir ahora?
        </T>
      </>
    ),
  },
  "linea-nafta": {
    title: "El caudal se mide a la salida de la bomba y la presión, después de la manguera",
    h: 190,
    art: (
      <>
        <rect x={12} y={50} width={110} height={90} rx={8} fill="#fde68a" stroke={LINE} strokeWidth={3} />
        <Box x={34} y={78} w={66} h={40} label="Bomba" />
        <P d="M122 96H350" color={AMBER} w={12} />
        <P d="M122 96H350" color={LINE} w={2} />
        <Box x={350} y={74} w={110} h={44} label="Inyector" fill="#fee2e2" />
        <P d="M160 96V136" w={4} />
        <P d="M144 136H176L170 172H150Z" />
        <T x={186} y={150} anchor="start" bold>
          caudal
        </T>
        <T x={186} y={168} anchor="start" size={14}>
          120 cm³ en 10 s
        </T>
        <P d="M314 96V52" w={4} />
        <circle cx={314} cy={34} r={19} fill="#ffffff" stroke={INK} strokeWidth={3} />
        <P d="M314 34L324 24" color={RED} w={3} />
        <T x={286} y={34} anchor="end" bold>
          presión
        </T>
        <T x={286} y={52} anchor="end" size={14}>
          294 kPa
        </T>
        <T x={240} y={84} size={14} bold>
          manguera
        </T>
        <T x={67} y={66} size={14}>
          tanque
        </T>
      </>
    ),
  },
  ralenti: {
    title: "Con el acelerador cerrado, el aire justo pasa por el costado, a través de la válvula",
    h: 180,
    art: (
      <>
        <P d="M12 90H110M170 90H300M360 90H468M12 146H468" w={5} />
        <P d="M110 90V34H196M264 34H360V90M170 90V62H196M264 62H300V90" w={5} />
        <Box x={196} y={22} w={68} h={52} label="Válvula" fill="#e0e7ff" />
        <P d="M235 94V142" w={7} color={INK} />
        <T x={248} y={124} anchor="start" size={14} bold>
          cerrada
        </T>
        <Arrow x1={24} y1={118} x2={96} y2={118} color={BLUE} />
        <P d="M140 112V48H192" color={BLUE} w={3} />
        <P d="M268 48H330V112" color={BLUE} w={3} />
        <Arrow x1={336} y1={118} x2={420} y2={118} color={BLUE} />
        <T x={230} y={170} size={14}>
          mariposa cerrada: el puño está suelto
        </T>
      </>
    ),
  },
  "escaner-no": {
    title: "Sin energía el escáner no prende; sin línea K, prende y no se comunica",
    h: 200,
    art: (
      <>
        <Box x={12} y={56} w={104} h={88} label="Central" fill="#e0e7ff" />
        <Box x={350} y={56} w={116} h={88} label="Escáner" fill="#f1f5f9" />
        <P d="M116 78H350" color={RED} w={5} />
        <P d="M116 100H350" color="#ca8a04" w={5} />
        <P d="M116 122H350" color={GREEN} w={5} />
        <T x={233} y={70} size={14} bold fill={RED}>
          energía
        </T>
        <T x={233} y={95} size={14} bold fill="#854d0e">
          línea K: datos
        </T>
        <T x={233} y={140} size={14} bold fill={GREEN}>
          masa
        </T>
        <T x={233} y={168} size={14}>
          ¿No prende? Rojo o verde.
        </T>
        <T x={233} y={188} size={14}>
          ¿Prende y no conecta? Amarillo.
        </T>
      </>
    ),
  },
  paralelo: {
    title: "En paralelo hay dos caminos: 100 y 300 ohmios juntos dan 75, menos que el más chico",
    h: 190,
    art: (
      <>
        <P d="M20 96H110M110 46V146M110 46H190M290 46H370M110 146H190M290 146H370M370 46V146M370 96H460" />
        <Box x={190} y={26} w={100} h={40} label="100 Ω" fill="#fde68a" />
        <Box x={190} y={126} w={100} h={40} label="300 Ω" fill="#fde68a" />
        <Dot x={20} y={96} fill={RED} r={8} />
        <Dot x={460} y={96} r={8} />
        <Meter x={240} y={96} value="75 Ω" />
      </>
    ),
  },
  "divisor-v": {
    title: "La central manda 5 voltios por una resistencia fija y mira cuánto queda en el cable",
    h: 210,
    art: (
      <>
        <rect x={12} y={20} width={210} height={170} rx={10} fill="#eef2ff" stroke={LINE} strokeWidth={2.5} strokeDasharray="8 5" />
        <T x={52} y={184} size={14}>
          central
        </T>
        <P d="M110 44V60M110 104V126H340V140M340 184V200" />
        <T x={110} y={38} bold>
          5 V
        </T>
        <Box x={74} y={60} w={72} h={44} label="2 kΩ" fill="#fde68a" />
        <Box x={302} y={140} w={76} h={44} label="3 kΩ" fill="#bbf7d0" />
        <P d="M300 202H380" color="#475569" w={7} />
        <T x={388} y={166} anchor="start" size={14} bold>
          sensor
        </T>
        <Meter x={278} y={74} value="3 V" />
        <P d="M278 100V118" color={RED} w={3} />
        <Dot x={278} y={126} fill={RED} />
        <T x={398} y={80} size={14}>
          abierto: 5 V
        </T>
        <T x={398} y={100} size={14}>
          a masa: 0 V
        </T>
      </>
    ),
  },
  ciclo: {
    title: "Admisión, compresión, combustión y escape: solo el tercero produce trabajo",
    h: 210,
    art: (
      <>
        <Cylinder x={24} y={106} intake />
        <Cylinder x={142} y={62} fill="#c7d2fe" />
        <Cylinder x={260} y={86} fill="#fdba74" />
        <Cylinder x={378} y={82} exhaust fill="#e2e8f0" />
        {["Admisión", "Compresión", "Combustión", "Escape"].map((n, i) => (
          <T key={n} x={59 + i * 118} y={196} size={14} bold fill={i === 2 ? "#c2410c" : INK}>
            {n}
          </T>
        ))}
        {[
          [104, 60, 100],
          [222, 100, 60],
          [340, 60, 100],
          [458, 100, 60],
        ].map(([x, a, b]) => (
          <Arrow key={x} x1={x} y1={a} x2={x} y2={b} />
        ))}
      </>
    ),
  },
  rectificador: {
    title: "La alterna va y viene; el puente de diodos la pone toda en el mismo sentido",
    h: 180,
    art: (
      <>
        <P d="M16 90H156M300 90H464" color="#94a3b8" w={2} />
        <P d={wave(20, 152, 90, 46, 2)} color={BLUE} />
        <rect x={184} y={56} width={92} height={68} rx={8} fill="#e0e7ff" stroke={LINE} strokeWidth={2.5} />
        <path d="M208 76V104L234 90Z" fill={INK} />
        <P d="M196 90H264M236 76V104" color={INK} w={3} />
        <P d={wave(304, 460, 90, 46, 2, Math.abs)} color={RED} />
        <T x={86} y={164} bold fill={BLUE}>
          alterna
        </T>
        <T x={230} y={148} size={14}>
          diodos
        </T>
        <T x={382} y={164} bold fill={RED}>
          un solo sentido
        </T>
      </>
    ),
  },
  transformador: {
    title: "Pocas vueltas gruesas de un lado, muchas finas del otro: la tensión se multiplica",
    h: 200,
    art: (
      <>
        <rect x={212} y={24} width={56} height={146} fill="#94a3b8" stroke={INK} strokeWidth={2.5} />
        {[0, 1, 2, 3].map((i) => (
          <P key={i} d={`M200 ${46 + i * 32}H280`} color="#b45309" w={9} />
        ))}
        {Array.from({ length: 13 }, (_, i) => (
          <P key={i} d={`M204 ${32 + i * 10.5}H276`} color={RED} w={2} />
        ))}
        <P d="M40 46H200M40 142H200" color="#b45309" w={6} />
        <P d="M276 32H430M276 158H430" color={RED} w={2.5} />
        <T x={112} y={90} bold>
          Primario
        </T>
        <T x={112} y={110} size={14}>
          pocas vueltas
        </T>
        <T x={360} y={90} bold fill={RED}>
          Secundario
        </T>
        <T x={360} y={110} size={14}>
          muchísimas
        </T>
        <T x={240} y={192} size={14}>
          solo funciona si la corriente cambia de golpe
        </T>
      </>
    ),
  },
  avance: {
    title: "La chispa salta antes de que el pistón llegue arriba, para que la presión máxima lo encuentre bajando",
    h: 210,
    art: (
      <>
        <P d="M40 170H440" w={2} color="#94a3b8" />
        <P d="M240 24V176" color="#94a3b8" w={2} dash="5 5" />
        <P d="M40 160C130 156 190 140 220 116C250 84 264 36 280 36C300 36 330 110 440 150" color={RED} />
        <Dot x={186} y={142} fill={AMBER} r={9} />
        <T x={176} y={120} anchor="end" bold>
          chispa
        </T>
        <T x={296} y={34} anchor="start" bold fill={RED}>
          presión máxima
        </T>
        <T x={240} y={196} size={14} bold>
          pistón arriba
        </T>
        <T x={90} y={196} size={14}>
          sube
        </T>
        <T x={390} y={196} size={14}>
          baja
        </T>
        <Arrow x1={236} y1={64} x2={190} y2={64} />
        <T x={212} y={54} size={14} bold>
          avance
        </T>
      </>
    ),
  },
  "inyector-tiempo": {
    title: "El inyector abre o cierra: más nafta es más tiempo abierto",
    h: 200,
    art: (
      <>
        <T x={12} y={56} anchor="start" size={14} bold>
          Ralentí
        </T>
        <P d="M96 70H130V30H146V70H270V30H286V70H410V30H426V70H456" color={GREEN} />
        <T x={12} y={136} anchor="start" size={14} bold>
          A fondo
        </T>
        <P d="M96 150H130V110H214V150H270V110H354V150H410V110H456" color={RED} />
        <T x={138} y={20} size={14}>
          2 ms
        </T>
        <T x={172} y={102} size={14}>
          más de 10 ms
        </T>
        <T x={270} y={184} size={14}>
          arriba, abierto; abajo, cerrado (dibujo orientativo)
        </T>
      </>
    ),
  },
  umbral: {
    title: "La señal sale de la zona posible: después de un momento, la central guarda el código",
    h: 200,
    art: (
      <>
        <rect x={50} y={20} width={400} height={26} fill="#fee2e2" />
        <rect x={50} y={46} width={400} height={94} fill="#dcfce7" />
        <rect x={50} y={140} width={400} height={26} fill="#fee2e2" />
        <P d="M54 96C100 70 140 120 180 90C200 76 220 84 236 32H446" color={INK} />
        <P d="M250 20V166M340 20V166" color={RED} w={2} dash="5 5" />
        <T x={295} y={74} size={14} bold fill={RED}>
          espera
        </T>
        <T x={392} y={74} size={14} bold fill={RED}>
          código
        </T>
        <T x={110} y={132} size={14} fill={GREEN} bold>
          zona posible
        </T>
        <T x={44} y={38} anchor="end" size={13}>
          5 V
        </T>
        <T x={44} y={160} anchor="end" size={13}>
          0 V
        </T>
        <T x={250} y={188} size={14}>
          un tropiezo más corto que la espera no deja código
        </T>
      </>
    ),
  },
  "abs-ciclo": {
    title: "El ABS afloja la presión cuando la rueda se frena demasiado y la repone cuando recupera",
    h: 220,
    art: (
      <>
        <P d="M50 20V196H450" w={2.5} />
        <P d="M56 36L440 150" color={LINE} w={3} dash="8 6" />
        <P d="M56 40L110 66C130 84 140 120 154 112C170 100 176 84 196 84C216 88 226 136 240 128C256 118 262 104 282 110C300 118 310 158 326 150C342 142 350 134 440 156" color={BLUE} />
        <P d="M56 190L128 158L150 184L190 160L226 154L246 186L284 164L312 160L334 188L372 170L440 166" color={RED} w={3} />
        <T x={330} y={92} anchor="start" size={14} bold>
          velocidad del auto
        </T>
        <T x={74} y={112} anchor="start" size={14} bold fill={BLUE}>
          rueda
        </T>
        <T x={66} y={152} anchor="start" size={14} bold fill={RED}>
          presión
        </T>
        <T x={250} y={214} size={14}>
          tiempo
        </T>
      </>
    ),
  },
  bateria: {
    title: "Dos baterías que en reposo marcan lo mismo: al arrancar se ve cuál tiene fuerza",
    h: 200,
    art: (
      <>
        <T x={120} y={24} bold>
          En reposo
        </T>
        <T x={350} y={24} bold>
          Dando arranque
        </T>
        <Meter x={120} y={66} value="12,6 V" />
        <Meter x={120} y={142} value="12,6 V" />
        <Meter x={350} y={66} value="10,8 V" />
        <Meter x={350} y={142} value="6,3 V" />
        <Arrow x1={176} y1={66} x2={294} y2={66} color={GREEN} />
        <Arrow x1={176} y1={142} x2={294} y2={142} color={RED} />
        <T x={236} y={56} size={14} bold fill={GREEN}>
          sana
        </T>
        <T x={236} y={132} size={14} bold fill={RED}>
          sin fuerza
        </T>
        <T x={240} y={190} size={14}>
          el reposo dice cuánta carga queda, no cuánta fuerza
        </T>
      </>
    ),
  },
};
