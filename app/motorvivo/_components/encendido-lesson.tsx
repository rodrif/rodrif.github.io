"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { advance, challenges, faults, hasSpark, IgnitionFault, plugs, quiz, rpmRange, theory, workshopCase } from "../content-encendido";
import { Challenges } from "./challenges";
import { LessonShell } from "./lesson-shell";
import { useReducedMotion } from "./use-reduced-motion";

type Lab = { rpm: number; fault: IgnitionFault };

const STAR = (cx: number, cy: number, outer: number, inner: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

function IgnitionDrawing({ fault, animate }: { fault: IgnitionFault; animate: boolean }) {
  const spark = hasSpark(fault);
  const captorOff = fault === "captador";
  const coilOff = fault === "bobina";
  const plugFouled = fault === "bujia";
  const cutOff = fault === "corte";
  const box = (off: boolean) => ({ fill: off ? "#fecaca" : "#e0f2fe", stroke: off ? "#b91c1c" : "#0369a1", sw: off ? 3 : 2 });
  const cap = box(captorOff);
  const coil = box(coilOff);
  const plug = box(plugFouled);
  const supplyStroke = cutOff ? "#b91c1c" : "#334155";
  return (
    <svg viewBox="0 0 360 262" role="img" aria-label={`Sistema de encendido: ${spark ? "hay chispa en la bujía" : "sin chispa"}. ${fault === "ninguna" ? "Sin fallas." : `Falla: ${faults.find((f) => f.id === fault)?.name}.`}`} className="mx-auto block h-auto w-full max-w-[400px]">
      <style>{`@keyframes mvSpark { 0%, 100% { opacity: 1; } 50% { opacity: 0.2; } }`}</style>
      <text x={8} y={16} fontSize={13} fill="#0f172a" fontWeight={700}>
        +12 V
      </text>
      <line x1={56} y1={12} x2={252} y2={12} stroke={supplyStroke} strokeWidth={3} strokeDasharray={cutOff ? "6 4" : undefined} />
      <rect x={252} y={0} width={70} height={24} rx={4} fill={cutOff ? "#fecaca" : "#f8fafc"} stroke={cutOff ? "#b91c1c" : "#334155"} strokeWidth={2} />
      <text x={287} y={17} textAnchor="middle" fontSize={12} fill="#0f172a" fontWeight={700}>
        Corte
      </text>
      <line x1={287} y1={24} x2={287} y2={40} stroke={supplyStroke} strokeWidth={3} />

      <rect x={8} y={40} width={130} height={52} rx={6} fill={cap.fill} stroke={cap.stroke} strokeWidth={cap.sw} />
      <text x={73} y={61} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        Captador
      </text>
      <text x={73} y={79} textAnchor="middle" fontSize={12} fill={captorOff ? "#b91c1c" : "#166534"} fontWeight={700}>
        {captorOff ? "Desconectado" : "Señal OK"}
      </text>

      <rect x={222} y={40} width={130} height={52} rx={6} fill="#e0f2fe" stroke="#0369a1" strokeWidth={2} />
      <text x={287} y={61} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        Central (CDI)
      </text>
      <text x={287} y={79} textAnchor="middle" fontSize={12} fill="#334155" fontWeight={700}>
        {cutOff ? "Sin alimentación" : "Decide el momento"}
      </text>

      <rect x={222} y={150} width={130} height={52} rx={6} fill={coil.fill} stroke={coil.stroke} strokeWidth={coil.sw} />
      <text x={287} y={171} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        Bobina
      </text>
      <text x={287} y={189} textAnchor="middle" fontSize={12} fill={coilOff ? "#b91c1c" : "#166534"} fontWeight={700}>
        {coilOff ? "Cortada" : "Eleva la tensión"}
      </text>

      <rect x={8} y={150} width={130} height={52} rx={6} fill={plug.fill} stroke={plug.stroke} strokeWidth={plug.sw} />
      <text x={73} y={171} textAnchor="middle" fontSize={14} fill="#0f172a" fontWeight={700}>
        Bujía
      </text>
      <text x={73} y={189} textAnchor="middle" fontSize={12} fill={plugFouled ? "#b91c1c" : "#166534"} fontWeight={700}>
        {plugFouled ? "Empastada" : "Salta la chispa"}
      </text>

      <line x1={138} y1={66} x2={222} y2={66} stroke={captorOff ? "#b91c1c" : "#334155"} strokeWidth={3} strokeDasharray={captorOff ? "6 4" : undefined} />
      <line x1={287} y1={92} x2={287} y2={150} stroke={coilOff || cutOff ? "#b91c1c" : "#334155"} strokeWidth={3} strokeDasharray={coilOff ? "6 4" : undefined} />
      <line x1={222} y1={176} x2={138} y2={176} stroke={coilOff ? "#b91c1c" : "#334155"} strokeWidth={3} strokeDasharray={coilOff ? "6 4" : undefined} />
      <line x1={73} y1={202} x2={73} y2={224} stroke="#475569" strokeWidth={4} />

      {spark ? (
        <g style={animate ? { animation: "mvSpark 0.6s ease-in-out infinite" } : undefined}>
          <polygon points={STAR(73, 238, 12, 5)} fill="#facc15" stroke="#854d0e" strokeWidth={1.5} strokeLinejoin="round" />
          <text x={92} y={243} fontSize={13} fill="#0f172a" fontWeight={700}>
            Chispa
          </text>
        </g>
      ) : (
        <text x={92} y={243} fontSize={13} fill="#b91c1c" fontWeight={700}>
          Sin chispa
        </text>
      )}
    </svg>
  );
}

function AdvanceDial({ degrees }: { degrees: number }) {
  const theta = (degrees * Math.PI) / 180;
  const cx = 60;
  const cy = 64;
  const r = 40;
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={`Avance de ${degrees} grados antes del punto muerto superior.`} className="mx-auto block h-auto w-full max-w-[160px]">
      <circle cx={cx} cy={cy} r={r} fill="#f8fafc" stroke="#334155" strokeWidth={2} />
      <line x1={cx} y1={cy - r} x2={cx} y2={cy - r + 8} stroke="#0f172a" strokeWidth={3} />
      <text x={cx} y={12} textAnchor="middle" fontSize={12} fill="#0f172a" fontWeight={700}>
        PMS
      </text>
      <line x1={cx} y1={cy} x2={cx - (r - 6) * Math.sin(theta)} y2={cy - (r - 6) * Math.cos(theta)} stroke="#dc2626" strokeWidth={3} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={4} fill="#0f172a" />
      <text x={cx} y={cy + r + 14} textAnchor="middle" fontSize={13} fill="#0f172a" fontWeight={700}>
        {degrees}° antes
      </text>
    </svg>
  );
}

function PlugDrawing({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 250" role="img" aria-label="Bujía con la punta del color de la condición elegida." className="mx-auto block h-auto w-full max-w-[200px]">
      <rect x={90} y={4} width={20} height={18} rx={3} fill="#64748b" stroke="#334155" strokeWidth={2} />
      <path d="M 86 22 L 114 22 L 118 78 L 82 78 Z" fill="#f8fafc" stroke="#64748b" strokeWidth={2} />
      {[36, 48, 60].map((y) => (
        <line key={y} x1={84} y1={y} x2={116} y2={y} stroke="#94a3b8" strokeWidth={2} />
      ))}
      <rect x={64} y={78} width={72} height={26} rx={3} fill="#94a3b8" stroke="#334155" strokeWidth={2} />
      <line x1={88} y1={78} x2={88} y2={104} stroke="#334155" strokeWidth={1.5} />
      <line x1={112} y1={78} x2={112} y2={104} stroke="#334155" strokeWidth={1.5} />
      <rect x={72} y={104} width={56} height={8} fill="#b45309" stroke="#334155" strokeWidth={1.5} />
      <rect x={76} y={112} width={48} height={64} fill="#cbd5e1" stroke="#334155" strokeWidth={2} />
      {[122, 132, 142, 152, 162].map((y) => (
        <line key={y} x1={76} y1={y + 4} x2={124} y2={y - 2} stroke="#64748b" strokeWidth={2} />
      ))}
      <path d="M 86 176 L 114 176 L 105 212 L 95 212 Z" fill={color} stroke="#334155" strokeWidth={2} />
      <rect x={97} y={212} width={6} height={12} fill={color} stroke="#334155" strokeWidth={1.5} />
      <path d="M 124 176 L 124 238 L 94 238 L 94 230 L 114 230 L 114 176 Z" fill={color} stroke="#334155" strokeWidth={2} />
      <line x1={70} y1={196} x2={90} y2={196} stroke="#334155" strokeWidth={1} />
      <text x={66} y={200} textAnchor="end" fontSize={13} fontWeight={700} fill="#0f172a">Punta</text>
    </svg>
  );
}

function EncendidoLab({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [lab, setLab] = useState<Lab>({ rpm: 3000, fault: "ninguna" });
  const [plugId, setPlugId] = useState(plugs[0].id);
  const plug = plugs.find((p) => p.id === plugId) ?? plugs[0];
  const degrees = advance(lab.rpm);
  const animate = active && !reduced;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <IgnitionDrawing fault={lab.fault} animate={animate} />
          </div>
          <div className="space-y-2 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <p className="text-base font-semibold">{hasSpark(lab.fault) ? "Hay chispa en la bujía." : "No hay chispa en la bujía."}</p>
            <p className="text-sm text-slate-700">
              Avance: {degrees}° antes del PMS a {lab.rpm} rpm.
            </p>
            <AdvanceDial degrees={degrees} />
          </div>
        </div>

        <div className="min-w-0 space-y-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <label className="grid gap-2 text-sm">
            <span className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">Régimen del motor</span>
              <span className="tabular-nums">{lab.rpm} rpm</span>
            </span>
            <input type="range" min={rpmRange.min} max={rpmRange.max} step={rpmRange.step} value={lab.rpm} onChange={(e) => setLab({ ...lab, rpm: Number(e.target.value) })} className="w-full accent-slate-800" />
          </label>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Falla</legend>
            <div className="grid gap-2">
              {faults.map((f) => (
                <Button key={f.id} variant={lab.fault === f.id ? "default" : "outline"} aria-pressed={lab.fault === f.id} onClick={() => setLab({ ...lab, fault: f.id })} className="h-auto min-h-10 whitespace-normal py-2 text-left">
                  {f.name}
                </Button>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      <section aria-labelledby="bujia" className="space-y-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h3 id="bujia" className="text-lg font-semibold">
          Leer la bujía
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {plugs.map((p) => (
            <Button key={p.id} variant={plugId === p.id ? "default" : "outline"} aria-pressed={plugId === p.id} onClick={() => setPlugId(p.id)} className="h-auto min-h-10 whitespace-normal py-2">
              {p.name}
            </Button>
          ))}
        </div>
        <div className="grid items-center gap-4 sm:grid-cols-2">
          <PlugDrawing color={plug.color} />
          <div className="space-y-2">
            <p className="text-sm">
              <strong className="font-semibold">Aspecto:</strong> {plug.look}
            </p>
            <p className="text-sm leading-relaxed">
              <strong className="font-semibold">Qué significa:</strong> {plug.meaning}
            </p>
          </div>
        </div>
      </section>

      <Challenges challenges={challenges} state={lab} />
    </div>
  );
}

export function EncendidoLesson() {
  return (
    <LessonShell
      lessonSlug="encendido"
      theory={theory}
      quiz={quiz}
      workshop={workshopCase}
      visualLabel="Ver la chispa"
      visual={(active) => <EncendidoLab active={active} />}
    />
  );
}
