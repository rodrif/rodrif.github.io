"use client";

import { useId, useState } from "react";
import { glossary } from "../glossary";
import { TERM, type TheoryBlock } from "../theory";
import { Figure } from "./figures";

/* Palabra técnica: al tocarla muestra su definición ahí mismo. */
function Term({ term, children }: { term: string; children: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="cursor-help rounded-sm font-medium text-slate-900 underline decoration-sky-600 decoration-dotted decoration-2 underline-offset-4 hover:bg-sky-50 focus-visible:ring-3 focus-visible:ring-slate-400 focus-visible:outline-none">
        {children}
      </button>
      <span id={id} role="status" className={open ? "mx-1 rounded-md bg-sky-100 px-2 py-0.5 text-sm font-normal text-sky-950" : undefined}>
        {open && glossary[term]}
      </span>
    </>
  );
}

/* Negrita y palabras del glosario; la negrita puede tener una palabra adentro. */
export function RichText({ text }: { text: string }) {
  const terms = (piece: string) => {
    const out: React.ReactNode[] = [];
    let last = 0;
    for (const m of piece.matchAll(TERM)) {
      out.push(piece.slice(last, m.index), <Term key={m.index} term={m[1]}>{m[2] ?? m[1]}</Term>);
      last = m.index + m[0].length;
    }
    return [...out, piece.slice(last)];
  };
  return text.split("**").map((piece, i) =>
    i % 2 ? (
      <strong key={i} className="font-semibold text-slate-900">
        {terms(piece)}
      </strong>
    ) : (
      <span key={i}>{terms(piece)}</span>
    ),
  );
}

/* Cuerpo de un bloque de teoría o de un capítulo. */
export function BlockBody({ block }: { block: TheoryBlock }) {
  return (
    <>
      {block.paragraphs.map((p) => (
        <p key={p} className="text-base leading-relaxed text-slate-700">
          <RichText text={p} />
        </p>
      ))}
      {block.figure && <Figure id={block.figure} />}
      {block.steps && (
        <ol className="list-decimal space-y-1.5 pl-6 text-base leading-relaxed text-slate-700 marker:font-semibold marker:text-slate-900">
          {block.steps.map((s) => (
            <li key={s}>
              <RichText text={s} />
            </li>
          ))}
        </ol>
      )}
      {block.table && (
        <div className="overflow-x-auto rounded-lg ring-1 ring-slate-200">
          <table className="w-full min-w-80 border-collapse bg-white text-left text-sm">
            <thead className="bg-slate-100">
              <tr>
                {block.table.head.map((h) => (
                  <th key={h} scope="col" className="px-3 py-2 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.table.rows.map((row) => (
                <tr key={row.join()} className="border-t border-slate-200">
                  {row.map((cell, i) => (
                    <td key={i} className={`px-3 py-2 align-top leading-relaxed ${i ? "text-slate-700" : "font-medium text-slate-900"}`}>
                      <RichText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {block.note && (
        <p className="rounded-lg border-l-4 border-amber-400 bg-amber-50 p-3 text-sm leading-relaxed text-amber-950">
          <RichText text={block.note} />
        </p>
      )}
    </>
  );
}
