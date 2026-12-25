import type { Corners } from "@/lib/card-concepts";

// A grey band across a card preview, corner to corner, until the client's site is live. Sits on
// top of the card inside a positioned `@container` wrapper (sizes use that wrapper's width) and
// lets clicks and drags through. The card's accessible label says "not yet live" instead.
export function NotLiveBanner({ corners }: { corners: Corners }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${corners === "rounded" ? "rounded-[3.6cqw]" : "rounded-[0.4cqw]"}`}>
      {/* A 3.5 x 2 card's diagonal sits at about 29.7 degrees. */}
      <div className="absolute top-1/2 left-[-15%] flex h-[14cqw] min-h-3.5 w-[130%] -translate-y-1/2 -rotate-[29.7deg] items-center justify-center bg-[rgba(72,69,66,0.8)] text-[max(8px,6.6cqw)] font-bold whitespace-nowrap text-white">
        Not yet live
      </div>
    </div>
  );
}
