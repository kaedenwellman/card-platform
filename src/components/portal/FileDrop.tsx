"use client";

import { uploadPresigned } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { recordUploads } from "@/lib/portal-actions";
import { MAX_PORTAL_FILE_BYTES, PORTAL_FILE_TYPES } from "@/lib/portal-shared";

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/heic": "heic",
  "image/heif": "heif",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
};

// Drag-and-drop (or tap to choose) photos and videos. Files go straight from the browser to the
// private Blob store (see /api/upload), then get recorded on the project.
export function FileDrop({ projectId }: { projectId: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function upload(list: FileList | File[]) {
    const files = [...list];
    if (!files.length) return;
    setError(null);
    const done = [];
    try {
      for (const [i, f] of files.entries()) {
        const type = f.type || (f.name.toLowerCase().endsWith(".heic") ? "image/heic" : "");
        if (!PORTAL_FILE_TYPES.includes(type)) throw new Error(`${f.name}: only photos and videos can be uploaded.`);
        if (f.size > MAX_PORTAL_FILE_BYTES) throw new Error(`${f.name} is over 500 MB.`);
        const pathname = `portal/${projectId}/${crypto.randomUUID()}.${EXT[type]}`;
        await uploadPresigned(pathname, f, {
          access: "private",
          handleUploadUrl: "/api/upload",
          contentType: type,
          multipart: f.size > 20 * 1024 * 1024,
          onUploadProgress: ({ percentage }) => setBusy(`Uploading ${i + 1} of ${files.length}: ${Math.round(percentage)}%`),
        });
        done.push({ projectId, pathname, fileName: f.name, contentType: type, size: f.size });
      }
    } catch (e) {
      setError((e as Error).message || "Upload failed. Try again.");
    }
    if (done.length) {
      setBusy("Saving…");
      const r = await recordUploads(done);
      if (r && !r.ok) setError(r.error ?? "Couldn't save the upload.");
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
        disabled={!!busy}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${over ? "border-gold bg-white" : "border-[#c9b8a3] bg-white/60 hover:bg-white"}`}
      >
        <span className="font-serif text-xl">{busy ?? "Drop photos and videos here"}</span>
        <span className="text-sm text-muted">or tap to choose from your phone or computer · up to 500 MB each</span>
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept="image/*,video/mp4,video/quicktime,video/webm"
        className="hidden"
        onChange={(e) => e.target.files && void upload(e.target.files)}
      />
      {error && (
        <p className="mt-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
