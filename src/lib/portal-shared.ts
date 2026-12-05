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
export const PORTAL_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
  "video/mp4",
  "video/quicktime",
  "video/webm",
];
