"use client";

import { useState } from "react";
import { ScaledFrame } from "@/components/design/ScaledFrame";

// The client's website, once Kaeden has shared a draft: a live, scaled-down view. Tapping it
// opens the real site on whatever domain it's on now. Not shown at all before there's a draft.
export function SitePreview({ url, label }: { url: string; label: string | null }) {
  const [view, setView] = useState<"phone" | "desktop">("phone");
  const size = view === "phone" ? { w: 390, h: 760 } : { w: 1280, h: 800 };

  return (
    <section data-tour="preview" className="flex min-w-0 flex-col rounded-[24px] bg-paper p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-serif text-2xl">Your website</h2>
        <div className="flex rounded-full border border-line bg-white p-0.5 text-xs" role="radiogroup" aria-label="Preview size">
          {(["phone", "desktop"] as const).map((v) => (
            <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => setView(v)} className={`rounded-full px-3 py-1 capitalize ${view === v ? "bg-ink text-bg" : ""}`}>
              {v}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-sm text-muted">
        Live at <b className="text-ink">{label ?? url}</b>. Tap it to open the real site, then tell me what to change.
      </p>
      <div className="mt-4 flex flex-1 items-center justify-center">
        <a
          href={url}
          target="_blank"
          rel="noopener"
          className={`group block w-full overflow-hidden bg-white shadow-[0_18px_40px_-24px_rgba(43,36,32,.6)] ${view === "phone" ? "max-w-[260px] rounded-[28px] border-[6px] border-ink" : "rounded-xl border border-line"}`}
          aria-label={`Open ${label ?? "your site"} in a new tab`}
        >
          <ScaledFrame key={url + view} src={url} width={size.w} height={size.h} title="Website preview" />
        </a>
      </div>
      <a href={url} target="_blank" rel="noopener" className="mt-4 self-center text-sm text-gold underline underline-offset-4">
        Open {label ?? "your site"} ↗
      </a>
    </section>
  );
}
