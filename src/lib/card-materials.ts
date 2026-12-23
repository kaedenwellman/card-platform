// Card stocks clients can choose in the portal. EXAMPLE PRICES ONLY until a print partner is
// picked (see the printer research in CLAUDE.md): replace with real costs + margin then.
// Prices are what the client pays, in USD, per order of that many cards (both sides printed,
// shipped). null means not offered at that quantity.

export const QUANTITIES = [100, 250, 500, 1000] as const;
export type Quantity = (typeof QUANTITIES)[number];

export type Material = {
  id: string;
  name: string;
  detail: string;
  finish: "matte" | "thick" | "soft" | "cotton" | "kraft" | "linen" | "foil" | "clear" | "wood" | "metal";
  prices: Record<Quantity, number | null>;
};

const m = (x: Material) => x;

export const MATERIALS: Material[] = [
  m({ id: "matte", name: "Standard matte", detail: "14 pt smooth matte. The everyday card.", finish: "matte", prices: { 100: 19, 250: 29, 500: 39, 1000: 59 } }),
  m({ id: "thick", name: "Premium thick", detail: "32 pt, about twice as thick. Feels substantial.", finish: "thick", prices: { 100: 45, 250: 79, 500: 119, 1000: 189 } }),
  m({ id: "soft", name: "Soft-touch", detail: "Velvety laminate that feels like suede.", finish: "soft", prices: { 100: 39, 250: 65, 500: 99, 1000: 159 } }),
  m({ id: "cotton", name: "100% cotton", detail: "Soft, textured, great for letterpress looks.", finish: "cotton", prices: { 100: 49, 250: 89, 500: 139, 1000: 219 } }),
  m({ id: "kraft", name: "Recycled kraft", detail: "Brown, earthy, 100% recycled.", finish: "kraft", prices: { 100: 29, 250: 49, 500: 75, 1000: 115 } }),
  m({ id: "linen", name: "Linen texture", detail: "Fine woven texture you can feel.", finish: "linen", prices: { 100: 35, 250: 59, 500: 89, 1000: 139 } }),
  m({ id: "foil", name: "Gold or silver foil", detail: "Shiny metallic foil on your name or logo.", finish: "foil", prices: { 100: 69, 250: 119, 500: 179, 1000: 279 } }),
  m({ id: "clear", name: "Clear plastic", detail: "Frosted see-through plastic. Waterproof.", finish: "clear", prices: { 100: 79, 250: 139, 500: 219, 1000: 349 } }),
  m({ id: "bamboo", name: "Bamboo wood", detail: "Real thin wood, laser-engraved.", finish: "wood", prices: { 100: 119, 250: 229, 500: 399, 1000: null } }),
  m({ id: "metal", name: "Stainless metal", detail: "Etched steel. Unforgettable, and heavy.", finish: "metal", prices: { 100: 249, 250: 499, 500: 899, 1000: null } }),
];

export const getMaterial = (id: string | undefined) => MATERIALS.find((x) => x.id === id) ?? MATERIALS[0];
export const materialIds = MATERIALS.map((x) => x.id) as [string, ...string[]];
export const money = (n: number) => `$${n % 1 ? n.toFixed(2) : n.toFixed(0)}`;
