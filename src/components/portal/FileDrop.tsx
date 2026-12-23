"use client";

import { uploadPresigned } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { recordAdminUploads, recordUploads } from "@/lib/portal-actions";
import { FILE_EXT, MAX_PORTAL_FILE_BYTES, fileType } from "@/lib/portal-shared";

// Where an upload goes: a client's shared dropbox, or one of Kaeden's own spaces (private files,
// optionally tagged to a client, or a client's site image library).
export type DropTarget = { kind: "project"; projectId: string } | { kind: "private" | "site"; projectId: string | null };

// Drag-and-drop (or tap to choose) files. They go straight from the browser to the private Blob
// store (see /api/upload), then get recorded where they belong.
export function FileDrop({ target, label, hint }: { target: DropTarget; label?: string; hint?: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const blocked = target.kind === "site" && !target.projectId;

  async function upload(list: FileList | File[]) {
    const files = [...list];
    if (!files.length || blocked) return;
    setError(null);
    setDone(null);
    const ok: { pathname: string; fileName: string; contentType: string; size: number }[] = [];
    try {
      for (const [i, f] of files.entries()) {
        const type = fileType(f);
        if (!FILE_EXT[type]) throw new Error(`${f.name}: that file type isn't supported. Use photos, videos, PDF, SVG, ZIP, Word, Excel, PowerPoint, AI or text.`);
        if (f.size > MAX_PORTAL_FILE_BYTES) throw new Error(`${f.name} is over 500 MB.`);
        const folder = target.kind === "project" ? `portal/${target.projectId}` : target.projectId ? `admin/${target.projectId}` : "admin";
        const pathname = `${folder}/${crypto.randomUUID()}.${FILE_EXT[type]}`;
        await uploadPresigned(pathname, f, {
          access: "private",
          handleUploadUrl: "/api/upload",
          contentType: type,
          multipart: f.size > 20 * 1024 * 1024,
          onUploadProgress: ({ percentage }) => setBusy(`Uploading ${i + 1} of ${files.length}: ${Math.round(percentage)}%`),
        });
        ok.push({ pathname, fileName: f.name, contentType: type, size: f.size });
      }
    } catch (e) {
      setError((e as Error).message || "Upload failed. Try again.");
    }
    if (ok.length) {
      setBusy("Saving…");
      const r =
        target.kind === "project"
          ? await recordUploads(ok.map((f) => ({ ...f, projectId: target.projectId })))
          : await recordAdminUploads({ kind: target.kind, projectId: target.projectId }, ok);
      if (r && !r.ok) setError(r.error ?? "Couldn't save the upload.");
      else setDone(`Uploaded ${ok.length} file${ok.length === 1 ? "" : "s"}.`);
      router.refresh();
    }
    setBusy(null);
    if (input.current) input.current.value = "";
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void upload(e.dataTransfer.files);
        }}
        disabled={!!busy || blocked}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors disabled:opacity-60 ${over ? "border-gold bg-white" : "border-[#c9b8a3] bg-white/60 hover:bg-white"}`}
      >
        <span className="font-serif text-xl">{busy ?? (blocked ? "Pick a client first" : (label ?? "Drop files here"))}</span>
        <span className="text-sm text-muted">{hint ?? "or tap to choose · photos, videos, PDFs, logos, documents · up to 500 MB each"}</span>
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept={`image/*,video/*,${Object.keys(FILE_EXT).join(",")},.ai,.eps,.zip,.docx,.xlsx,.pptx,.csv,.txt,.heic`}
        className="hidden"
        onChange={(e) => e.target.files && void upload(e.target.files)}
      />
      {error && (
        <p className="mt-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      {done && !error && (
        <p className="mt-2 text-sm text-muted" role="status">
          {done}
        </p>
      )}
    </div>
  );
}
