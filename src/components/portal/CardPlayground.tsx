"use client";

import { useState, useTransition } from "react";
import { BusinessCard } from "@/components/card/BusinessCard";
import { CARD_TEMPLATES, PALETTES, getPalette, type CardTemplateId, type PaletteId } from "@/lib/design";
import { saveCardDesign } from "@/lib/portal-actions";
import { btn, field } from "./forms";

export type CardChoice = { design: CardTemplateId; palette: PaletteId; name: string; line: string; phone: string; email: string };

// Try business card designs, colors, and wording live, then save a favorite for Kaeden.
export function CardPlayground({ projectId, initial, qrSvg, domain }: { projectId: string; initial: CardChoice; qrSvg: string; domain: string }) {
  const [c, setC] = useState(initial);
  const [side, setSide] = useState<"front" | "back">("front");
  const [saving, start] = useTransition();
  const [saved, setSaved] = useState<string | null>(null);
  const set = (patch: Partial<CardChoice>) => {
    setC((x) => ({ ...x, ...patch }));
    setSaved(null);
  };
  const face = { name: c.name || "Your Name", line: c.line, phone: c.phone || null, email: c.email || null, photoUrl: null, qrSvg, domain };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <div className="mx-auto max-w-[460px]">
          <BusinessCard design={c.design} palette={getPalette(c.palette)} side={side} card={face} />
        </div>
        <div className="mt-4 flex justify-center gap-2">
          {(["front", "back"] as const).map((s) => (
            <button key={s} type="button" onClick={() => setSide(s)} className={`rounded-full border px-4 py-1.5 text-sm capitalize ${side === s ? "border-ink bg-ink text-bg" : "border-[#c9b8a3] bg-white"}`}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-5">
        <fieldset>
          <legend className="mb-2 text-sm text-muted">Design</legend>
          <div className="flex flex-wrap gap-2">
            {CARD_TEMPLATES.map((d) => (
              <button key={d.id} type="button" onClick={() => set({ design: d.id })} title={d.description} className={`rounded-full border px-4 py-1.5 text-sm ${c.design === d.id ? "border-gold bg-gold text-white" : "border-[#c9b8a3] bg-white"}`}>
                {d.name}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm text-muted">Colors</legend>
          <div className="flex flex-wrap gap-2">
            {PALETTES.map((p) => (
              <button key={p.id} type="button" onClick={() => set({ palette: p.id })} aria-label={p.name} title={p.name} className={`size-9 rounded-full border-2 ${c.palette === p.id ? "border-gold ring-2 ring-gold/30" : "border-white"}`} style={{ background: `linear-gradient(135deg, ${p.bg} 55%, ${p.accent} 55%)` }} />
            ))}
          </div>
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm text-muted">
            Name
            <input value={c.name} maxLength={60} onChange={(e) => set({ name: e.target.value })} className={field} />
          </label>
          <label className="flex flex-col gap-1 text-sm text-muted">
            Title or one line
            <input value={c.line} maxLength={80} onChange={(e) => set({ line: e.target.value })} className={field} />
          </label>
          <label className="flex flex-col gap-1 text-sm text-muted">
            Phone
            <input value={c.phone} maxLength={40} onChange={(e) => set({ phone: e.target.value })} className={field} />
          </label>
          <label className="flex flex-col gap-1 text-sm text-muted">
            Email
            <input value={c.email} maxLength={120} onChange={(e) => set({ email: e.target.value })} className={field} />
          </label>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            disabled={saving}
            className={btn}
            onClick={() =>
              start(async () => {
                const r = await saveCardDesign(projectId, c);
                setSaved(r?.ok ? "Saved. Kaeden can see your pick." : (r?.error ?? "Couldn't save."));
              })
            }
          >
            {saving ? "Saving…" : "Save this card"}
          </button>
          {saved && <span className="text-sm text-muted">{saved}</span>}
        </div>
        <p className="text-sm text-muted">This is a starting point. Kaeden will fine-tune the final card with you before anything is printed.</p>
      </div>
    </div>
  );
}
