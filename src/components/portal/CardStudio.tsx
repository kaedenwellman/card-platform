"use client";

import { useState, useTransition } from "react";
import { Card3D } from "@/components/landing/Card3D";
import "@/components/landing/looks.css";
import { CARD_CONCEPTS, CORNERS, type Corners } from "@/lib/card-concepts";
import { MATERIALS, QUANTITIES, getMaterial, money, type Quantity } from "@/lib/card-materials";
import { saveCardDesign } from "@/lib/portal-actions";
import { CardConcept, type CardFace } from "./CardConcept";
import { btn, field } from "./forms";

export type CardChoice = { design: string; name: string; line: string; phone: string; email: string; material: string; quantity: Quantity; corners: Corners };

// Right-hand column of the portal: the client's card in 3D, a cycler through every concept, the
// wording, and (below) materials and quantities with example prices. One save keeps it all.
export function CardStudio({ projectId, initial, qrSvg, domain }: { projectId: string; initial: CardChoice; qrSvg: string; domain: string }) {
  const [c, setC] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [saving, start] = useTransition();
  const [note, setNote] = useState<string | null>(null);
  const set = (patch: Partial<CardChoice>) => {
    setC((x) => ({ ...x, ...patch }));
    setNote(null);
  };
  const idx = Math.max(0, CARD_CONCEPTS.findIndex((x) => x.id === c.design));
  const concept = CARD_CONCEPTS[idx];
  const go = (d: number) => set({ design: CARD_CONCEPTS[(idx + d + CARD_CONCEPTS.length) % CARD_CONCEPTS.length].id });
  const face: CardFace = { name: c.name, line: c.line, phone: c.phone, email: c.email, qrSvg, domain };
  const material = getMaterial(c.material);
  const price = material.prices[c.quantity];
  const wrap = (side: "front" | "back") => (
    <div>
      <CardConcept concept={concept} face={face} side={side} finish={material.finish} corners={c.corners} />
    </div>
  );

  const save = () =>
    start(async () => {
      const r = await saveCardDesign(projectId, c);
      setNote(r?.ok ? "Saved. Kaeden can see your card." : (r?.error ?? "Couldn't save."));
    });

  return (
    <div className="flex min-w-0 flex-col gap-8">
      {/* 3D card + design cycler */}
      <section data-tour="card" className="min-w-0 rounded-[24px] bg-paper p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-serif text-2xl">Your business card</h2>
          <span className="text-sm text-muted">
            {idx + 1} / {CARD_CONCEPTS.length}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted">Drag the card to spin it. Tap the arrows to try other designs.</p>
        <div className="mt-2">
          <Card3D front={wrap("front")} back={wrap("back")} label={`${concept.name} card for ${c.name || "you"}, front and back`} />
        </div>
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => go(-1)} aria-label="Previous design" className="size-11 shrink-0 rounded-full border border-line bg-white text-xl hover:border-gold">
            ‹
          </button>
          <div className="min-w-0 text-center">
            <p className="font-serif text-lg leading-tight">{concept.name}</p>
            <p className="text-sm text-muted">{concept.vibe}</p>
          </div>
          <button type="button" onClick={() => go(1)} aria-label="Next design" className="size-11 shrink-0 rounded-full border border-line bg-white text-xl hover:border-gold">
            ›
          </button>
        </div>
        <div className="mt-4 flex items-center justify-center gap-2" role="radiogroup" aria-label="Corners">
          <span className="text-sm text-muted">Corners</span>
          {CORNERS.map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={c.corners === k}
              onClick={() => set({ corners: k })}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm capitalize ${c.corners === k ? "border-ink bg-ink text-bg" : "border-[#c9b8a3] bg-white"}`}
            >
              <span aria-hidden="true" className={`inline-block h-3 w-5 border-2 border-current ${k === "rounded" ? "rounded-[5px]" : ""}`} />
              {k}
            </button>
          ))}
        </div>
        <div className="mt-4 flex snap-x gap-2 overflow-x-auto pb-2" role="listbox" aria-label="All card designs">
          {CARD_CONCEPTS.map((x) => (
            <button
              key={x.id}
              type="button"
              role="option"
              aria-selected={x.id === concept.id}
              aria-label={x.name}
              title={x.name}
              onClick={() => set({ design: x.id })}
              className={`flex w-[92px] shrink-0 snap-start items-center justify-center rounded-lg p-1 ${x.id === concept.id ? "bg-white ring-2 ring-gold" : "hover:bg-white"}`}
            >
              <div style={{ width: 84 }}>
                <CardConcept concept={x} face={face} side="front" corners={c.corners} />
              </div>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setEditing((e) => !e)} aria-expanded={editing} className="mt-3 text-sm text-gold underline underline-offset-4">
          {editing ? "Done editing wording" : "Edit the wording on the card"}
        </button>
        {editing && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {(
              [
                ["name", "Name", 60],
                ["line", "Title or one line", 80],
                ["phone", "Phone", 40],
                ["email", "Email", 120],
              ] as const
            ).map(([k, label, max]) => (
              <label key={k} className="flex flex-col gap-1 text-sm text-muted">
                {label}
                <input value={c[k]} maxLength={max} onChange={(e) => set({ [k]: e.target.value })} className={field} />
              </label>
            ))}
          </div>
        )}
      </section>

      {/* Materials + quantity */}
      <section data-tour="materials" className="rounded-[24px] border border-line bg-white p-5">
        <h2 className="font-serif text-2xl">Card material</h2>
        <p className="mt-1 text-sm text-muted">Example prices while we pick a print partner. Cards are printed and shipped to you.</p>
        <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="How many cards">
          {QUANTITIES.map((q) => (
            <button key={q} type="button" role="radio" aria-checked={c.quantity === q} onClick={() => set({ quantity: q })} className={`rounded-full border px-4 py-1.5 text-sm ${c.quantity === q ? "border-ink bg-ink text-bg" : "border-[#c9b8a3] bg-white"}`}>
              {q.toLocaleString()} cards
            </button>
          ))}
        </div>
        <ul className="mt-4 flex max-h-[420px] flex-col gap-2 overflow-y-auto pr-1" role="radiogroup" aria-label="Material">
          {MATERIALS.map((m) => {
            const p = m.prices[c.quantity];
            const on = m.id === c.material;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={p === null}
                  onClick={() => set({ material: m.id })}
                  className={`flex w-full items-start justify-between gap-3 rounded-xl border px-4 py-3 text-left disabled:opacity-45 ${on ? "border-gold bg-[#fbf1ea]" : "border-line hover:border-[#c9b8a3]"}`}
                >
                  <span>
                    <span className="block font-semibold">{m.name}</span>
                    <span className="block text-sm text-muted">{m.detail}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block font-semibold">{p === null ? "—" : money(p)}</span>
                    <span className="block text-xs text-muted">{p === null ? `not at ${c.quantity}` : `${money(Math.round((p / c.quantity) * 100) / 100)} each`}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 rounded-xl bg-paper p-4 text-sm">
          <p className="font-semibold">
            {material.name} · {c.quantity.toLocaleString()} cards · {price === null ? "not available at this quantity" : `${money(price)} (example)`}
          </p>
          <table className="mt-2 w-full text-muted">
            <tbody>
              {QUANTITIES.map((q) => (
                <tr key={q}>
                  <td>{q.toLocaleString()} cards</td>
                  <td className="text-right">{material.prices[q] === null ? "—" : money(material.prices[q]!)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button type="button" disabled={saving || price === null} onClick={save} className={btn}>
            {saving ? "Saving…" : "Save my card"}
          </button>
          {note && (
            <span className="text-sm text-muted" role="status">
              {note}
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
