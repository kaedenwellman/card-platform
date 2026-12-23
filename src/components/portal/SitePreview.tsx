"use client";

import { useState } from "react";
import { ScaledFrame } from "@/components/design/ScaledFrame";

// Left column: a live, scaled-down view of the client's site. Tapping it opens the real site on
// whatever domain it's on now. Before there's a site, it shows their favorite style instead.
export function SitePreview({ url, label, fallback }: { url: string | null; label: string | null; fallback: { url: string; name: string } | null }) {
  const [view, setView] = useState<"phone" | "desktop">("phone");
  const src = url ?? fallback?.url ?? null;
  const size = view === "phone" ? { w: 390, h: 760 } : { w: 1280, h: 800 };

  return (
    <section data-tour="preview" className="flex min-w-0 flex-col rounded-[24px] bg-paper p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-serif text-2xl">Your website</h2>
        {src && (
          <div className="flex rounded-full border border-line bg-white p-0.5 text-xs" role="radiogroup" aria-label="Preview size">
            {(["phone", "desktop"] as const).map((v) => (
              <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => setView(v)} className={`rounded-full px-3 py-1 capitalize ${view === v ? "bg-ink text-bg" : ""}`}>
                {v}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="mt-1 text-sm text-muted">
        {url ? (
          <>
            Live at <b className="text-ink">{label}</b>. Tap the preview to open it.
          </>
        ) : fallback ? (
          <>
            No draft yet. Here&apos;s your favorite style, <b className="text-ink">{fallback.name}</b>, until Kaeden shares your first draft.
          </>
        ) : (
          "Your site shows up here as soon as Kaeden shares the first draft."
        )}
      </p>
      <div className="mt-4 flex items-start justify-center">
        {src ? (
          <a
            href={src}
            target="_blank"
            rel="noopener"
            className={`group block w-full overflow-hidden bg-white shadow-[0_18px_40px_-24px_rgba(43,36,32,.6)] ${view === "phone" ? "max-w-[260px] rounded-[28px] border-[6px] border-ink" : "rounded-xl border border-line"}`}
            aria-label={`Open ${label ?? "the preview"} in a new tab`}
          >
            <ScaledFrame key={src + view} src={src} width={size.w} height={size.h} title="Website preview" />
          </a>
        ) : (
          <div className="flex aspect-[390/760] w-full max-w-[260px] items-center justify-center rounded-[28px] border-2 border-dashed border-[#c9b8a3] p-6 text-center text-sm text-muted">
            Your site preview will appear here.
          </div>
        )}
      </div>
      {src && (
        <a href={src} target="_blank" rel="noopener" className="mt-4 self-center text-sm text-gold underline underline-offset-4">
          Open {url ? label : "full preview"} ↗
        </a>
      )}
    </section>
  );
}
