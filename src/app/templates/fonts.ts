import { Anton, Bebas_Neue, Bricolage_Grotesque, Caveat, Cormorant_Garamond, DM_Serif_Display, Instrument_Serif, Inter, JetBrains_Mono, Playfair_Display, Poiret_One, Space_Grotesk, Space_Mono, Syne, VT323 } from "next/font/google";

// Fonts the website templates use (src/lib/site-templates.ts FontKey). Archivo and Fraunces come
// from the root layout. Not preloaded: each template page downloads only the ones it uses.
// next/font needs literal options here (no shared object spread).
const playfair = Playfair_Display({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "500", "700", "900"], style: ["normal", "italic"], variable: "--font-st-playfair" });
const dmserif = DM_Serif_Display({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-st-dmserif" });
const instrument = Instrument_Serif({ subsets: ["latin"], display: "swap", preload: false, weight: "400", style: ["normal", "italic"], variable: "--font-st-instrument" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], display: "swap", preload: false, weight: ["300", "400", "500", "600"], style: ["normal", "italic"], variable: "--font-st-cormorant" });
const inter = Inter({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-st-inter" });
const space = Space_Grotesk({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-st-space" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-st-bricolage" });
const syne = Syne({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-st-syne" });
const anton = Anton({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-st-anton" });
const bebas = Bebas_Neue({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-st-bebas" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-st-jetbrains" });
const spacemono = Space_Mono({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "700"], variable: "--font-st-spacemono" });
const caveat = Caveat({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-st-caveat" });
const vt323 = VT323({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-st-vt323" });
const poiret = Poiret_One({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--font-st-poiret" });

export const templateFontVars = [playfair, dmserif, instrument, cormorant, inter, space, bricolage, syne, anton, bebas, jetbrains, spacemono, caveat, vt323, poiret]
  .map((f) => f.variable)
  .join(" ");
