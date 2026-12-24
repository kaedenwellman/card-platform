"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { adminFiles, clientProjects, customCards, domainRequests, projectFiles, projectMessages } from "@/db/schema";
import { CORNERS, conceptIds, getConcept } from "./card-concepts";
import { QUANTITIES, materialIds } from "./card-materials";
import { attachDomain, buyDomain, candidates, isDomain, purchaseSetup, searchDomains, split, type DomainResult } from "./domains";
import { adminEmails, notifyPortal } from "./email";
import { accessibleProject, portalViewer } from "./portal";
import { CARD_IMAGE_TYPES, CUSTOM_PREFIX, MAX_PORTAL_FILE_BYTES, PORTAL_FILE_TYPES, STAGES, stageIds } from "./portal-shared";
import { SITE_TEMPLATES } from "./site-templates";

export type PortalState = { ok: boolean; error?: string; id?: string } | null;

const fail = (error: string): PortalState => ({ ok: false, error });
const projectPath = (id: string) => `/portal/${id}`;
const firstIssue = (e: z.ZodError) => e.issues[0]?.message ?? "Check the form.";

// ---------- Admin: create a project and update its status ----------

const NewProject = z.object({
  clientEmail: z.email("That email doesn't look right.").max(200),
  clientName: z.string().trim().max(120).default(""),
  businessName: z.string().trim().max(160).default(""),
});

export async function createProject(_prev: PortalState, form: FormData): Promise<PortalState> {
  const v = await portalViewer();
  if (!v?.isAdmin) return fail("Only admins can add projects.");
  const parsed = NewProject.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const p = parsed.data;
  const email = p.clientEmail.toLowerCase();
  const [row] = await db()
    .insert(clientProjects)
    .values({ clientEmail: email, clientName: p.clientName, businessName: p.businessName })
    .returning({ id: clientProjects.id });
  await notifyPortal(email, {
    heading: `Your project with BRANDIT is set up`,
    lines: [
      `Hi${p.clientName ? ` ${p.clientName.split(/\s+/)[0]}` : ""}, this is Kaeden.`,
      "I've set up a private page for your project. You can see where things stand, send me photos and videos, leave comments, play with business card designs, and browse website styles.",
      `Sign up or sign in with this email address (${email}) to open it.`,
    ],
    path: "/portal",
    linkLabel: "Open my project",
  });
  revalidatePath("/portal");
  return { ok: true, id: row.id };
}

const StatusUpdate = z.object({
  projectId: z.uuid(),
  stage: z.enum(stageIds),
  statusNote: z.string().trim().max(2000).default(""),
  siteUrl: z.union([z.url("Use a full link, starting with https://").max(400), z.literal("")]).default(""),
  vercelProject: z
    .string()
    .trim()
    .max(100)
    .regex(/^[\w.-]*$/, "Vercel project names only use letters, numbers, dots, dashes and underscores.")
    .default(""),
});

export async function updateStatus(_prev: PortalState, form: FormData): Promise<PortalState> {
  const parsed = StatusUpdate.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const s = parsed.data;
  const a = await accessibleProject(s.projectId);
  if (!a?.isAdmin) return fail("Only admins can change the status.");
  const changedStage = a.project.stage !== s.stage;
  await db()
    .update(clientProjects)
    .set({ stage: s.stage, statusNote: s.statusNote, siteUrl: s.siteUrl || null, vercelProject: s.vercelProject || null, updatedAt: new Date() })
    .where(eq(clientProjects.id, s.projectId));
  const stage = STAGES.find((x) => x.id === s.stage)!;
  await notifyPortal(a.project.clientEmail, {
    heading: changedStage ? `Your site is now in: ${stage.label}` : "An update on your site",
    lines: [s.statusNote || stage.blurb],
    path: projectPath(s.projectId),
    linkLabel: "See my project",
  });
  revalidatePath(projectPath(s.projectId));
  return { ok: true };
}

// ---------- Messages: comments and concerns (both sides) ----------

const NewMessage = z.object({
  projectId: z.uuid(),
  kind: z.enum(["comment", "concern"]),
  body: z.string().trim().min(1, "Write a message first.").max(4000, "Keep it under 4,000 characters."),
});

export async function postMessage(_prev: PortalState, form: FormData): Promise<PortalState> {
  const parsed = NewMessage.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const m = parsed.data;
  const a = await accessibleProject(m.projectId);
  if (!a) return fail("You can't post on this project.");
  await db().insert(projectMessages).values({ projectId: m.projectId, authorId: a.user.id, fromAdmin: a.isAdmin, kind: m.kind, body: m.body });
  await db().update(clientProjects).set({ updatedAt: new Date() }).where(eq(clientProjects.id, m.projectId));
  const who = a.project.businessName || a.project.clientName || a.project.clientEmail;
  if (a.isAdmin) {
    await notifyPortal(a.project.clientEmail, { heading: "Kaeden replied on your project", lines: [m.body], path: projectPath(m.projectId), linkLabel: "Reply" });
  } else {
    await notifyPortal(
      adminEmails(),
      { heading: `${m.kind === "concern" ? "Concern" : "Comment"} from ${who}`, lines: [m.body], path: projectPath(m.projectId), linkLabel: "Open project" },
      a.email,
    );
  }
  revalidatePath(projectPath(m.projectId));
  return { ok: true };
}

// ---------- Files: record an upload the browser finished, or delete one ----------

const NewFile = z.object({
  projectId: z.uuid(),
  pathname: z.string().max(300),
  fileName: z.string().trim().min(1).max(200),
  contentType: z.string().max(100),
  size: z.number().int().positive().max(MAX_PORTAL_FILE_BYTES),
});

export async function recordUploads(input: z.input<typeof NewFile>[]): Promise<PortalState> {
  if (!input.length) return { ok: true };
  const files = z.array(NewFile).max(50).safeParse(input);
  if (!files.success) return fail("Those files couldn't be saved.");
  const projectId = files.data[0].projectId;
  const a = await accessibleProject(projectId);
  if (!a) return fail("You can't upload to this project.");
  for (const f of files.data) {
    if (f.projectId !== projectId || !f.pathname.startsWith(`portal/${projectId}/`) || f.pathname.includes("..")) return fail("Invalid upload.");
    if (!PORTAL_FILE_TYPES.includes(f.contentType)) return fail(`${f.fileName}: that file type isn't supported.`);
  }
  await db()
    .insert(projectFiles)
    .values(files.data.map((f) => ({ projectId, uploadedBy: a.user.id, fromAdmin: a.isAdmin, pathname: f.pathname, fileName: f.fileName, contentType: f.contentType, size: f.size })));
  await db().update(clientProjects).set({ updatedAt: new Date() }).where(eq(clientProjects.id, projectId));
  if (a.isAdmin) {
    const n = files.data.length;
    await notifyPortal(a.project.clientEmail, { heading: `Kaeden shared ${n} file${n === 1 ? "" : "s"} with you`, lines: files.data.map((f) => f.fileName), path: projectPath(projectId), linkLabel: "See them" });
  } else {
    const who = a.project.businessName || a.project.clientName || a.project.clientEmail;
    const n = files.data.length;
    await notifyPortal(adminEmails(), { heading: `${who} uploaded ${n} file${n === 1 ? "" : "s"}`, lines: files.data.map((f) => f.fileName), path: projectPath(projectId), linkLabel: "See files" }, a.email);
  }
  revalidatePath(projectPath(projectId));
  return { ok: true };
}

export async function deleteFile(projectId: string, fileId: string): Promise<PortalState> {
  const a = await accessibleProject(projectId);
  if (!a) return fail("You can't change this project.");
  const [f] = await db().select().from(projectFiles).where(and(eq(projectFiles.id, fileId), eq(projectFiles.projectId, projectId))).limit(1);
  if (!f) return fail("That file is already gone.");
  if (!a.isAdmin && f.uploadedBy !== a.user.id) return fail("Only the person who uploaded a file can delete it.");
  await db().delete(projectFiles).where(eq(projectFiles.id, fileId));
  const { del } = await import("@vercel/blob");
  await del(f.pathname).catch((err) => console.error("Blob delete failed", err));
  revalidatePath(projectPath(projectId));
  return { ok: true };
}

// ---------- Picks: favorite website templates and a business card design ----------

const templateIds = new Set(SITE_TEMPLATES.map((t) => t.id));

export async function saveTemplatePicks(projectId: string, picks: string[]): Promise<PortalState> {
  const a = await accessibleProject(projectId);
  if (!a) return fail("You can't change this project.");
  const clean = [...new Set(picks)].filter((id) => templateIds.has(id)).slice(0, 12);
  await db().update(clientProjects).set({ templatePicks: clean, updatedAt: new Date() }).where(eq(clientProjects.id, projectId));
  revalidatePath(projectPath(projectId));
  return { ok: true };
}

const CardChoice = z.object({
  design: z.string().max(80), // a concept id, or "custom:<id>" for a design Kaeden made for this project
  name: z.string().trim().max(60),
  line: z.string().trim().max(80),
  phone: z.string().trim().max(40),
  email: z.string().trim().max(120),
  material: z.enum(materialIds),
  quantity: z.number().refine((q) => (QUANTITIES as readonly number[]).includes(q), "Pick a quantity."),
  corners: z.enum(CORNERS).default("square"),
});

export async function saveCardDesign(projectId: string, choice: z.input<typeof CardChoice>): Promise<PortalState> {
  const a = await accessibleProject(projectId);
  if (!a) return fail("You can't change this project.");
  const parsed = CardChoice.safeParse(choice);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  let designName: string;
  if (parsed.data.design.startsWith(CUSTOM_PREFIX)) {
    const cid = parsed.data.design.slice(CUSTOM_PREFIX.length);
    const ok = z.uuid().safeParse(cid).success;
    const [cc] = ok ? await db().select().from(customCards).where(and(eq(customCards.id, cid), eq(customCards.projectId, projectId))).limit(1) : [];
    if (!cc) return fail("That design isn't available anymore. Pick another one.");
    designName = cc.name;
  } else if ((conceptIds as readonly string[]).includes(parsed.data.design)) {
    designName = getConcept(parsed.data.design).name;
  } else {
    return fail("Pick a design.");
  }
  await db()
    .update(clientProjects)
    .set({ cardDesign: { ...parsed.data, designName }, updatedAt: new Date() })
    .where(eq(clientProjects.id, projectId));
  if (!a.isAdmin) {
    const who = a.project.businessName || a.project.clientName || a.project.clientEmail;
    const d = parsed.data;
    await notifyPortal(
      adminEmails(),
      { heading: `${who} saved a business card`, lines: [`Design: ${designName}, ${d.corners} corners`, `Material: ${d.material}, ${d.quantity} cards`], path: projectPath(projectId), linkLabel: "See it" },
      a.email,
    );
  }
  revalidatePath(projectPath(projectId));
  return { ok: true };
}

// ---------- Custom cards: a client's card idea, and designs Kaeden made for them ----------

const checkFiles = (projectId: string, files: z.infer<typeof NewFile>[], types: readonly string[]) => {
  for (const f of files) {
    if (f.projectId !== projectId || !f.pathname.startsWith(`portal/${projectId}/`) || f.pathname.includes("..")) return "Invalid upload.";
    if (!types.includes(f.contentType)) return `${f.fileName}: that file type isn't supported here.`;
  }
  return null;
};

// Client: "can you make a card with a fish on it?" Optional photos or sketches go into their
// dropbox; the idea itself is a "card" message, so it lands in the thread, the hub and Kaeden's email.
export async function sendCardIdea(projectId: string, body: string, input: z.input<typeof NewFile>[] = []): Promise<PortalState> {
  const a = await accessibleProject(projectId);
  if (!a) return fail("You can't post on this project.");
  const text = z.string().trim().min(1, "Describe the card you'd like first.").max(2000, "Keep it under 2,000 characters.").safeParse(body);
  if (!text.success) return fail(firstIssue(text.error));
  const files = z.array(NewFile).max(5, "Attach up to 5 files.").safeParse(input);
  if (!files.success) return fail(firstIssue(files.error));
  const bad = checkFiles(projectId, files.data, PORTAL_FILE_TYPES);
  if (bad) return fail(bad);
  if (files.data.length) {
    await db()
      .insert(projectFiles)
      .values(files.data.map((f) => ({ projectId, uploadedBy: a.user.id, fromAdmin: a.isAdmin, pathname: f.pathname, fileName: f.fileName, contentType: f.contentType, size: f.size })));
  }
  const attached = files.data.length ? `\n\nAttached: ${files.data.map((f) => f.fileName).join(", ")}` : "";
  await db().insert(projectMessages).values({ projectId, authorId: a.user.id, fromAdmin: a.isAdmin, kind: "card", body: text.data + attached });
  await db().update(clientProjects).set({ updatedAt: new Date() }).where(eq(clientProjects.id, projectId));
  const who = a.project.businessName || a.project.clientName || a.project.clientEmail;
  if (a.isAdmin) {
    await notifyPortal(a.project.clientEmail, { heading: "Kaeden noted a card idea", lines: [text.data], path: projectPath(projectId), linkLabel: "See it" });
  } else {
    await notifyPortal(adminEmails(), { heading: `Card idea from ${who}`, lines: [text.data + attached], path: projectPath(projectId), linkLabel: "Open project" }, a.email);
  }
  revalidatePath(projectPath(projectId));
  return { ok: true };
}

// Admin: add a card design made for this client (front image, optional back).
export async function addCustomCard(projectId: string, name: string, front: z.input<typeof NewFile>, back: z.input<typeof NewFile> | null): Promise<PortalState> {
  const a = await accessibleProject(projectId);
  if (!a?.isAdmin) return fail("Only Kaeden can add card designs.");
  const label = z.string().trim().min(1, "Give the design a name.").max(60, "Keep the name under 60 characters.").safeParse(name);
  if (!label.success) return fail(firstIssue(label.error));
  const files = z.array(NewFile).min(1).max(2).safeParse(back ? [front, back] : [front]);
  if (!files.success) return fail("Those images couldn't be saved.");
  const bad = checkFiles(projectId, files.data, CARD_IMAGE_TYPES);
  if (bad) return fail(bad + " Use a JPG, PNG or WebP image.");
  const rows = await db()
    .insert(projectFiles)
    .values(files.data.map((f) => ({ projectId, uploadedBy: a.user.id, fromAdmin: true, purpose: "card" as const, pathname: f.pathname, fileName: f.fileName, contentType: f.contentType, size: f.size })))
    .returning({ id: projectFiles.id });
  const [card] = await db()
    .insert(customCards)
    .values({ projectId, name: label.data, frontFileId: rows[0].id, backFileId: rows[1]?.id ?? null })
    .returning({ id: customCards.id });
  await db().update(clientProjects).set({ updatedAt: new Date() }).where(eq(clientProjects.id, projectId));
  await notifyPortal(a.project.clientEmail, {
    heading: "Kaeden made a business card design for you",
    lines: [`“${label.data}” is now the first design in your card picker. Spin it, pick your paper, and save it if you like it.`],
    path: projectPath(projectId),
    linkLabel: "See your card",
  });
  revalidatePath(projectPath(projectId));
  return { ok: true, id: card.id };
}

export async function deleteCustomCard(projectId: string, cardId: string): Promise<PortalState> {
  const a = await accessibleProject(projectId);
  if (!a?.isAdmin) return fail("Only Kaeden can remove card designs.");
  if (!z.uuid().safeParse(cardId).success) return fail("That design is already gone.");
  const [cc] = await db().select().from(customCards).where(and(eq(customCards.id, cardId), eq(customCards.projectId, projectId))).limit(1);
  if (!cc) return fail("That design is already gone.");
  const ids = [cc.frontFileId, cc.backFileId].filter((x): x is string => !!x);
  const files = await db().select().from(projectFiles).where(and(eq(projectFiles.projectId, projectId), inArray(projectFiles.id, ids)));
  await db().delete(customCards).where(eq(customCards.id, cardId));
  await db().delete(projectFiles).where(and(eq(projectFiles.projectId, projectId), inArray(projectFiles.id, ids)));
  const { del } = await import("@vercel/blob");
  await Promise.all(files.map((f) => del(f.pathname).catch((err) => console.error("Blob delete failed", err))));
  revalidatePath(projectPath(projectId));
  return { ok: true };
}

// ---------- Domains: search, request (client), approve or decline (admin) ----------

export type DomainOption = DomainResult & { covered: number; clientPays: number };

export async function searchDomainOptions(projectId: string, query: string): Promise<{ ok: true; results: DomainOption[] } | { ok: false; error: string }> {
  const a = await accessibleProject(projectId);
  if (!a) return { ok: false, error: "You can't search for this project." };
  const names = candidates(query.slice(0, 120), a.project.businessName, a.project.clientName);
  if (!names.length) return { ok: false, error: "Type a name, like yourbusiness or yourbusiness.com." };
  try {
    const found = await searchDomains(names);
    const results: DomainOption[] = found
      .filter((r) => r.available && r.price !== null && !r.premium)
      .map((r) => ({ ...r, ...split(r.price!) }))
      .sort((x, y) => x.clientPays - y.clientPays || x.price! - y.price! || x.domain.length - y.domain.length);
    // A full name they typed (yourname.com) always comes first: available, or marked taken.
    const exact = query.includes(".") ? found.find((r) => r.domain === names[0]) : undefined;
    if (exact) {
      const at = results.findIndex((r) => r.domain === exact.domain);
      if (at > 0) results.unshift(...results.splice(at, 1));
      else if (at < 0) results.unshift({ ...exact, covered: 0, clientPays: 0 });
    }
    return { ok: true, results };
  } catch (e) {
    console.error("Domain search failed", e);
    return { ok: false, error: "Domain search isn't responding right now. Try again in a minute." };
  }
}

export async function requestDomain(projectId: string, domain: string): Promise<PortalState> {
  const a = await accessibleProject(projectId);
  if (!a) return fail("You can't change this project.");
  const name = domain.trim().toLowerCase();
  if (!isDomain(name)) return fail("That doesn't look like a domain.");
  const [r] = await searchDomains([name]).catch(() => [] as DomainResult[]);
  if (!r?.available || r.price === null || r.premium) return fail(`${name} isn't available anymore. Pick another one.`);
  const { covered, clientPays } = split(r.price);
  const open = await db()
    .select()
    .from(domainRequests)
    .where(and(eq(domainRequests.projectId, projectId), eq(domainRequests.status, "requested")));
  if (open.some((x) => x.domain === name)) return fail("You've already asked for that one.");
  if (open.length >= 3) return fail("You have 3 requests waiting. Kaeden will get to them soon.");
  await db().insert(domainRequests).values({ projectId, domain: name, price: r.price, renewalPrice: r.renewalPrice, covered, clientPays });
  await db().update(clientProjects).set({ updatedAt: new Date() }).where(eq(clientProjects.id, projectId));
  if (!a.isAdmin) {
    const who = a.project.businessName || a.project.clientName || a.project.clientEmail;
    await notifyPortal(
      adminEmails(),
      {
        heading: `${who} wants ${name}`,
        lines: [
          `First year $${r.price.toFixed(2)}: BRANDIT covers $${covered.toFixed(2)}, client pays $${clientPays.toFixed(2)}.`,
          r.renewalPrice ? `Renews at $${r.renewalPrice.toFixed(2)}/year (client pays renewals).` : "",
        ].filter(Boolean),
        path: projectPath(projectId),
        linkLabel: "Approve or decline",
      },
      a.email,
    );
  }
  revalidatePath(projectPath(projectId));
  return { ok: true };
}

async function adminRequest(requestId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(requestId)) return null;
  const [r] = await db().select().from(domainRequests).where(eq(domainRequests.id, requestId)).limit(1);
  if (!r) return null;
  const a = await accessibleProject(r.projectId);
  return a?.isAdmin ? { r, a } : null;
}

export async function approveDomain(requestId: string): Promise<PortalState> {
  const x = await adminRequest(requestId);
  if (!x) return fail("Only admins can approve domains.");
  const { r, a } = x;
  if (r.status !== "requested" && r.status !== "failed") return fail("That request was already handled.");
  const setup = purchaseSetup();
  if (!setup.ok) return fail(`Buying domains needs ${setup.missing} set in Vercel first (see the setup notes).`);
  const [now] = await searchDomains([r.domain]).catch(() => [] as DomainResult[]);
  if (!now?.available || now.price === null) {
    await db().update(domainRequests).set({ status: "failed", note: "No longer available.", decidedAt: new Date() }).where(eq(domainRequests.id, r.id));
    revalidatePath(projectPath(r.projectId));
    return fail(`${r.domain} was taken since the request.`);
  }
  try {
    await buyDomain(r.domain, now.price);
  } catch (e) {
    const note = `Purchase failed: ${(e as Error).message}`.slice(0, 500);
    await db().update(domainRequests).set({ status: "failed", note, decidedAt: new Date() }).where(eq(domainRequests.id, r.id));
    revalidatePath(projectPath(r.projectId));
    return fail(note);
  }
  let attached = false;
  let attachNote = "";
  if (a.project.vercelProject) {
    try {
      await attachDomain(a.project.vercelProject, r.domain);
      attached = true;
    } catch (e) {
      attachNote = `Bought, but attaching to ${a.project.vercelProject} failed: ${(e as Error).message}`.slice(0, 400);
    }
  } else attachNote = "Bought. Set the client's Vercel project, then add the domain to it in Vercel.";
  const { covered, clientPays } = split(now.price);
  await db()
    .update(domainRequests)
    .set({ status: "purchased", price: now.price, covered, clientPays, note: attachNote, decidedAt: new Date() })
    .where(eq(domainRequests.id, r.id));
  await db()
    .update(clientProjects)
    .set({ domain: r.domain, ...(attached ? { siteUrl: `https://${r.domain}` } : {}), updatedAt: new Date() })
    .where(eq(clientProjects.id, r.projectId));
  await notifyPortal(a.project.clientEmail, {
    heading: `${r.domain} is yours`,
    lines: [
      attached ? `Your site will be live at ${r.domain} within a few minutes to an hour.` : `I bought ${r.domain} for you and I'm connecting it to your site now.`,
      clientPays > 0 ? `BRANDIT covered $${covered.toFixed(2)} of the first year. Your share is $${clientPays.toFixed(2)}; I'll send you an invoice.` : "The first year is fully covered.",
    ],
    path: projectPath(r.projectId),
    linkLabel: "See my project",
  });
  revalidatePath(projectPath(r.projectId));
  return attached ? { ok: true } : { ok: true, error: attachNote };
}

export async function declineDomain(requestId: string, note: string): Promise<PortalState> {
  const x = await adminRequest(requestId);
  if (!x) return fail("Only admins can decline domains.");
  const { r, a } = x;
  if (r.status !== "requested" && r.status !== "failed") return fail("That request was already handled.");
  const why = note.trim().slice(0, 500);
  await db().update(domainRequests).set({ status: "declined", note: why, decidedAt: new Date() }).where(eq(domainRequests.id, r.id));
  await notifyPortal(a.project.clientEmail, {
    heading: `About the domain ${r.domain}`,
    lines: [why || "Let's pick a different domain. Have a look at the other options in your portal, or tell me what you have in mind."],
    path: projectPath(r.projectId),
    linkLabel: "Pick another",
  });
  revalidatePath(projectPath(r.projectId));
  return { ok: true };
}

// ---------- Kaeden's own files: private (optionally tagged to a client) and site libraries ----------

const AdminFile = z.object({
  pathname: z.string().max(300),
  fileName: z.string().trim().min(1).max(200),
  contentType: z.string().max(120),
  size: z.number().int().positive().max(MAX_PORTAL_FILE_BYTES),
});

export async function recordAdminUploads(target: { kind: "private" | "site"; projectId: string | null }, input: z.input<typeof AdminFile>[]): Promise<PortalState> {
  const v = await portalViewer();
  if (!v?.isAdmin) return fail("Admins only.");
  if (target.kind !== "private" && target.kind !== "site") return fail("Pick where these go.");
  if (target.kind === "site" && !target.projectId) return fail("Pick a client for their site library.");
  if (target.projectId && !v.projects.some((p) => p.id === target.projectId)) return fail("That client doesn't exist.");
  const files = z.array(AdminFile).min(1).max(50).safeParse(input);
  if (!files.success) return fail("Those files couldn't be saved.");
  const prefix = target.projectId ? `admin/${target.projectId}/` : "admin/";
  for (const f of files.data) {
    const rest = f.pathname.slice(prefix.length);
    if (!f.pathname.startsWith(prefix) || rest.includes("/") || f.pathname.includes("..")) return fail("Invalid upload.");
    if (!PORTAL_FILE_TYPES.includes(f.contentType)) return fail(`${f.fileName}: that file type isn't supported.`);
  }
  await db()
    .insert(adminFiles)
    .values(files.data.map((f) => ({ projectId: target.projectId, kind: target.kind, pathname: f.pathname, fileName: f.fileName, contentType: f.contentType, size: f.size })));
  revalidatePath("/portal");
  if (target.projectId) revalidatePath(projectPath(target.projectId));
  return { ok: true };
}

export async function deleteAdminFile(fileId: string): Promise<PortalState> {
  const v = await portalViewer();
  if (!v?.isAdmin) return fail("Admins only.");
  if (!/^[0-9a-f-]{36}$/i.test(fileId)) return fail("That file is already gone.");
  const [f] = await db().select().from(adminFiles).where(eq(adminFiles.id, fileId)).limit(1);
  if (!f) return fail("That file is already gone.");
  await db().delete(adminFiles).where(eq(adminFiles.id, fileId));
  const { del } = await import("@vercel/blob");
  await del(f.pathname).catch((err) => console.error("Blob delete failed", err));
  revalidatePath("/portal");
  if (f.projectId) revalidatePath(projectPath(f.projectId));
  return { ok: true };
}
