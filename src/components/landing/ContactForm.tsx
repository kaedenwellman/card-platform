"use client";

import { useActionState } from "react";
import { submitInquiry, type InquiryState } from "@/lib/inquiry-actions";
import { NEEDS } from "@/lib/inquiries";

const field = "bi-field w-full rounded-lg bg-white px-3.5 py-3 text-base outline-none";

// The home page's main call to action. Messages are saved and emailed to Kaeden.
export function ContactForm() {
  const [state, action, pending] = useActionState<InquiryState, FormData>(submitInquiry, null);

  if (state?.ok) {
    return (
      <div className="bi-sent rounded-2xl bg-white p-6 sm:p-8" role="status">
        <p className="font-serif text-2xl">Thanks{state.name ? `, ${state.name}` : ""}.</p>
        <p className="mt-2 text-muted">I read every message myself, and I&apos;ll get back to you personally soon.</p>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-5">
      {/* Honeypot: people never see or fill this. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm text-muted">
          Your name
          <input name="name" required maxLength={120} autoComplete="name" className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-muted">
          Email
          <input type="email" name="email" required maxLength={200} autoComplete="email" className={field} />
        </label>
      </div>
      <label className="flex flex-col gap-1.5 text-sm text-muted">
        Phone (optional)
        <input type="tel" name="phone" maxLength={40} autoComplete="tel" className={field} />
      </label>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm text-muted">What are you looking for?</legend>
        <div className="flex flex-wrap gap-2">
          {NEEDS.map((n) => (
            <label key={n} className="bi-chip cursor-pointer rounded-full bg-white px-4 py-2 text-[15px]">
              <input type="radio" name="need" value={n} required className="sr-only" />
              {n}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-1.5 text-sm text-muted">
        Tell me a little about you or your business
        <textarea name="message" rows={5} maxLength={4000} className={field} />
      </label>
      {state?.error && (
        <p className="text-sm text-red-700" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="bi-btn self-start disabled:opacity-60">
        {pending ? "Sending…" : "Send to Kaeden"}
      </button>
    </form>
  );
}
