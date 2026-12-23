import type { ReactNode } from "react";
import { FILE_EXT, isImage, isVideo } from "@/lib/portal-shared";

const when = (d: Date) => d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const mb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

// One uploaded file: a thumbnail for photos and videos, a file-type badge for everything else,
// with download (and optionally delete) underneath.
export function FileTile({ src, name, contentType, size, createdAt, badge, action }: { src: string; name: string; contentType: string; size: number; createdAt: Date; badge?: string; action?: ReactNode }) {
  const ext = (FILE_EXT[contentType] ?? name.split(".").pop() ?? "file").toUpperCase();
  return (
    <li className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="relative aspect-square bg-paper">
        {isVideo(contentType) ? (
          <video src={src} controls preload="metadata" className="h-full w-full object-cover" />
        ) : isImage(contentType) ? (
          <a href={src} target="_blank" rel="noopener">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={name} loading="lazy" className="h-full w-full object-cover" />
          </a>
        ) : (
          <a href={`${src}?download=1`} className="flex h-full flex-col items-center justify-center gap-2 p-3 text-center">
            <span className="rounded-lg bg-white px-3 py-2 font-mono text-sm font-bold text-gold shadow-sm">{ext}</span>
            <span className="text-xs text-muted">Tap to download</span>
          </a>
        )}
        {badge && <span className="absolute left-2 top-2 rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-bg">{badge}</span>}
      </div>
      <div className="flex flex-col gap-1 p-3 text-xs">
        <span className="truncate text-ink" title={name}>
          {name}
        </span>
        <span className="text-muted">
          {mb(size)} · {when(createdAt)}
        </span>
        <span className="flex gap-3">
          <a href={`${src}?download=1`} className="text-muted underline underline-offset-2 hover:text-ink">
            Download
          </a>
          {action}
        </span>
      </div>
    </li>
  );
}
