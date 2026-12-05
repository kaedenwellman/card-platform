"use client";

import { useMemo, useState, useTransition } from "react";
import { ScaledFrame } from "@/components/design/ScaledFrame";
import { saveTemplatePicks } from "@/lib/portal-actions";
import { FAMILIES, SITE_TEMPLATES, type Family } from "@/lib/site-templates";

// Every website starting point, filterable by style. Clients heart the ones they like (saved to
// their project so Kaeden sees them).
type Filter = Family | "All" | "Animated only" | "My picks";

export function TemplateGallery({ projectId, initialPicks }: { projectId: string | null; initialPicks: string[] }) {
  const [family, setFamily] = useState<Filter>("All");
  const [picks, setPicks] = useState(initialPicks);
  const [saving, start] = useTransition();
  const [note, setNote] = useState<string | null>(null);

  const shown = useMemo(
    () =>
      SITE_TEMPLATES.filter((t) =>
        family === "All" ? true : family === "Animated only" ? t.animated : family === "My picks" ? picks.includes(t.id) : t.family === family,
      ),
    [family, picks],
  );

  function toggle(id: string) {
    if (!projectId) return;
    const next = picks.includes(id) ? picks.filter((p) => p !== id) : [...picks, id].slice(-12);
    setPicks(next);
    start(async () => {
      const r = await saveTemplatePicks(projectId, next);
      setNote(r?.ok ? "Saved to your project." : (r?.error ?? "Couldn't save."));
    });
  }

  const chips: Filter[] = ["All", ...FAMILIES, "Animated only", ...(projectId ? (["My picks"] as const) : [])];
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {chips.map((f) => (
          <button key={f} type="button" onClick={() => setFamily(f)} className={`rounded-full border px-4 py-1.5 text-sm ${family === f ? "border-ink bg-ink text-bg" : "border-[#c9b8a3] bg-white hover:border-ink"}`}>
            {f}
            {f === "My picks" ? ` (${picks.length})` : ""}
          </button>
        ))}
      </div>
      <p className="mt-3 h-5 text-sm text-muted" aria-live="polite">
        {saving ? "Saving…" : note ?? `${shown.length} styles`}
      </p>
      <div className="mt-4 grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((t) => {
          const picked = picks.includes(t.id);
          return (
            <article key={t.id}>
              <a href={`/templates/${t.id}`} target="_blank" rel="noopener" className="group block overflow-hidden rounded-2xl shadow-[0_18px_40px_-26px_rgba(43,36,32,.55)]">
                <ScaledFrame src={`/templates/${t.id}`} width={1280} height={800} title={`${t.name} preview`} className="transition-transform duration-500 group-hover:scale-[1.02]" />
              </a>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-serif text-xl">
                    {t.name}
                    {t.animated && <span className="ml-2 rounded-full bg-paper px-2 py-0.5 align-middle font-sans text-xs text-muted">animated</span>}
                  </h3>
                  <p className="text-sm text-muted">{t.description}</p>
                </div>
                {projectId && (
                  <button type="button" onClick={() => toggle(t.id)} aria-pressed={picked} aria-label={picked ? `Remove ${t.name} from my picks` : `Add ${t.name} to my picks`} className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${picked ? "border-gold bg-gold text-white" : "border-[#c9b8a3] bg-white hover:border-gold"}`}>
                    {picked ? "♥ Picked" : "♡ Pick"}
                  </button>
                )}
              </div>
              <a href={`/templates/${t.id}`} target="_blank" rel="noopener" className="mt-1 inline-block text-sm text-gold underline underline-offset-4">
                Open full preview ↗
              </a>
            </article>
          );
        })}
      </div>
    </div>
  );
}
