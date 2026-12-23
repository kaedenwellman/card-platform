import "server-only";
import { z } from "zod";

// Domains for client sites, through the Vercel registrar.
// - Search (availability + prices) uses Vercel's public search endpoint: no token needed.
// - Buying needs VERCEL_TOKEN (an access token with access to the team), VERCEL_TEAM_ID, and
//   DOMAIN_REGISTRANT (JSON registrant contact, see CLAUDE.md). Attaching to a site uses the
//   same token.
// BRANDIT covers up to DOMAIN_ALLOWANCE of the first year; the client pays the rest and renewals.

export const DOMAIN_ALLOWANCE = 40;

const API = "https://api.vercel.com";
const TLDS = ["com", "co", "net", "org", "us", "site", "shop", "studio", "store", "online", "me", "pro", "biz", "info", "design", "services", "family", "io"];
const FILLER = new Set(["llc", "inc", "co", "company", "the", "and", "of"]);

export type DomainResult = { domain: string; available: boolean; price: number | null; renewalPrice: number | null; premium: boolean };

export const split = (price: number) => {
  const covered = Math.min(price, DOMAIN_ALLOWANCE);
  return { covered: round(covered), clientPays: round(Math.max(0, price - DOMAIN_ALLOWANCE)) };
};
const round = (n: number) => Math.round(n * 100) / 100;

const label = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .split(/[\s_-]+/)
    .filter((w) => w && !FILLER.has(w));

export const isDomain = (d: string) => /^(?=.{3,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(d);

// Candidate names from what the client typed, or from their business/personal name.
export function candidates(query: string, businessName: string, clientName: string): string[] {
  const q = query.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  const out: string[] = [];
  const add = (d: string) => isDomain(d) && !out.includes(d) && out.push(d);
  if (q.includes(".")) {
    add(q);
    const base = q.slice(0, q.indexOf(".")).replace(/[^a-z0-9-]/g, "");
    for (const t of TLDS) add(`${base}.${t}`);
    return out.slice(0, 60);
  }
  const bases: string[] = [];
  const pushBase = (words: string[]) => {
    const b = words.join("").slice(0, 40);
    if (b.length >= 2 && !bases.includes(b)) bases.push(b);
  };
  if (q) pushBase(label(q));
  else {
    const biz = label(businessName);
    const person = label(clientName);
    if (biz.length) {
      pushBase(biz);
      if (biz.length > 2) pushBase(biz.slice(0, 2));
      if (biz.length > 1) pushBase([biz[0]]);
    }
    if (person.length) pushBase(person);
  }
  for (const b of bases.slice(0, 3)) for (const t of TLDS) add(`${b}.${t}`);
  for (const b of bases.slice(0, 1)) for (const w of ["get", "the", "hello"]) add(`${w}${b}.com`);
  for (const b of bases.slice(0, 1)) for (const w of ["hq", "co"]) add(`${b}${w}.com`);
  return out.slice(0, 80);
}

const num = (v: unknown) => {
  const n = typeof v === "string" ? Number(v) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
};

// Availability and first-year/renewal prices, in input order. Vercel's public endpoint.
export async function searchDomains(domains: string[]): Promise<DomainResult[]> {
  if (!domains.length) return [];
  const res = await fetch(`${API}/v1/registrar/domains/search`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ domains: domains.slice(0, 200) }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Domain search failed (${res.status})`);
  const data = (await res.json()) as { results?: Record<string, unknown>[] };
  return (data.results ?? []).map((r) => ({
    domain: String(r.domain ?? ""),
    available: r.available === true || r.available === "true",
    price: num(r.price ?? r.purchasePrice),
    renewalPrice: num(r.renewalPrice),
    premium: r.premium === true || r.premium === "true",
  }));
}

// ---------- Buying and attaching (admin approval) ----------

const Registrant = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.email(),
  phone: z.string().regex(/^\+\d{8,15}$/, "phone must look like +17195550123"),
  address1: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  zip: z.string().min(1),
  country: z.string().length(2),
  companyName: z.string().min(1).optional(),
});

export function purchaseSetup(): { ok: true } | { ok: false; missing: string } {
  if (!process.env.VERCEL_TOKEN) return { ok: false, missing: "VERCEL_TOKEN" };
  if (!process.env.VERCEL_TEAM_ID) return { ok: false, missing: "VERCEL_TEAM_ID" };
  try {
    Registrant.parse(JSON.parse(process.env.DOMAIN_REGISTRANT ?? ""));
  } catch {
    return { ok: false, missing: "DOMAIN_REGISTRANT" };
  }
  return { ok: true };
}

async function vercel(path: string, body: unknown) {
  const sep = path.includes("?") ? "&" : "?";
  const res = await fetch(`${API}${path}${sep}teamId=${encodeURIComponent(process.env.VERCEL_TEAM_ID!)}`, {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.VERCEL_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) {
    let msg = text.slice(0, 300);
    try {
      const j = JSON.parse(text) as { error?: { message?: string } };
      msg = j.error?.message ?? msg;
    } catch {}
    throw new Error(msg || `Vercel returned ${res.status}`);
  }
  return text ? (JSON.parse(text) as unknown) : null;
}

// Buys one year (charged to the Vercel team's card). Auto-renew is on so the site never goes
// dark; renewals are billed to BRANDIT and passed on to the client.
export async function buyDomain(domain: string, expectedPrice: number) {
  const contactInformation = Registrant.parse(JSON.parse(process.env.DOMAIN_REGISTRANT!));
  await vercel(`/v1/registrar/domains/${encodeURIComponent(domain)}/buy`, {
    autoRenew: process.env.DOMAIN_AUTO_RENEW !== "false",
    years: 1,
    expectedPrice,
    contactInformation,
  });
}

// Points the domain at the client's site (a project in the same Vercel team).
export async function attachDomain(project: string, domain: string) {
  await vercel(`/v10/projects/${encodeURIComponent(project)}/domains`, { name: domain });
}
