"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { approveDomain, declineDomain } from "@/lib/portal-actions";
import { FileDrop, type DropTarget } from "./FileDrop";
import { field } from "./forms";

// Approve or decline a client's domain request right from the admin hub.
export function DomainRequestActions({ id, domain, price }: { id: string; domain: string; price: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  async function run(fn: () => ReturnType<typeof approveDomain>, done: string) {
    setBusy(true);
    const r = await fn();
    setBusy(false);
    setMsg(r?.ok ? (r.error ? `${done} ${r.error}` : done) : (r?.error ?? "Something went wrong."));
    router.refresh();
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={busy}
        className="rounded-full bg-gold px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
        onClick={() => {
          if (confirm(`Buy ${domain} for $${price.toFixed(2)} now? Vercel charges your card on file. This can't be undone.`)) void run(() => approveDomain(id), `Bought ${domain}.`);
        }}
      >
        {busy ? "Working…" : "Approve & buy"}
      </button>
      <button
        type="button"
        disabled={busy}
        className="rounded-full border border-line bg-white px-4 py-1.5 text-sm disabled:opacity-60"
        onClick={() => {
          const why = prompt("Why not? (the client sees this)", "");
          if (why !== null) void run(() => declineDomain(id, why), "Declined.");
        }}
      >
        Decline
      </button>
      {msg && <span className="text-sm text-muted">{msg}</span>}
    </div>
  );
}

// One place to upload anything: share with a client, add to a client's site library, or keep
// private (optionally tagged to a client).
export function UploadCenter({ clients }: { clients: { id: string; name: string }[] }) {
  const [where, setWhere] = useState<"project" | "site" | "private">("project");
  const [client, setClient] = useState<string>(clients[0]?.id ?? "");
  const target: DropTarget = where === "project" ? { kind: "project", projectId: client } : { kind: where, projectId: client || null };
  const needsClient = where !== "private";
  const options = [
    { id: "project", label: "Share with a client", hint: "They see it in their dropbox, marked “From Kaeden”, and get an email." },
    { id: "site", label: "Site image library", hint: "Only you. Images and video for building their website." },
    { id: "private", label: "Private", hint: "Only you. Contracts, notes, exports. Tag a client or leave it general." },
  ] as const;
  const opt = options.find((o) => o.id === where)!;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Where the files go">
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={where === o.id} onClick={() => {
              setWhere(o.id);
              if (o.id !== "private" && !client) setClient(clients[0]?.id ?? "");
            }} className={`rounded-full border px-4 py-1.5 text-sm ${where === o.id ? "border-ink bg-ink text-bg" : "border-[#c9b8a3] bg-white"}`}>
            {o.label}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted">{opt.hint}</p>
      <label className="flex max-w-md flex-col gap-1 text-sm text-muted">
        Client
        <select value={client} onChange={(e) => setClient(e.target.value)} className={field}>
          {!needsClient && <option value="">No client (general)</option>}
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      {needsClient && !client ? (
        <p className="text-sm text-muted">Add a client first.</p>
      ) : (
        <FileDrop key={`${where}-${client}`} target={target} label={where === "project" ? "Drop files to share" : where === "site" ? "Drop images for their site" : "Drop private files"} />
      )}
    </div>
  );
}
