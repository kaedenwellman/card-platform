"use client";

import { useEffect, useState, useTransition } from "react";
import { approveDomain, declineDomain, requestDomain, searchDomainOptions, type DomainOption } from "@/lib/portal-actions";
import { btn, field } from "./forms";

export type DomainRequestView = {
  id: string;
  domain: string;
  price: number;
  covered: number;
  clientPays: number;
  renewalPrice: number | null;
  status: "requested" | "purchased" | "declined" | "failed";
  note: string;
};

const usd = (n: number) => `$${n.toFixed(2)}`;

// Middle column: the site's current domain, a live search of available domains with prices and
// what BRANDIT covers, the client's requests, and (for admins) approve / decline.
export function DomainPanel({
  projectId,
  current,
  allowance,
  requests,
  isAdmin,
}: {
  projectId: string;
  current: string | null;
  allowance: number;
  requests: DomainRequestView[];
  isAdmin: boolean;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<DomainOption[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searching, startSearch] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const search = (q: string) =>
    startSearch(async () => {
      setError(null);
      const r = await searchDomainOptions(projectId, q);
      if (r.ok) setResults(r.results);
      else {
        setResults(null);
        setError(r.error);
      }
    });

  // Suggestions from the business name as soon as the panel opens.
  useEffect(() => {
    search("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function act(key: string, fn: () => Promise<{ ok: boolean; error?: string } | null>, done: string) {
    setBusy(key);
    setMsg(null);
    const r = await fn();
    setBusy(null);
    setMsg(r?.ok ? (r.error ? `${done} ${r.error}` : done) : (r?.error ?? "Something went wrong."));
  }

  const open = requests.filter((r) => r.status === "requested" || r.status === "failed");
  const past = requests.filter((r) => r.status === "purchased" || r.status === "declined");

  return (
    <section data-tour="domain" className="flex min-w-0 flex-col rounded-[24px] border border-line bg-white p-5 lg:h-full lg:overflow-y-auto">
      <h2 className="font-serif text-2xl">Your domain</h2>
      <p className="mt-1 text-sm text-muted">
        Your site is at <b className="text-ink">{current ?? "a temporary address for now"}</b>.
      </p>

      <div className="mt-4 rounded-xl bg-paper p-3 text-sm">
        <p>
          <b>Change domain:</b> BRANDIT covers up to <b>{usd(allowance)}</b> of the first year. Anything over that, and renewals
          after the first year, are yours.
        </p>
      </div>

      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          search(query);
        }}
      >
        <label className="sr-only" htmlFor="domain-q">
          Search for a domain
        </label>
        <input id="domain-q" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="yourbusiness.com" maxLength={120} className={field} />
        <button disabled={searching} className={`${btn} shrink-0`}>
          {searching ? "…" : "Search"}
        </button>
      </form>

      {msg && (
        <p className="mt-3 text-sm text-muted" role="status">
          {msg}
        </p>
      )}

      {open.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-semibold">{isAdmin ? "Waiting for your approval" : "Waiting for Kaeden"}</p>
          <ul className="mt-2 flex flex-col gap-2">
            {open.map((r) => (
              <li key={r.id} className="rounded-xl border border-gold bg-[#fbf1ea] p-3 text-sm">
                <p className="font-semibold">{r.domain}</p>
                <p className="text-muted">
                  {usd(r.price)} first year · covered {usd(r.covered)} · client pays {usd(r.clientPays)}
                  {r.renewalPrice ? ` · renews ${usd(r.renewalPrice)}/yr` : ""}
                </p>
                {r.status === "failed" && <p className="mt-1 text-red-700">{r.note}</p>}
                {isAdmin && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={!!busy}
                      className="rounded-full bg-gold px-4 py-1.5 font-semibold text-white disabled:opacity-60"
                      onClick={() => {
                        if (confirm(`Buy ${r.domain} for ${usd(r.price)} now? Vercel charges your card on file. This can't be undone.`))
                          void act(r.id, () => approveDomain(r.id), `Bought ${r.domain}.`);
                      }}
                    >
                      {busy === r.id ? "Buying…" : "Approve & buy"}
                    </button>
                    <button
                      type="button"
                      disabled={!!busy}
                      className="rounded-full border border-line px-4 py-1.5 disabled:opacity-60"
                      onClick={() => {
                        const why = prompt("Why not? (the client sees this)", "") ?? null;
                        if (why !== null) void act(r.id + "d", () => declineDomain(r.id, why), "Declined.");
                      }}
                    >
                      Decline
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 flex min-h-[200px] flex-1 flex-col">
        <p className="text-sm font-semibold">{query ? "Results" : "Ideas for you"}</p>
        {error && (
          <p className="mt-2 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
        {!results && searching && <p className="mt-2 text-sm text-muted">Checking what&apos;s available…</p>}
        {results && results.length === 0 && <p className="mt-2 text-sm text-muted">Nothing available for that. Try another name.</p>}
        {results && results.length > 0 && (
          <ul className="mt-2 flex max-h-[460px] min-h-0 flex-col gap-1.5 overflow-y-auto pr-1 lg:max-h-none lg:flex-1 lg:basis-0" aria-live="polite">
            {results.map((d) => {
              const requested = requests.some((r) => r.domain === d.domain && r.status === "requested");
              return (
                <li key={d.domain} className="rounded-xl border border-line px-3 py-2.5">
                  <p className="break-all font-semibold">{d.domain}</p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    {d.available && d.price !== null ? (
                      <p className="text-xs text-muted">
                        {usd(d.price)} first year{d.renewalPrice ? ` · then ${usd(d.renewalPrice)}/yr` : ""}
                      </p>
                    ) : (
                      <p className="text-xs text-red-700">Taken</p>
                    )}
                    {d.available && d.price !== null && (
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${d.clientPays === 0 ? "bg-[#e5eadc] text-[#3f5a35]" : "bg-paper text-ink"}`}>
                          {d.clientPays === 0 ? "Covered" : `You pay ${usd(d.clientPays)}`}
                        </span>
                        <button
                          type="button"
                          disabled={!!busy || requested}
                          onClick={() => void act(d.domain, () => requestDomain(projectId, d.domain), `Requested ${d.domain}. Kaeden will confirm it with you.`)}
                          className="rounded-full border border-ink px-3 py-1 text-sm hover:bg-ink hover:text-bg disabled:opacity-50"
                        >
                          {requested ? "Asked" : busy === d.domain ? "…" : "I want this"}
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {past.length > 0 && (
        <ul className="mt-4 flex flex-col gap-1 text-xs text-muted">
          {past.map((r) => (
            <li key={r.id}>
              {r.domain}: {r.status === "purchased" ? "bought" : "declined"}
              {r.note ? ` (${r.note})` : ""}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
