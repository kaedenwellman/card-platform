// Website starting points shown to new clients in the portal (/portal/templates). Each one is a
// layout (structure, rendered by src/components/site-templates) plus a theme (colors, type,
// corners, art). Previews use a fictional family bakery; photos are stand-in artwork from
// public/templates/art until the client's own photos replace them.

export type LayoutId =
  | "editorial"
  | "magazine"
  | "swiss"
  | "bento"
  | "brutal"
  | "glass"
  | "photohero"
  | "splitpanel"
  | "warm"
  | "kinetic"
  | "horizontal"
  | "terminal"
  | "y2k"
  | "memphis"
  | "deco"
  | "organic"
  | "minimal"
  | "clay"
  | "collage"
  | "luxe"
  | "stack"
  | "timeline"
  | "newspaper";

export type FontKey =
  | "archivo"
  | "fraunces"
  | "playfair"
  | "dmserif"
  | "instrument"
  | "cormorant"
  | "inter"
  | "space"
  | "bricolage"
  | "syne"
  | "anton"
  | "bebas"
  | "jetbrains"
  | "spacemono"
  | "caveat"
  | "vt323"
  | "poiret";

export type ArtKey = "hills" | "ocean" | "forest" | "desert" | "city" | "mesh" | "aurora" | "kitchen" | "pastry" | "cake";

export type Family = "Editorial" | "Warm & personal" | "Photo-first" | "Bold" | "Animated" | "Retro" | "Minimal & refined" | "Playful";

export type SiteTemplate = {
  id: string;
  name: string;
  layout: LayoutId;
  family: Family;
  animated: boolean;
  description: string;
  theme: {
    bg: string;
    surface: string;
    ink: string;
    muted: string;
    accent: string;
    accent2: string;
    line: string;
    display: FontKey;
    body: FontKey;
    radius: number; // px
    art: ArtKey[]; // first is the hero image
  };
};

const t = (
  id: string,
  name: string,
  layout: LayoutId,
  family: Family,
  animated: boolean,
  description: string,
  theme: SiteTemplate["theme"],
): SiteTemplate => ({ id, name, layout, family, animated, description, theme });

export const SITE_TEMPLATES: SiteTemplate[] = [
  // Editorial: giant grotesk type, rules, a moving ticker (the original look of this platform)
  t("editorial-blue", "Catalog Blue", "editorial", "Editorial", true, "Huge headline, catalog grid lines, and a scrolling blue ticker.", { bg: "#f4f3ee", surface: "#ffffff", ink: "#0e0e0e", muted: "#5e5d58", accent: "#1f4bff", accent2: "#0e0e0e", line: "#0e0e0e", display: "archivo", body: "archivo", radius: 0, art: ["kitchen", "pastry", "cake"] }),
  t("editorial-red", "Catalog Red", "editorial", "Editorial", true, "The same catalog energy on cream paper with a tomato-red ticker.", { bg: "#efe9dc", surface: "#f8f4ea", ink: "#1b1712", muted: "#6a6152", accent: "#d93a1f", accent2: "#1b1712", line: "#1b1712", display: "archivo", body: "inter", radius: 0, art: ["desert", "kitchen", "cake"] }),
  t("editorial-mono", "Catalog Night", "editorial", "Editorial", true, "Black page, white rules, and an acid-green ticker.", { bg: "#0c0c0c", surface: "#161616", ink: "#f2f2ee", muted: "#9a9a92", accent: "#c6ff3d", accent2: "#f2f2ee", line: "#f2f2ee", display: "archivo", body: "inter", radius: 0, art: ["city", "aurora", "cake"] }),

  // Magazine: serif masthead, columns, drop cap
  t("magazine-kinfolk", "Slow Living", "magazine", "Editorial", false, "A quiet lifestyle-magazine layout: serif masthead, drop cap, and lots of breathing room.", { bg: "#f3eee6", surface: "#fbf8f3", ink: "#2a2520", muted: "#7b7168", accent: "#8a6a4a", accent2: "#c9b8a0", line: "#d8ccbc", display: "cormorant", body: "inter", radius: 0, art: ["kitchen", "forest", "cake"] }),
  t("magazine-vogue", "Cover Story", "magazine", "Editorial", false, "High-contrast fashion-magazine cover with a big serif masthead.", { bg: "#ffffff", surface: "#f4f4f4", ink: "#0a0a0a", muted: "#6b6b6b", accent: "#b0122b", accent2: "#0a0a0a", line: "#0a0a0a", display: "playfair", body: "inter", radius: 0, art: ["ocean", "city", "cake"] }),

  // Swiss: strict grid, numbered sections, one primary color
  t("swiss-red", "Swiss Grid", "swiss", "Minimal & refined", false, "International Typographic Style: strict grid, numbers, one red.", { bg: "#ffffff", surface: "#f2f2f2", ink: "#111111", muted: "#6e6e6e", accent: "#e30613", accent2: "#111111", line: "#111111", display: "inter", body: "inter", radius: 0, art: ["desert", "kitchen", "cake"] }),
  t("swiss-blue", "Bauhaus", "swiss", "Bold", false, "Primary colors and geometric blocks, after the Bauhaus posters.", { bg: "#f1ece1", surface: "#ffffff", ink: "#161616", muted: "#5f5a50", accent: "#1d4ed8", accent2: "#f5c400", line: "#161616", display: "space", body: "inter", radius: 0, art: ["hills", "ocean", "cake"] }),

  // Bento: modular cards of different sizes
  t("bento-light", "Bento", "bento", "Minimal & refined", true, "Everything in tidy rounded tiles, like a product launch page.", { bg: "#f5f5f7", surface: "#ffffff", ink: "#1d1d1f", muted: "#6e6e73", accent: "#0071e3", accent2: "#ff9f0a", line: "#e3e3e8", display: "inter", body: "inter", radius: 24, art: ["kitchen", "pastry", "ocean"] }),
  t("bento-dark", "Bento Night", "bento", "Bold", true, "Dark tiles with neon accents and glowing edges.", { bg: "#0a0a0f", surface: "#15151d", ink: "#f4f4f8", muted: "#8c8ca0", accent: "#7c5cff", accent2: "#22d3ee", line: "#26263a", display: "space", body: "inter", radius: 22, art: ["aurora", "city", "mesh"] }),
  t("bento-pastel", "Bento Candy", "bento", "Playful", true, "Soft pastel tiles with rounded type, friendly and light.", { bg: "#fff7f0", surface: "#ffffff", ink: "#2d2433", muted: "#7d6f85", accent: "#ff7aa8", accent2: "#7ad7c2", line: "#f1e4ec", display: "bricolage", body: "bricolage", radius: 28, art: ["mesh", "kitchen", "cake"] }),

  // Brutal: thick borders, offset shadows, loud
  t("brutal-yellow", "Neo-Brutal", "brutal", "Bold", false, "Thick black outlines, hard shadows, and a sunny yellow page.", { bg: "#fde047", surface: "#ffffff", ink: "#000000", muted: "#3f3f3f", accent: "#ff5ca8", accent2: "#38bdf8", line: "#000000", display: "bricolage", body: "space", radius: 10, art: ["kitchen", "pastry", "cake"] }),
  t("brutal-raw", "Raw HTML", "brutal", "Bold", false, "Deliberately plain: system type, underlined links, a stark grid.", { bg: "#ffffff", surface: "#f0f0f0", ink: "#000000", muted: "#444444", accent: "#0000ee", accent2: "#ff0000", line: "#000000", display: "spacemono", body: "spacemono", radius: 0, art: ["city", "forest", "cake"] }),

  // Glass: blurred color blobs behind frosted panels
  t("glass-aurora", "Aurora Glass", "glass", "Animated", true, "Frosted glass panels floating over slow-moving northern lights.", { bg: "#070b17", surface: "rgba(255,255,255,.08)", ink: "#f1f4ff", muted: "#a7b0cf", accent: "#5ef2c3", accent2: "#8b7bff", line: "rgba(255,255,255,.18)", display: "syne", body: "inter", radius: 22, art: ["aurora", "city", "ocean"] }),
  t("glass-sunset", "Sunset Glass", "glass", "Animated", true, "Warm peach and pink gradients behind soft frosted cards.", { bg: "#ffe9dd", surface: "rgba(255,255,255,.45)", ink: "#3b1f2b", muted: "#7f5b67", accent: "#ff6b6b", accent2: "#ffb86b", line: "rgba(255,255,255,.7)", display: "bricolage", body: "inter", radius: 26, art: ["hills", "mesh", "ocean"] }),

  // Photo hero: full-bleed photo behind the headline (like the Halle Foundation app)
  t("photo-forest", "Full-Bleed Forest", "photohero", "Photo-first", true, "Your best photo fills the screen; the headline sits right on it.", { bg: "#0f1a14", surface: "#16241c", ink: "#eef3ee", muted: "#a8b8ad", accent: "#c9e4a5", accent2: "#eef3ee", line: "#2a3d31", display: "instrument", body: "inter", radius: 4, art: ["forest", "pastry", "cake"] }),
  t("photo-ocean", "Full-Bleed Coast", "photohero", "Photo-first", true, "A big dusk-ocean photo with clean white type and a slow zoom.", { bg: "#0d1426", surface: "#141d33", ink: "#f3f1ee", muted: "#a3a9bd", accent: "#ffcf99", accent2: "#f3f1ee", line: "#26304a", display: "playfair", body: "inter", radius: 4, art: ["ocean", "city", "cake"] }),
  t("photo-desert", "Full-Bleed Canyon", "photohero", "Photo-first", true, "Warm terracotta photo hero with a bold condensed headline.", { bg: "#2a1810", surface: "#3a2318", ink: "#fbefe3", muted: "#d6b9a0", accent: "#ffb27a", accent2: "#fbefe3", line: "#553425", display: "bebas", body: "inter", radius: 0, art: ["desert", "pastry", "cake"] }),

  // Split panel: a fixed photo half and a scrolling text half
  t("split-cream", "Split Screen", "splitpanel", "Photo-first", false, "Photo pinned on one side, story scrolling on the other.", { bg: "#f2ede4", surface: "#ffffff", ink: "#22201c", muted: "#6f685d", accent: "#b04a2e", accent2: "#22201c", line: "#dcd2c2", display: "dmserif", body: "inter", radius: 0, art: ["kitchen", "pastry", "forest"] }),
  t("split-night", "Split Night", "splitpanel", "Photo-first", false, "Dark split layout with a city-at-night photo and gold accents.", { bg: "#0e0f14", surface: "#171922", ink: "#ecebe6", muted: "#9b9aa3", accent: "#d6b36a", accent2: "#ecebe6", line: "#272a36", display: "playfair", body: "inter", radius: 0, art: ["city", "aurora", "ocean"] }),

  // Warm: rounded, cream, serif, family feel
  t("warm-hearth", "Hearth", "warm", "Warm & personal", false, "Cream paper, terracotta, soft serif. Feels like a handwritten welcome.", { bg: "#faf6ef", surface: "#f1e8dc", ink: "#2b2420", muted: "#6f655c", accent: "#b4532a", accent2: "#e9c9a6", line: "#e2d7c8", display: "fraunces", body: "inter", radius: 24, art: ["kitchen", "pastry", "cake"] }),
  t("warm-garden", "Garden", "warm", "Warm & personal", false, "Sage greens and linen, calm and friendly, for families and makers.", { bg: "#f4f3ec", surface: "#e5eadc", ink: "#24302a", muted: "#64705f", accent: "#5f7f52", accent2: "#d9c9a3", line: "#d6dccb", display: "fraunces", body: "inter", radius: 28, art: ["forest", "kitchen", "cake"] }),
  t("warm-honey", "Honey", "warm", "Warm & personal", false, "Golden yellow and deep brown with rounded, cheerful headings.", { bg: "#fff8e8", surface: "#ffeec2", ink: "#3a2a12", muted: "#7a6545", accent: "#d98e04", accent2: "#3a2a12", line: "#f0dfb5", display: "bricolage", body: "inter", radius: 30, art: ["hills", "kitchen", "cake"] }),

  // Kinetic: giant moving type
  t("kinetic-black", "Kinetic", "kinetic", "Animated", true, "Huge marquee type that never stops moving, with words that swap.", { bg: "#0b0b0b", surface: "#151515", ink: "#f5f5f0", muted: "#8f8f88", accent: "#ff4d00", accent2: "#f5f5f0", line: "#2a2a2a", display: "anton", body: "inter", radius: 0, art: ["city", "kitchen", "cake"] }),
  t("kinetic-lime", "Kinetic Lime", "kinetic", "Animated", true, "Moving condensed type on electric lime, loud and confident.", { bg: "#d4ff3f", surface: "#e7ff95", ink: "#0d0d0d", muted: "#3a3f22", accent: "#0d0d0d", accent2: "#5b21b6", line: "#0d0d0d", display: "bebas", body: "space", radius: 0, art: ["hills", "kitchen", "mesh"] }),

  // Horizontal: sideways-scrolling panels
  t("horizontal-gallery", "Gallery Walk", "horizontal", "Photo-first", true, "Panels you scroll sideways, like walking through a gallery.", { bg: "#efede8", surface: "#ffffff", ink: "#1a1a1a", muted: "#6b6964", accent: "#2f5d50", accent2: "#1a1a1a", line: "#d8d4cb", display: "instrument", body: "inter", radius: 6, art: ["hills", "kitchen", "forest", "desert"] }),
  t("horizontal-film", "Film Strip", "horizontal", "Animated", true, "Dark sideways reel of big photos with sprocket-hole edges.", { bg: "#111111", surface: "#1b1b1b", ink: "#f0ede6", muted: "#9b978e", accent: "#ffcc4d", accent2: "#f0ede6", line: "#333333", display: "bebas", body: "inter", radius: 2, art: ["ocean", "city", "cake", "forest"] }),

  // Terminal: monospace, engineering feel (like the Wire Lion site)
  t("terminal-green", "Terminal", "terminal", "Retro", true, "Green-on-black command line with a typing cursor.", { bg: "#050805", surface: "#0b120b", ink: "#b6ffb0", muted: "#5f9b5a", accent: "#3dff7a", accent2: "#ffd84d", line: "#1d3a1d", display: "jetbrains", body: "jetbrains", radius: 0, art: ["city", "aurora", "forest"] }),
  t("terminal-blueprint", "Blueprint", "terminal", "Retro", true, "Engineering blueprint: white lines and mono type on a grid of blue.", { bg: "#0f3c8a", surface: "#13469e", ink: "#eaf2ff", muted: "#a9c3f0", accent: "#ffffff", accent2: "#ffd84d", line: "rgba(234,242,255,.35)", display: "spacemono", body: "spacemono", radius: 0, art: ["city", "pastry", "cake"] }),

  // Y2K: chrome, pixels, windows
  t("y2k-chrome", "Y2K Chrome", "y2k", "Retro", true, "Chrome gradients, twinkling stars, and bubbly early-2000s energy.", { bg: "#0b0820", surface: "#1a1440", ink: "#f5f0ff", muted: "#b6a9e6", accent: "#ff5ee8", accent2: "#5ef0ff", line: "#3b2f7a", display: "syne", body: "space", radius: 18, art: ["aurora", "mesh", "city"] }),
  t("y2k-desktop", "Desktop 98", "y2k", "Retro", true, "Gray windows, title bars, and a pixel font, like an old desktop.", { bg: "#008080", surface: "#c0c0c0", ink: "#000000", muted: "#3c3c3c", accent: "#000080", accent2: "#ffffff", line: "#808080", display: "vt323", body: "spacemono", radius: 0, art: ["hills", "kitchen", "ocean"] }),

  // Memphis: 80s shapes and squiggles
  t("memphis", "Memphis", "memphis", "Playful", true, "Bright 80s shapes, dots, and squiggles that drift around.", { bg: "#fff4e6", surface: "#ffffff", ink: "#1e1b3a", muted: "#5d5a7a", accent: "#ff4f79", accent2: "#2ec4b6", line: "#1e1b3a", display: "bricolage", body: "space", radius: 14, art: ["mesh", "kitchen", "cake"] }),

  // Art deco: symmetric gold lines
  t("deco-noir", "Deco Noir", "deco", "Minimal & refined", true, "1920s glamour: black, gold fan lines, and tall elegant type.", { bg: "#0d0d0d", surface: "#151515", ink: "#efe6cf", muted: "#a99f86", accent: "#c9a24b", accent2: "#efe6cf", line: "#c9a24b", display: "poiret", body: "cormorant", radius: 0, art: ["city", "ocean", "cake"] }),
  t("deco-emerald", "Deco Emerald", "deco", "Minimal & refined", true, "Deep emerald and brass with stepped frames and sunbursts.", { bg: "#0b2a22", surface: "#0f3529", ink: "#f2ead3", muted: "#b5b08e", accent: "#d4af61", accent2: "#f2ead3", line: "#d4af61", display: "poiret", body: "cormorant", radius: 0, art: ["forest", "ocean", "city"] }),

  // Organic: blobs and earthy color
  t("organic-clay", "Organic Clay", "organic", "Warm & personal", true, "Flowing blob shapes in clay and sand that gently morph.", { bg: "#f6ede3", surface: "#ecdccb", ink: "#3b2a20", muted: "#80695a", accent: "#c2673f", accent2: "#8a9b6e", line: "#e1cfbd", display: "fraunces", body: "inter", radius: 40, art: ["desert", "kitchen", "cake"] }),
  t("organic-moss", "Organic Moss", "organic", "Warm & personal", true, "Mossy greens and rounded blobs, calm and natural.", { bg: "#eef1e6", surface: "#dfe6cf", ink: "#1f2b1f", muted: "#5e6d58", accent: "#4f7a3a", accent2: "#c7a46b", line: "#d3dbc2", display: "fraunces", body: "inter", radius: 40, art: ["forest", "pastry", "cake"] }),

  // Minimal: huge whitespace, single column
  t("minimal-white", "Whitespace", "minimal", "Minimal & refined", false, "Almost nothing on the page. Small type, big margins, total calm.", { bg: "#ffffff", surface: "#f7f7f7", ink: "#111111", muted: "#8a8a8a", accent: "#111111", accent2: "#111111", line: "#ebebeb", display: "inter", body: "inter", radius: 0, art: ["hills", "kitchen", "ocean"] }),
  t("minimal-ink", "Ink", "minimal", "Minimal & refined", false, "The same restraint in black, with one soft serif headline.", { bg: "#101010", surface: "#181818", ink: "#e9e7e2", muted: "#7d7b76", accent: "#e9e7e2", accent2: "#e9e7e2", line: "#262626", display: "instrument", body: "inter", radius: 0, art: ["ocean", "city", "forest"] }),

  // Clay: puffy 3D pastel
  t("clay-pastel", "Claymorphism", "clay", "Playful", true, "Puffy, squishy cards that look like soft clay toys.", { bg: "#eef0ff", surface: "#f8f8ff", ink: "#2b2d55", muted: "#6f72a3", accent: "#7b6cff", accent2: "#ff9ec4", line: "#dfe1ff", display: "bricolage", body: "bricolage", radius: 32, art: ["mesh", "pastry", "cake"] }),

  // Collage: maximalist scrapbook
  t("collage-scrapbook", "Scrapbook", "collage", "Playful", true, "Tilted photos, tape, stickers, and handwritten notes. Full of life.", { bg: "#f7efe2", surface: "#fffaf0", ink: "#2a2118", muted: "#6c5d4b", accent: "#e4572e", accent2: "#3c91e6", line: "#2a2118", display: "caveat", body: "inter", radius: 4, art: ["kitchen", "pastry", "forest", "ocean"] }),
  t("collage-zine", "Photocopy Zine", "collage", "Bold", true, "Black-and-white punk zine: cut-out type, grain, one red.", { bg: "#efefef", surface: "#ffffff", ink: "#0c0c0c", muted: "#4a4a4a", accent: "#e10600", accent2: "#0c0c0c", line: "#0c0c0c", display: "anton", body: "spacemono", radius: 0, art: ["city", "pastry", "forest", "ocean"] }),

  // Luxe: refined serif and gold
  t("luxe-noir", "Luxe Noir", "luxe", "Minimal & refined", true, "Dark, spacious, and quietly expensive. Thin serif, gold hairlines.", { bg: "#0b0a09", surface: "#141210", ink: "#ece4d6", muted: "#958b7c", accent: "#c8a96a", accent2: "#ece4d6", line: "#2a2621", display: "cormorant", body: "inter", radius: 0, art: ["ocean", "city", "cake"] }),
  t("luxe-ivory", "Luxe Ivory", "luxe", "Minimal & refined", true, "Ivory and charcoal with fine serif type, like a boutique hotel.", { bg: "#f8f4ec", surface: "#efe8dc", ink: "#24211d", muted: "#857c6f", accent: "#9c7b45", accent2: "#24211d", line: "#ddd3c3", display: "cormorant", body: "inter", radius: 0, art: ["hills", "kitchen", "forest"] }),

  // Stack: sticky cards that pile up as you scroll
  t("stack-story", "Story Stack", "stack", "Animated", true, "Sections stack on top of each other like cards as you scroll.", { bg: "#f1ede6", surface: "#ffffff", ink: "#1f1b17", muted: "#716a60", accent: "#ef6c33", accent2: "#3a6ea5", line: "#ddd5c8", display: "dmserif", body: "inter", radius: 28, art: ["kitchen", "pastry", "cake"] }),
  t("stack-neon", "Neon Stack", "stack", "Animated", true, "Stacking dark cards with bright neon edges.", { bg: "#060609", surface: "#111118", ink: "#f2f2f7", muted: "#8b8ba1", accent: "#00f0b5", accent2: "#ff3d81", line: "#24243a", display: "syne", body: "inter", radius: 28, art: ["aurora", "city", "mesh"] }),

  // Timeline: a family story through the years
  t("timeline-family", "Family Story", "timeline", "Warm & personal", true, "Your story year by year down a line, with photos along the way.", { bg: "#fbf7f1", surface: "#f2e9dd", ink: "#2c2620", muted: "#736a5f", accent: "#a5502f", accent2: "#5c7a63", line: "#d9cbb8", display: "fraunces", body: "inter", radius: 18, art: ["kitchen", "pastry", "forest"] }),
  t("timeline-heritage", "Heritage", "timeline", "Warm & personal", true, "Sepia tones and old-photo frames for businesses with history.", { bg: "#efe4cf", surface: "#e5d5b8", ink: "#3a2b1a", muted: "#7b6649", accent: "#8b4a1f", accent2: "#3a2b1a", line: "#c9b28c", display: "playfair", body: "cormorant", radius: 2, art: ["desert", "kitchen", "cake"] }),

  // Newspaper: broadsheet
  t("newspaper", "The Daily", "newspaper", "Editorial", false, "An old-fashioned front page: masthead, headlines, and columns.", { bg: "#f4f0e6", surface: "#fbf8f0", ink: "#151311", muted: "#5a554c", accent: "#151311", accent2: "#9b1c1c", line: "#151311", display: "playfair", body: "cormorant", radius: 0, art: ["kitchen", "city", "cake"] }),
];

export const FAMILIES: Family[] = ["Warm & personal", "Photo-first", "Editorial", "Minimal & refined", "Bold", "Animated", "Retro", "Playful"];

export const getSiteTemplate = (id: string) => SITE_TEMPLATES.find((x) => x.id === id) ?? null;

// The fictional business every preview shows.
export const SAMPLE = {
  name: "Marlowe Family Bakery",
  short: "Marlowe",
  tagline: "Bread, cakes, and Sunday mornings since 1998.",
  intro: "Three generations of Marlowes have baked in the same little shop on Main Street. Everything is made from scratch, every morning, by people who know your name.",
  story: [
    { year: "1998", title: "Grandma's recipe box", body: "Ruth Marlowe opens a six-table bakery with the recipes she'd been making at home for forty years." },
    { year: "2009", title: "The second oven", body: "Her son Dan takes over the mornings, adds sourdough, and the line starts reaching the corner." },
    { year: "2018", title: "Cakes for every celebration", body: "Granddaughter Ellie starts custom cakes. Weddings, birthdays, and one very large dinosaur." },
    { year: "Today", title: "Still family, still from scratch", body: "Same shop, same recipes, a few new ones. Come say hi." },
  ],
  services: [
    { title: "Fresh bread daily", body: "Sourdough, rye, and Grandma Ruth's honey wheat, out of the oven by 7 a.m." },
    { title: "Custom cakes", body: "Birthdays, weddings, and everything in between, designed with you." },
    { title: "Catering", body: "Breakfast trays and dessert tables for offices, schools, and parties." },
  ],
  quote: { text: "It's the only place in town where they remember my order and ask about my kids.", by: "Dana R., regular since 2004" },
  hours: ["Tue–Fri  7am – 3pm", "Sat  7am – 2pm", "Sun  8am – 12pm"],
  address: "214 Main Street, Colorado Springs",
  phone: "(719) 555-0142",
  email: "hello@marlowebakery.com",
  nav: ["Our story", "Menu", "Cakes", "Visit"],
  stats: [
    { n: "27", label: "years baking" },
    { n: "3", label: "generations" },
    { n: "40k", label: "loaves a year" },
  ],
} as const;

// Stand-in artwork (always available) and the stock photo shown in its place. Photos are free
// Unsplash images; if one fails to load, the artwork is shown instead.
const ART_FILE: Record<ArtKey, string> = { hills: "hills", ocean: "ocean", forest: "forest", desert: "desert", city: "city", mesh: "mesh", aurora: "aurora", kitchen: "kitchen", pastry: "kitchen", cake: "kitchen" };
const PHOTO: Record<ArtKey, string> = {
  kitchen: "1509440159596-0249088772ff", // fresh bread loaves
  pastry: "1555507036-ab1f4038808a", // croissants and pastries
  cake: "1578985545062-69928b1d9587", // layered cake
  hills: "1501785888041-af3ef285b470", // mountain lake at sunrise
  ocean: "1507525428034-b723cf961d3e", // beach and ocean
  forest: "1441974231531-c6227db76b6e", // sunlit forest
  desert: "1509316785289-025f5b846b35", // desert dunes
  city: "1477959858617-67f85cf4f1df", // city skyline at night
  mesh: "1557683316-973673baf926", // soft color gradient
  aurora: "1531366936337-7c912a4589a7", // northern lights
};
export const artUrl = (a: ArtKey) => `/templates/art/${ART_FILE[a]}.svg`;
export const photoUrl = (a: ArtKey, w = 1600) => `https://images.unsplash.com/photo-${PHOTO[a]}?auto=format&fit=crop&w=${w}&q=70`;
