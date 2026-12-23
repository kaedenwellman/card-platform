"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

// Guided walkthrough of the portal: dims the page, spotlights one section at a time
// ([data-tour="..."]) and explains it. Opens by itself on a person's first visit (remembered in
// this browser) and replays from the "How this works" button.

type Step = { target: string; title: string; body: string };

const CLIENT_STEPS: Step[] = [
  { target: "preview", title: "Your website", body: "This is your site, live. Switch between phone and desktop, and tap it to open the real thing on its current address." },
  { target: "domain", title: "Pick your domain", body: "Search for the web address you want. Each one shows its price. I cover up to $40 of the first year; you'll see right away if there's anything extra. Tap “I want this” and I'll confirm it with you." },
  { target: "card", title: "Your business card", body: "Here's your card in 3D. Drag to spin it, and use the arrows or the strip below to flip through every design. You can edit the wording too." },
  { target: "materials", title: "Card material", body: "Pick what your cards are printed on and how many you want. The prices update as you go. Hit “Save my card” and I'll see your choice." },
  { target: "messages", title: "Comments & suggestions", body: "Anything you want changed on your site or card, write it here. It comes straight to me, and I answer every message." },
  { target: "status", title: "Where things stand", body: "This bar shows which step your project is on, with a note from me about what's happening right now." },
  { target: "files", title: "Photos & videos", body: "Drop in photos and videos you'd like on your site. Straight from your phone is fine." },
  { target: "styles", title: "Website styles", body: "Browse dozens of looks and heart the ones you like. That's where we start your design." },
];

const ADMIN_STEPS: Step[] = [
  ...CLIENT_STEPS.slice(0, 1),
  { target: "domain", title: "Domain requests", body: "Client requests show here. “Approve & buy” buys the domain through Vercel (charged to your card) and connects it to the client's Vercel project set in the status form." },
  ...CLIENT_STEPS.slice(2, 5),
  { target: "status", title: "Status (admin)", body: "Set the stage, the note the client sees, the site link, and the Vercel project their site lives in. Saving emails the client." },
  ...CLIENT_STEPS.slice(6),
];

export function PortalTour({ storageKey, isAdmin }: { storageKey: string; isAdmin: boolean }) {
  const steps = isAdmin ? ADMIN_STEPS : CLIENT_STEPS;
  const [i, setI] = useState<number | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const next = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let seen = true;
    try {
      seen = localStorage.getItem(storageKey) === "1";
    } catch {}
    if (!seen) {
      const t = setTimeout(() => setI(0), 600);
      return () => clearTimeout(t);
    }
  }, [storageKey]);

  const close = useCallback(() => {
    setI(null);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {}
  }, [storageKey]);

  const measure = useCallback(() => {
    if (i === null) return;
    const el = document.querySelector(`[data-tour="${steps[i].target}"]`);
    setRect(el ? el.getBoundingClientRect() : null);
  }, [i, steps]);

  useLayoutEffect(() => {
    if (i === null) return;
    const el = document.querySelector(`[data-tour="${steps[i].target}"]`);
    el?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    const t = setTimeout(measure, 450);
    const raf = requestAnimationFrame(measure);
    next.current?.focus();
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
    };
  }, [i, steps, measure]);

  useEffect(() => {
    if (i === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setI((x) => (x !== null && x < steps.length - 1 ? x + 1 : x));
      if (e.key === "ArrowLeft") setI((x) => (x ? x - 1 : x));
    };
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("keydown", onKey);
    };
  }, [i, measure, close, steps.length]);

  const step = i !== null ? steps[i] : null;
  const pad = 8;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1024;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  // Place the explainer below the spotlight if there's room, else above, else pinned to the bottom.
  const boxW = Math.min(360, vw - 32);
  let top = vh - 230;
  let left = (vw - boxW) / 2;
  if (rect) {
    left = Math.min(Math.max(16, rect.left), vw - boxW - 16);
    if (rect.bottom + 220 < vh) top = rect.bottom + 14;
    else if (rect.top - 220 > 0) top = rect.top - 214;
  }

  return (
    <>
      <button type="button" onClick={() => setI(0)} className="rounded-full border border-line bg-white px-4 py-1.5 text-sm hover:border-gold">
        ? How this works
      </button>
      {step && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="tour-title">
          <div className="absolute inset-0" onClick={close} />
          {rect ? (
            <div
              className="pointer-events-none absolute rounded-[26px] transition-all duration-300"
              style={{ top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2, boxShadow: "0 0 0 9999px rgba(30,24,20,.62)", outline: "3px solid var(--color-gold)" }}
            />
          ) : (
            <div className="absolute inset-0 bg-[rgba(30,24,20,.62)]" />
          )}
          <div className="absolute rounded-2xl bg-white p-5 shadow-2xl" style={{ top, left, width: boxW }}>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-gold">
              Step {i! + 1} of {steps.length}
            </p>
            <h2 id="tour-title" className="mt-1 font-serif text-xl">
              {step.title}
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{step.body}</p>
            <div className="mt-4 flex items-center justify-between gap-2">
              <button type="button" onClick={close} className="text-sm text-muted underline underline-offset-4">
                Skip tour
              </button>
              <div className="flex gap-2">
                {i! > 0 && (
                  <button type="button" onClick={() => setI(i! - 1)} className="rounded-full border border-line px-4 py-2 text-sm">
                    Back
                  </button>
                )}
                <button ref={next} type="button" onClick={() => (i! < steps.length - 1 ? setI(i! + 1) : close())} className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-bg hover:bg-gold">
                  {i! < steps.length - 1 ? "Next" : "Done"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
