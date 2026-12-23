// Business card concepts clients cycle through in the portal (rendered by
// src/components/portal/CardConcept.tsx). Each is a layout + colors + type + texture, filled with
// the client's own name and details. They're starting points: Kaeden finalizes the print file.

import type { FontKey } from "./site-templates";

export type CardLayout =
  | "corner"
  | "center"
  | "bigname"
  | "split"
  | "monogram"
  | "stripe"
  | "frame"
  | "vertical"
  | "qrfront"
  | "signature"
  | "photo"
  | "terminal"
  | "badge"
  | "dot"
  | "grid"
  | "brutal";

export type CardTexture = "none" | "paper" | "kraft" | "linen" | "marble" | "wood" | "metal" | "mesh" | "sunset" | "frost" | "retro";
export type CardBack = "qr" | "logo" | "pattern" | "qrside";

export type CardConcept = {
  id: string;
  name: string;
  vibe: string;
  layout: CardLayout;
  vertical?: boolean;
  bg: string;
  ink: string;
  sub: string; // secondary text
  accent: string;
  font: FontKey;
  body: FontKey;
  texture: CardTexture;
  back: CardBack;
  foil?: boolean; // metallic gradient on the name
  glow?: boolean; // neon glow
  photo?: "forest" | "ocean" | "hills" | "desert" | "city"; // photo background (stock)
};

const c = (x: CardConcept) => x;

export const CARD_CONCEPTS: CardConcept[] = [
  c({ id: "classic-black", name: "Classic Black", vibe: "Black stock, gold accent. Always right.", layout: "corner", bg: "#0d0d0d", ink: "#f1ece2", sub: "#a8a294", accent: "#cfb87c", font: "archivo", body: "inter", texture: "none", back: "qr" }),
  c({ id: "classic-white", name: "Clean White", vibe: "Crisp white with one line of color.", layout: "corner", bg: "#ffffff", ink: "#111111", sub: "#6b6b6b", accent: "#1f4bff", font: "inter", body: "inter", texture: "paper", back: "qr" }),
  c({ id: "bold-blue", name: "Big & Bold", vibe: "Your name, huge. Impossible to miss.", layout: "bigname", bg: "#1f4bff", ink: "#ffffff", sub: "#cdd8ff", accent: "#ffffff", font: "archivo", body: "inter", texture: "none", back: "logo" }),
  c({ id: "split-terracotta", name: "Terracotta Split", vibe: "Warm color panel with your initials.", layout: "split", bg: "#faf6ef", ink: "#2b2420", sub: "#6f655c", accent: "#b4532a", font: "fraunces", body: "inter", texture: "paper", back: "logo" }),
  c({ id: "monogram-navy", name: "Navy Monogram", vibe: "A big initial watermark in gold.", layout: "monogram", bg: "#10203f", ink: "#f3ecda", sub: "#a9b3c9", accent: "#d6b36a", font: "playfair", body: "inter", texture: "none", back: "logo", foil: true }),
  c({ id: "minimal-dot", name: "Tiny Dot", vibe: "Almost empty, on purpose. One red dot.", layout: "dot", bg: "#ffffff", ink: "#161616", sub: "#8a8a8a", accent: "#e03a1e", font: "inter", body: "inter", texture: "none", back: "qrside" }),
  c({ id: "letterpress", name: "Letterpress", vibe: "Pressed-in type on soft cream cotton.", layout: "frame", bg: "#f3ede1", ink: "#28483a", sub: "#6d7a70", accent: "#28483a", font: "cormorant", body: "cormorant", texture: "paper", back: "logo" }),
  c({ id: "kraft-stamp", name: "Kraft Stamp", vibe: "Brown kraft paper with a rubber-stamp feel.", layout: "center", bg: "#b48a5a", ink: "#2d1d0f", sub: "#4f3720", accent: "#2d1d0f", font: "spacemono", body: "spacemono", texture: "kraft", back: "pattern" }),
  c({ id: "vertical-modern", name: "Tall Modern", vibe: "Portrait card, stacked type. Stands out in a stack.", layout: "vertical", vertical: true, bg: "#f2f0eb", ink: "#121212", sub: "#6b6862", accent: "#121212", font: "space", body: "inter", texture: "none", back: "qr" }),
  c({ id: "vertical-sunset", name: "Tall Sunset", vibe: "Portrait card in a warm sunset gradient.", layout: "vertical", vertical: true, bg: "#ff7a59", ink: "#ffffff", sub: "#ffe6dc", accent: "#ffffff", font: "bricolage", body: "inter", texture: "sunset", back: "logo" }),
  c({ id: "neon-night", name: "Neon Night", vibe: "Dark card, glowing name. Made for the evening crowd.", layout: "center", bg: "#07070d", ink: "#7df9ff", sub: "#8b8ba8", accent: "#ff3d81", font: "syne", body: "inter", texture: "none", back: "pattern", glow: true }),
  c({ id: "swiss-grid", name: "Swiss Grid", vibe: "Grid lines, numbers, one strong red.", layout: "grid", bg: "#ffffff", ink: "#111111", sub: "#6e6e6e", accent: "#e30613", font: "inter", body: "inter", texture: "none", back: "qrside" }),
  c({ id: "brutal-yellow", name: "Sticker Bold", vibe: "Thick outlines and sunny yellow. Fun and loud.", layout: "brutal", bg: "#fde047", ink: "#000000", sub: "#2a2a2a", accent: "#ff5ca8", font: "bricolage", body: "space", texture: "none", back: "pattern" }),
  c({ id: "gradient-glass", name: "Frosted Gradient", vibe: "Soft color gradient behind a frosted panel.", layout: "center", bg: "#f6e8ff", ink: "#2d2433", sub: "#5f5368", accent: "#7c5cff", font: "bricolage", body: "inter", texture: "mesh", back: "qr" }),
  c({ id: "deco-gold", name: "Deco Gold", vibe: "1920s glamour: black, gold lines, tall type.", layout: "frame", bg: "#0d0d0d", ink: "#efe6cf", sub: "#a99f86", accent: "#c9a24b", font: "poiret", body: "cormorant", texture: "none", back: "logo", foil: true }),
  c({ id: "botanical", name: "Botanical", vibe: "Sage green with a hand-drawn leaf.", layout: "corner", bg: "#e5eadc", ink: "#24302a", sub: "#5f6d5a", accent: "#5f7f52", font: "fraunces", body: "inter", texture: "linen", back: "pattern" }),
  c({ id: "terminal", name: "Terminal", vibe: "Green-on-black code prompt. For builders.", layout: "terminal", bg: "#050805", ink: "#b6ffb0", sub: "#5f9b5a", accent: "#3dff7a", font: "jetbrains", body: "jetbrains", texture: "none", back: "qrside", glow: true }),
  c({ id: "signature", name: "Signature", vibe: "Your name in handwriting, like you signed it.", layout: "signature", bg: "#fbf7f1", ink: "#2c2620", sub: "#736a5f", accent: "#a5502f", font: "caveat", body: "inter", texture: "paper", back: "qr" }),
  c({ id: "qr-forward", name: "QR Up Front", vibe: "The QR code right on the front, so nobody misses it.", layout: "qrfront", bg: "#ffffff", ink: "#0f1a3a", sub: "#5b6480", accent: "#2563eb", font: "space", body: "inter", texture: "none", back: "pattern" }),
  c({ id: "retro-stripes", name: "70s Stripes", vibe: "Warm retro stripes in orange, rust, and mustard.", layout: "stripe", bg: "#f6ead3", ink: "#3b2414", sub: "#7a5536", accent: "#d96b2b", font: "bricolage", body: "inter", texture: "retro", back: "pattern" }),
  c({ id: "marble-luxe", name: "Marble", vibe: "White marble veins and a fine serif.", layout: "center", bg: "#f4f2ee", ink: "#26231f", sub: "#6e6960", accent: "#9c7b45", font: "cormorant", body: "inter", texture: "marble", back: "logo" }),
  c({ id: "wood-grain", name: "Woodgrain", vibe: "Natural wood with cream lettering.", layout: "corner", bg: "#8a5a33", ink: "#fff3df", sub: "#f0d9b8", accent: "#fff3df", font: "playfair", body: "inter", texture: "wood", back: "logo" }),
  c({ id: "photo-forest", name: "Photo Card", vibe: "A full photo on the front. Use your own.", layout: "photo", bg: "#1d2b22", ink: "#ffffff", sub: "#e3ebe5", accent: "#c9e4a5", font: "instrument", body: "inter", texture: "none", back: "qr", photo: "forest" }),
  c({ id: "photo-coast", name: "Photo Coast", vibe: "Ocean-at-dusk photo with clean white type.", layout: "photo", bg: "#1b2440", ink: "#ffffff", sub: "#e2e6f3", accent: "#ffcf99", font: "playfair", body: "inter", texture: "none", back: "qrside", photo: "ocean" }),
  c({ id: "playful-badge", name: "Badge", vibe: "Round badge with your initials, friendly and bright.", layout: "badge", bg: "#fff4e6", ink: "#1e1b3a", sub: "#5d5a7a", accent: "#ff4f79", font: "bricolage", body: "space", texture: "none", back: "pattern" }),
  c({ id: "editorial", name: "Editorial", vibe: "Magazine-style rules and an all-caps name.", layout: "bigname", bg: "#f4f3ee", ink: "#0e0e0e", sub: "#5e5d58", accent: "#0e0e0e", font: "archivo", body: "inter", texture: "none", back: "qrside" }),
  c({ id: "clear-frost", name: "Clear Frost", vibe: "Made for clear plastic: see-through and frosted.", layout: "center", bg: "rgba(255,255,255,.35)", ink: "#0f2233", sub: "#3e5466", accent: "#0f2233", font: "inter", body: "inter", texture: "frost", back: "qr" }),
  c({ id: "metal-brushed", name: "Brushed Metal", vibe: "Steel look with engraved type. Heavy in the hand.", layout: "corner", bg: "#b9bec4", ink: "#2b2f33", sub: "#4a5057", accent: "#2b2f33", font: "space", body: "inter", texture: "metal", back: "logo" }),
  c({ id: "emerald-gold", name: "Emerald & Gold", vibe: "Deep emerald with a gold foil name.", layout: "monogram", bg: "#0b2a22", ink: "#f2ead3", sub: "#b5b08e", accent: "#d4af61", font: "dmserif", body: "inter", texture: "linen", back: "logo", foil: true }),
  c({ id: "honey-round", name: "Honey", vibe: "Golden yellow and deep brown, cheerful and warm.", layout: "split", bg: "#fff8e8", ink: "#3a2a12", sub: "#7a6545", accent: "#d98e04", font: "bricolage", body: "inter", texture: "none", back: "pattern" }),
];

export const getConcept = (id: string | undefined) => CARD_CONCEPTS.find((x) => x.id === id) ?? CARD_CONCEPTS[0];
export const conceptIds = CARD_CONCEPTS.map((x) => x.id) as [string, ...string[]];
