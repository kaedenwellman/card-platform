"use client";

import { useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import type { Corners } from "@/lib/card-concepts";
import type { Material } from "@/lib/card-materials";
import { addCustomCard, deleteCustomCard, sendCardIdea } from "@/lib/portal-actions";
import { CARD_IMAGE_TYPES } from "@/lib/portal-shared";
import { btn, field } from "./forms";
import { uploadFile, type Uploaded } from "./upload";

// A business card design Kaeden made for one client: uploaded front (and optional back) images.
export type CustomDesign = { id: string; name: string; front: string; back: string | null };

// One face of a custom design, in the same frame, corners and paper finish as the built-in
// concepts. With no back image, the back shows the client's QR code and site address.
export function CustomCardFace({ src, label, corners, finish, qrSvg, domain }: { src: string | null; label: string; corners: Corners; finish?: Material["finish"]; qrSvg: string; domain: string }) {
  const cls = ["cc", "cc-h", corners === "rounded" ? "cc-rounded" : "cc-square", finish ? `cc-m-${finish}` : ""].join(" ");
  return (
    <div className="cc-wrap">
      <div className={cls} style={{ "--cc-bg": "#fffdf9", "--cc-ink": "#2b2420" } as CSSProperties} role="img" aria-label={label}>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element -- private, access-checked file route; next/image can't proxy it
          <img src={src} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="cc-in" style={{ alignItems: "center", justifyContent: "center", gap: "2.4cqw" }}>
            {/* qrSvg is generated server-side from a URL we control, never user input. */}
            <div className="cc-qr" style={{ width: "24cqw" }} dangerouslySetInnerHTML={{ __html: qrSvg }} />
            <p style={{ fontSize: "3.2cqw", letterSpacing: "0.04em" }}>{domain}</p>
          </div>
        )}
        <span className="cc-finish" aria-hidden="true" />
      </div>
    </div>
  );
}

const linkBtn = "text-sm text-gold underline underline-offset-4";

// Client: ask for a card that isn't in the list ("a fish on the front"), with optional photos or
// sketches. It reaches Kaeden as a "card idea" message.
export function CardIdeaForm({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function send() {
    setMsg(null);
    if (!text.trim()) return setMsg({ ok: false, text: "Describe the card you'd like first." });
    const done: Uploaded[] = [];
    try {
      for (const [i, f] of files.entries()) {
        done.push(await uploadFile(`portal/${projectId}`, f, { onProgress: (p) => setBusy(`Uploading ${i + 1} of ${files.length}: ${Math.round(p)}%`) }));
      }
      setBusy("Sending…");
      const r = await sendCardIdea(
        projectId,
        text,
        done.map((u) => ({ ...u, projectId })),
      );
      if (r && !r.ok) throw new Error(r.error);
      setText("");
      setFiles([]);
      setMsg({ ok: true, text: "Sent. I'll design it and add it to your card designs here." });
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message || "Couldn't send. Try again." });
    }
    setBusy(null);
  }

  if (!open) {
    return (
      <div>
        <button type="button" onClick={() => setOpen(true)} className={linkBtn}>
          Want something different? Ask me for a custom card
        </button>
        {msg?.ok && (
          <p className="mt-2 text-sm text-muted" role="status">
            {msg.text}
          </p>
        )}
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-white p-4">
      <h3 className="font-serif text-xl">Ask me for a custom card</h3>
      <p className="mt-1 text-sm text-muted">Describe what you have in mind. I&apos;ll design it and it&apos;ll show up first in your designs above.</p>
      <label className="mt-3 flex flex-col gap-1 text-sm text-muted">
        Your idea
        <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} rows={3} placeholder="A fish on the front, our boat on the back, navy and white." className={field} />
      </label>
      <label className="mt-3 flex flex-col gap-1 text-sm text-muted">
        Add a photo or sketch (optional)
        <input type="file" multiple accept="image/*,.pdf,.heic" onChange={(e) => setFiles([...(e.target.files ?? [])].slice(0, 5))} className="text-sm text-ink file:mr-3 file:rounded-full file:border file:border-[#c9b8a3] file:bg-white file:px-4 file:py-1.5 file:text-sm" />
      </label>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" onClick={() => void send()} disabled={!!busy} className={btn}>
          {busy ?? "Send my idea"}
        </button>
        <button type="button" onClick={() => setOpen(false)} disabled={!!busy} className="text-sm text-muted underline underline-offset-4">
          Cancel
        </button>
      </div>
      {msg && (
        <p className={`mt-3 text-sm ${msg.ok ? "text-muted" : "text-red-700"}`} role={msg.ok ? "status" : "alert"}>
          {msg.text}
        </p>
      )}
    </div>
  );
}

// Kaeden: add a design made for this client (e.g. from the first call). Front image required,
// back optional. It becomes the first design in their picker.
export function AddCustomCardForm({ projectId, onAdded }: { projectId: string; onAdded: (id: string) => void }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function add() {
    setMsg(null);
    if (!front) return setMsg({ ok: false, text: "Choose the front image." });
    try {
      setBusy("Uploading front…");
      const f = await uploadFile(`portal/${projectId}`, front, { allowed: CARD_IMAGE_TYPES });
      let b: Uploaded | null = null;
      if (back) {
        setBusy("Uploading back…");
        b = await uploadFile(`portal/${projectId}`, back, { allowed: CARD_IMAGE_TYPES });
      }
      setBusy("Saving…");
      const r = await addCustomCard(projectId, name || "Made for you", { ...f, projectId }, b ? { ...b, projectId } : null);
      if (!r?.ok || !r.id) throw new Error(r?.error ?? "Couldn't save the design.");
      onAdded(r.id);
      setName("");
      setFront(null);
      setBack(null);
      setOpen(false);
      setMsg({ ok: true, text: "Added. It's the first design in their picker, and they've been emailed." });
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message || "Couldn't add the design." });
    }
    setBusy(null);
  }

  const fileInput = "text-sm text-ink file:mr-3 file:rounded-full file:border file:border-[#c9b8a3] file:bg-white file:px-4 file:py-1.5 file:text-sm";
  if (!open) {
    return (
      <div>
        <button type="button" onClick={() => setOpen(true)} className={linkBtn}>
          Add a card you designed for them
        </button>
        {msg && (
          <p className={`mt-2 text-sm ${msg.ok ? "text-muted" : "text-red-700"}`} role="status">
            {msg.text}
          </p>
        )}
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-white p-4">
      <h3 className="font-serif text-xl">Add a card you designed</h3>
      <p className="mt-1 text-sm text-muted">Landscape images at 3.5 × 2 work best (for example 1050 × 600 px). JPG, PNG or WebP.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm text-muted sm:col-span-2">
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Fish card from our call" className={field} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-muted">
          Front image
          <input type="file" accept={CARD_IMAGE_TYPES.join(",")} onChange={(e) => setFront(e.target.files?.[0] ?? null)} className={fileInput} />
        </label>
        <label className="flex flex-col gap-1 text-sm text-muted">
          Back image (optional)
          <input type="file" accept={CARD_IMAGE_TYPES.join(",")} onChange={(e) => setBack(e.target.files?.[0] ?? null)} className={fileInput} />
        </label>
      </div>
      <p className="mt-2 text-xs text-muted">No back image? The back shows their QR code and site address.</p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" onClick={() => void add()} disabled={!!busy} className={btn}>
          {busy ?? "Add to their designs"}
        </button>
        <button type="button" onClick={() => setOpen(false)} disabled={!!busy} className="text-sm text-muted underline underline-offset-4">
          Cancel
        </button>
      </div>
      {msg && !msg.ok && (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {msg.text}
        </p>
      )}
    </div>
  );
}

export function RemoveCustomCardButton({ projectId, cardId, onRemoved }: { projectId: string; cardId: string; onRemoved: () => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        if (!confirm("Remove this design from their picker? This deletes its images.")) return;
        setBusy(true);
        const r = await deleteCustomCard(projectId, cardId);
        setBusy(false);
        if (r && !r.ok) return alert(r.error);
        onRemoved();
        router.refresh();
      }}
      className="text-xs text-muted underline underline-offset-4 hover:text-red-700"
    >
      {busy ? "Removing…" : "Remove this design"}
    </button>
  );
}
