"use client";

import { uploadPresigned } from "@vercel/blob/client";
import { FILE_EXT, MAX_PORTAL_FILE_BYTES, fileType } from "@/lib/portal-shared";

export type Uploaded = { pathname: string; fileName: string; contentType: string; size: number };

// Send one file straight from the browser to the private Blob store (authorized by /api/upload).
// `folder` is "portal/<projectId>", "admin/<projectId>" or "admin". `allowed` narrows the types.
export async function uploadFile(folder: string, f: File, opts: { allowed?: readonly string[]; onProgress?: (pct: number) => void } = {}): Promise<Uploaded> {
  const type = fileType(f);
  if (!FILE_EXT[type] || (opts.allowed && !opts.allowed.includes(type))) {
    throw new Error(opts.allowed ? `${f.name}: use a JPG, PNG or WebP image.` : `${f.name}: that file type isn't supported. Use photos, videos, PDF, SVG, ZIP, Word, Excel, PowerPoint, AI or text.`);
  }
  if (f.size > MAX_PORTAL_FILE_BYTES) throw new Error(`${f.name} is over 500 MB.`);
  const pathname = `${folder}/${crypto.randomUUID()}.${FILE_EXT[type]}`;
  await uploadPresigned(pathname, f, {
    access: "private",
    handleUploadUrl: "/api/upload",
    contentType: type,
    multipart: f.size > 20 * 1024 * 1024,
    onUploadProgress: ({ percentage }) => opts.onProgress?.(percentage),
  });
  return { pathname, fileName: f.name, contentType: type, size: f.size };
}
