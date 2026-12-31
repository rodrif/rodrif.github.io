import { carModules, carWires, type CarModule } from "../car-net.ts";
import type { CarState } from "../car.ts";
import type { Color } from "./board.tsx";
import { wrap } from "./geometry.ts";

export type NetSelection = { kind: "module"; id: CarModule } | { kind: "wire"; id: string } | null;
type Box = { x: number; y: number; w: number; h: number };
type Path = [number, number][];

const INK = "#0f172a";
const LINE = "#334155";
/* Auto visto desde arriba, con el frente a la izquierda. */
const BOXES: Record<CarModule, Box> = {
  abs: { x: 160, y: 96, w: 160, h: 58 },
  tablero: { x: 450, y: 96, w: 160, h: 58 },
  srs: { x: 645, y: 96, w: 150, h: 58 },
  central: { x: 52, y: 446, w: 125, h: 58 },
  eps: { x: 190, y: 446, w: 125, h: 58 },
  inmo: { x: 352, y: 446, w: 150, h: 58 },
  micu: { x: 514, y: 446, w: 125, h: 58 },
  dlc: { x: 652, y: 446, w: 130, h: 58 },
  fusibles: { x: 796, y: 446, w: 104, h: 58 },
  c201: { x: 352, y: 280, w: 62, h: 56 },
};
const H = 300;
const L = 316;
const PATHS: Record<string, Path> = {
  "abs-H": [[230, 154], [230, H]],
  "abs-L": [[246, 154], [246, L]],
  "eps-H": [[230, 446], [230, H]],
  "eps-L": [[246, 446], [246, L]],
  "rama-H": [[230, H], [352, H]],
  "rama-L": [[246, L], [352, L]],
  "paso-H": [[414, H], [500, H]],
  "paso-L": [[414, L], [516, L]],
  "tablero-H": [[500, 154], [500, H]],
  "tablero-L": [[516, 154], [516, L]],
  "tronco-H": [[500, H], [700, H]],
  "tronco-L": [[516, L], [716, L]],
  "srs-H": [[700, 154], [700, H]],
  "srs-L": [[716, 154], [716, L]],
  "dlc-H": [[700, 446], [700, H]],
  "dlc-L": [[716, 446], [716, L]],
  "central-H": [[126, 446], [126, 384], [776, 384], [776, H], [700, H]],
  "central-L": [[110, 446], [110, 368], [760, 368], [760, L], [716, L]],
  "tablero-B": [[577, 154], [577, 416]],
  "micu-B": [[577, 446], [577, 416]],
  "inmo-B": [[427, 446], [427, 416], [577, 416]],
};
const COLORS = { H: "#f8fafc", L: "#dc2626", B: "#84cc16" } as const;
const JOINTS: [number, number][] = [[230, H], [246, L], [500, H], [516, L], [700, H], [716, L], [577, 416]];
/* Lugar de cada pin de red, para mostrar las puntas del tester. */
const PINS: Record<string, [number, number]> = {
  "abs.1": [230, 160], "abs.17": [246, 160], "eps.5": [230, 440], "eps.3": [246, 440], "tablero.30": [500, 160], "tablero.29": [516, 160], "tablero.18": [577, 160], "srs.A17": [700, 160], "srs.A16": [716, 160],
  "dlc.6": [700, 440], "dlc.14": [716, 440], "central.A3": [126, 440], "central.A4": [110, 440], "micu.Q3": [577, 440], "inmo.4": [427, 440], "c201.4": [352, H], "c201.3": [352, L], "c201.4~": [414, H], "c201.3~": [414, L],
};
const spot = (point: string): [number, number] => {
  if (point === "masa") return [905, 300];
  const exact = PINS[point] ?? PINS[point.replace("~", "")];
  if (exact) return exact;
  const b = BOXES[point.split(".")[0] as CarModule];
  return [b.x + b.w - 14, b.y + 12];
};

const press = (act: () => void) => (e: React.KeyboardEvent) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  act();
};

export function NetView({ car, selection, probes, onSelect, onPin }: { car: CarState; selection: NetSelection; probes: Record<Color, string | null>; onSelect: (next: NetSelection) => void; onPin: (point: string) => void }) {
  return (
    <svg viewBox="0 0 960 600" role="group" aria-label="Auto visto desde arriba, con sus redes" className="block h-auto w-full min-w-[860px] select-none lg:min-w-0">
      <rect width={960} height={600} rx={18} fill="#f8fafc" />
      {/* Ruedas y carrocería. */}
      {[[130, 24], [690, 24], [130, 552], [690, 552]].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x} y={y} width={120} height={24} rx={10} fill="#334155" />
      ))}
      <path d="M90 44H820Q930 60 938 190V410Q930 540 820 556H90Q34 540 24 410V190Q34 60 90 44Z" fill="#e8eef5" stroke="#94a3b8" strokeWidth={3} />
      <path d="M24 214Q14 214 14 236V364Q14 386 24 386Z" fill="#fde68a" stroke="#94a3b8" strokeWidth={2} />
      {/* Parabrisas y luneta. */}
      <path d="M352 66Q318 300 352 534L424 512Q398 300 424 88Z" fill="#bfdbfe" opacity={0.6} />
      <path d="M868 88Q892 300 868 512L826 494Q844 300 826 106Z" fill="#bfdbfe" opacity={0.6} />
      <circle cx={450} cy={412} r={26} fill="none" stroke="#cbd5e1" strokeWidth={7} />
      <text x={196} y={82} fontSize={15} fontWeight={600} fill={LINE}>
        Vano motor
      </text>
      <text x={820} y={250} textAnchor="middle" fontSize={15} fontWeight={600} fill={LINE}>
        Habitáculo
      </text>

      {(["B", "L", "H"] as const).flatMap((bus) =>
        carWires
          .filter((w) => w.bus === bus)
          .map((w) => {
            const d = PATHS[w.id].map(([x, y]) => `${x},${y}`).join(" ");
            const select = () => onSelect({ kind: "wire", id: w.id });
            const selected = selection?.kind === "wire" && selection.id === w.id;
            return (
              <g key={w.id} role="button" tabIndex={0} aria-label={w.name} aria-pressed={selected} onClick={select} onKeyDown={press(select)} className="cursor-pointer outline-none [&:focus-visible>polyline:first-child]:opacity-80">
                <polyline points={d} fill="none" stroke={selected ? "#facc15" : "#2563eb"} strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" opacity={selected ? 0.9 : 0} />
                <polyline points={d} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
                <polyline points={d} fill="none" stroke={COLORS[bus]} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
                <polyline points={d} fill="none" stroke="transparent" strokeWidth={15} pointerEvents="stroke" />
              </g>
            );
          }),
      )}
      {JOINTS.map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={6} fill={INK} pointerEvents="none" />
      ))}

      {(Object.keys(BOXES) as CarModule[]).map((id) => {
        const b = BOXES[id];
        const off = car.unplugged.includes(id);
        const selected = selection?.kind === "module" && selection.id === id;
        const select = () => onSelect({ kind: "module", id });
        const lines = id === "c201" ? ["C201"] : wrap(carModules[id].name, 16);
        return (
          <g key={id} role="button" tabIndex={0} aria-label={carModules[id].name} aria-pressed={selected} onClick={select} onKeyDown={press(select)} className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-blue-700">
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={9} fill={off ? "#fff7ed" : "#ffffff"} stroke={selected ? "#2563eb" : off ? "#b45309" : LINE} strokeWidth={selected ? 4 : 2.5} strokeDasharray={off ? "8 5" : undefined} />
            {lines.map((text, i) => (
              <text key={text} x={b.x + b.w / 2} y={b.y + b.h / 2 + 5 + (i - (lines.length - 1) / 2) * 17 - (off && id !== "c201" ? 7 : 0)} textAnchor="middle" fontSize={15} fontWeight={600} fill={INK}>
                {text}
              </text>
            ))}
            {off && (
              <text x={b.x + b.w / 2} y={b.y + b.h - (id === "c201" ? -18 : 7)} textAnchor="middle" fontSize={12.5} fontWeight={600} fill="#9a3412">
                Desconectado
              </text>
            )}
          </g>
        );
      })}

      {/* Atajo para el mouse: los mismos pines están como botones arriba del dibujo. En el airbag no se mide. */}
      {Object.entries(PINS)
        .filter(([pin]) => !pin.startsWith("srs"))
        .map(([pin, [x, y]]) => {
          const [module] = pin.split(".");
          return (
            <g
              key={pin}
              aria-hidden
              className="cursor-crosshair [&:hover>circle:last-of-type]:fill-amber-300"
              onClick={() => {
                onSelect({ kind: "module", id: module as CarModule });
                onPin(module === "c201" ? pin : `${pin}~`);
              }}
            >
              <circle cx={x} cy={y} r={8.5} fill="transparent" />
              <circle cx={x} cy={y} r={6.5} fill="#ffffff" stroke={INK} strokeWidth={2.5} />
              <title>{`${carModules[module as CarModule].name}, pin ${pin.split(".")[1].replace("~", "")}`}</title>
            </g>
          );
        })}

      {(["red", "black"] as Color[]).map((color) => {
        const point = probes[color];
        if (!point) return null;
        const [x, y] = spot(point);
        return (
          <g key={color} pointerEvents="none">
            <circle cx={x} cy={y} r={9} fill={color === "red" ? "#dc2626" : "#111827"} stroke="#ffffff" strokeWidth={2.5} />
            <text x={x} y={y + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill="#ffffff">
              {color === "red" ? "+" : "−"}
            </text>
          </g>
        );
      })}

      {[["CAN-H", COLORS.H], ["CAN-L", COLORS.L], ["Red de carrocería", COLORS.B]].map(([name, color], i) => (
        <g key={name} transform={`translate(${300 + i * 105}, 580)`}>
          <line x1={0} y1={0} x2={26} y2={0} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <line x1={0} y1={0} x2={26} y2={0} stroke={color} strokeWidth={5} strokeLinecap="round" />
          <text x={36} y={5} fontSize={14} fill={INK}>
            {name}
          </text>
        </g>
      ))}
    </svg>
  );
}
