// Shared between server and browser: client-portal stages and upload rules.

export const STAGES = [
  { id: "kickoff", label: "Getting started", blurb: "We're getting to know you and what you need." },
  { id: "content", label: "Gathering content", blurb: "Photos, words, and details for your site." },
  { id: "design", label: "Design", blurb: "Picking a look and building the first draft." },
  { id: "build", label: "Building", blurb: "Turning the design into a working site." },
  { id: "review", label: "Your review", blurb: "You look it over and tell me what to change." },
  { id: "launched", label: "Live", blurb: "Your site is up. I'm still here for every change." },
] as const;

export type StageId = (typeof STAGES)[number]["id"];
export const stageIds = STAGES.map((s) => s.id) as [StageId, ...StageId[]];

export const MAX_PORTAL_FILE_BYTES = 500 * 1024 * 1024; // videos straight from a phone can be big

// Everything clients and Kaeden can upload, by type, with the extension it's stored under.
// Photos and videos show in the page; everything else (PDF, SVG, ZIP, Office...) downloads.
export const FILE_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/heic": "heic",
  "image/heif": "heif",
  "image/svg+xml": "svg",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
  "application/pdf": "pdf",
  "application/zip": "zip",
  "application/x-zip-compressed": "zip",
  "application/postscript": "ai",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
  "text/plain": "txt",
  "text/csv": "csv",
};
export const PORTAL_FILE_TYPES = Object.keys(FILE_EXT);

// Browsers sometimes leave the type blank (.ai, .heic, .csv...): fall back to the extension.
const BY_EXT: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", heic: "image/heic", heif: "image/heif", svg: "image/svg+xml", mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm", pdf: "application/pdf", zip: "application/zip", ai: "application/postscript", eps: "application/postscript", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", txt: "text/plain", csv: "text/csv" };
export const fileType = (f: { type: string; name: string }) => (f.type && FILE_EXT[f.type] ? f.type : BY_EXT[f.name.toLowerCase().split(".").pop() ?? ""] ?? f.type);

// Safe to show inside the page. Everything else is served as a download.
export const INLINE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/quicktime", "video/webm"];
export const isImage = (t: string) => t.startsWith("image/") && INLINE_TYPES.includes(t);
export const isVideo = (t: string) => t.startsWith("video/");

// Images Kaeden can upload as a custom card design (they render on the 3D card).
export const CARD_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const CUSTOM_PREFIX = "custom:";
