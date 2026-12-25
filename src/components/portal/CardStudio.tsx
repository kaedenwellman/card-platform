"use client";

import { useState, useTransition } from "react";
import { Card3D } from "@/components/landing/Card3D";
import "@/components/landing/looks.css";
import { CARD_CONCEPTS, CORNERS, type CardConcept as Concept, type Corners } from "@/lib/card-concepts";
import { MATERIALS, QUANTITIES, getMaterial, money, type Quantity } from "@/lib/card-materials";
import { saveCardDesign } from "@/lib/portal-actions";
import { CardConcept, type CardFace } from "./CardConcept";
import { AddCustomCardForm, CardIdeaForm, CustomCardFace, RemoveCustomCardButton, type CustomDesign } from "./CustomCard";
import { NotLiveBanner } from "./NotLiveBanner";
import { btn, field } from "./forms";

export type CardChoice = { design: string; name: string; line: string; phone: string; email: string; material: string; quantity: Quantity; corners: Corners };

// One entry in the design picker: a design Kaeden made for this client, or a built-in concept.
type Design = { id: string; name: string; vibe: string; custom?: CustomDesign; concept?: Concept };

// The business card box: one wide panel. Left: the card in 3D, the design cycler, corners and
// wording. Right: how many cards and what they're printed on, with example prices, and Save.
// When the box is wide enough the two halves sit side by side and line up (container query),
// otherwise they stack. Underneath: clients can ask for a custom card; Kaeden can upload one.
// Designs Kaeden made ("Made for you") come first in the picker. Until the project is Live (notLive)
// the whole box sits under a grey "Not yet live" cover.
export function CardStudio({
  projectId,
  initial,
  qrSvg,
  domain,
  custom,
  isAdmin,
  notLive,
}: {
  projectId: string;
  initial: CardChoice;
  qrSvg: string;
  domain: string;
  custom: CustomDesign[];
  isAdmin: boolean;
  notLive: boolean;
}) {
  const [c, setC] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [saving, start] = useTransition();
  const [note, setNote] = useState<string | null>(null);
  const set = (patch: Partial<CardChoice>) => {
    setC((x) => ({ ...x, ...patch }));
    setNote(null);
  };
  const designs: Design[] = [
    ...custom.map((x) => ({ id: `custom:${x.id}`, name: x.name, vibe: "Made for you by Kaeden", custom: x })),
    ...CARD_CONCEPTS.map((k) => ({ id: k.id, name: k.name, vibe: k.vibe, concept: k })),
  ];
  const idx = Math.max(0, designs.findIndex((x) => x.id === c.design));
  const current = designs[idx];
  const go = (d: number) => set({ design: designs[(idx + d + designs.length) % designs.length].id });
  const face: CardFace = { name: c.name, line: c.line, phone: c.phone, email: c.email, qrSvg, domain };
  const material = getMaterial(c.material);
  const price = material.prices[c.quantity];
  const render = (d: Design, side: "front" | "back", finish?: typeof material.finish) =>
    d.custom ? (
      <CustomCardFace src={side === "front" ? d.custom.front : d.custom.back} label={`${d.name} business card, ${side}`} corners={c.corners} finish={finish} qrSvg={qrSvg} domain={domain} />
    ) : (
      <CardConcept concept={d.concept!} face={face} side={side} finish={finish} corners={c.corners} />
    );
  const wrap = (side: "front" | "back") => <div>{render(current, side, material.finish)}</div>;

  const save = () =>
    start(async () => {
      const r = await saveCardDesign(projectId, c);
      setNote(r?.ok ? "Saved. Kaeden can see your card." : (r?.error ?? "Couldn't save."));
    });

  return (
    <section className="relative @container min-w-0 rounded-[24px] bg-paper p-5">
      {/* Until the project is Live the whole box is greyed out under a "Not yet live" cover.
          Clients can't use it then (inert); Kaeden still can. */}
      <div inert={notLive && !isAdmin} className={notLive ? "opacity-45 grayscale select-none" : undefined}>
      <div className="grid gap-6 @min-[580px]:grid-cols-2">
        {/* Left: 3D card + designs */}
        <div data-tour="card" className="min-w-0">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-serif text-2xl">Your business card</h2>
            <span className="text-sm text-muted">
              {idx + 1} / {designs.length}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">Drag the card to spin it. Tap the arrows to try other designs.</p>
          <div className="mt-2">
            <Card3D front={wrap("front")} back={wrap("back")} label={`${current.name} card for ${c.name || "you"}, front and back`} />
          </div>
          <div className="flex items-center justify-between gap-3">
            <button type="button" onClick={() => go(-1)} aria-label="Previous design" className="size-11 shrink-0 rounded-full border border-line bg-white text-xl hover:border-gold">
              ‹
            </button>
            <div className="min-w-0 text-center">
              <p className="font-serif text-lg leading-tight">{current.name}</p>
              <p className={`text-sm ${current.custom ? "font-semibold text-gold" : "text-muted"}`}>{current.vibe}</p>
              {isAdmin && current.custom && <RemoveCustomCardButton projectId={projectId} cardId={current.custom.id} onRemoved={() => set({ design: CARD_CONCEPTS[0].id })} />}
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
            {designs.map((x) => (
              <button
                key={x.id}
                type="button"
                role="option"
                aria-selected={x.id === current.id}
                aria-label={x.custom ? `${x.name} (made for you)` : x.name}
                title={x.name}
                onClick={() => set({ design: x.id })}
                className={`relative flex w-[92px] shrink-0 snap-start items-center justify-center rounded-lg p-1 ${x.id === current.id ? "bg-white ring-2 ring-gold" : "hover:bg-white"}`}
              >
                <div style={{ width: 84 }}>{render(x, "front")}</div>
                {x.custom && <span className="absolute left-2 top-2 rounded-full bg-gold px-1.5 text-[10px] font-semibold leading-4 text-white">For you</span>}
              </button>
            ))}
          </div>
          {current.custom ? (
            <p className="mt-3 text-sm text-muted">The wording on this design is part of the artwork. Tell me in the comments if anything should change.</p>
          ) : (
            <button type="button" onClick={() => setEditing((e) => !e)} aria-expanded={editing} className="mt-3 text-sm text-gold underline underline-offset-4">
              {editing ? "Done editing wording" : "Edit the wording on the card"}
            </button>
          )}
          {editing && !current.custom && (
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
        </div>

        {/* Right: amount + material + save. Fills the same height as the left side. */}
        <div data-tour="materials" className="flex min-w-0 flex-col rounded-2xl bg-white p-4">
          <h3 className="font-serif text-xl">How many, and on what</h3>
          <p className="mt-1 text-sm text-muted">Example prices while we pick a print partner. Cards are printed and shipped to you.</p>
          <div className="mt-4 grid grid-cols-4 gap-2" role="radiogroup" aria-label="How many cards">
            {QUANTITIES.map((q) => {
              const qp = material.prices[q];
              return (
                <button
                  key={q}
                  type="button"
                  role="radio"
                  aria-checked={c.quantity === q}
                  aria-label={`${q.toLocaleString()} cards${qp === null ? ", not available in this material" : `, ${money(qp)}`}`}
                  onClick={() => set({ quantity: q })}
                  className={`rounded-xl border px-2 py-2 text-center ${c.quantity === q ? "border-ink bg-ink text-bg" : "border-[#c9b8a3] bg-white hover:border-ink"}`}
                >
                  <span className="block font-semibold">{q.toLocaleString()}</span>
                  <span className={`block text-xs ${c.quantity === q ? "text-bg/80" : "text-muted"}`}>{qp === null ? "—" : money(qp)}</span>
                </button>
              );
            })}
          </div>
          <div className="relative mt-4 min-h-[220px] @min-[580px]:flex-1">
            <ul className="flex max-h-[420px] flex-col gap-2 overflow-y-auto pr-1 @min-[580px]:absolute @min-[580px]:inset-0 @min-[580px]:max-h-none" role="radiogroup" aria-label="Material">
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
          </div>
          <p className="mt-4 text-sm font-semibold">
            {material.name} · {c.quantity.toLocaleString()} cards · {price === null ? "not available at this amount" : `${money(price)} (example)`}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <button type="button" disabled={saving || price === null} onClick={save} className={btn}>
              {saving ? "Saving…" : "Save my card"}
            </button>
            {note && (
              <span className="text-sm text-muted" role="status">
                {note}
              </span>
            )}
          </div>
        </div>
      </div>
      <div data-tour="card-idea" className="mt-5 border-t border-line pt-4">
        {isAdmin ? <AddCustomCardForm projectId={projectId} onAdded={(id) => set({ design: `custom:${id}` })} /> : <CardIdeaForm projectId={projectId} />}
      </div>
      </div>
      {notLive && <NotLiveBanner admin={isAdmin} />}
    </section>
  );
}
