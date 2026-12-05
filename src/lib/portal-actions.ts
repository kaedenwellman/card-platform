"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { clientProjects, projectFiles, projectMessages } from "@/db/schema";
import { cardTemplateIds, paletteIds } from "./design";
import { adminEmails, notifyPortal } from "./email";
import { accessibleProject, portalViewer } from "./portal";
import { MAX_PORTAL_FILE_BYTES, PORTAL_FILE_TYPES, STAGES, stageIds } from "./portal-shared";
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
    .set({ stage: s.stage, statusNote: s.statusNote, siteUrl: s.siteUrl || null, updatedAt: new Date() })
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
    if (!PORTAL_FILE_TYPES.includes(f.contentType)) return fail("Only photos and videos can be uploaded.");
  }
  await db()
    .insert(projectFiles)
    .values(files.data.map((f) => ({ projectId, uploadedBy: a.user.id, pathname: f.pathname, fileName: f.fileName, contentType: f.contentType, size: f.size })));
  await db().update(clientProjects).set({ updatedAt: new Date() }).where(eq(clientProjects.id, projectId));
  if (!a.isAdmin) {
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
  design: z.enum(cardTemplateIds),
  palette: z.enum(paletteIds),
  name: z.string().trim().max(60),
  line: z.string().trim().max(80),
  phone: z.string().trim().max(40),
  email: z.string().trim().max(120),
});

export async function saveCardDesign(projectId: string, choice: z.input<typeof CardChoice>): Promise<PortalState> {
  const a = await accessibleProject(projectId);
  if (!a) return fail("You can't change this project.");
  const parsed = CardChoice.safeParse(choice);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  await db().update(clientProjects).set({ cardDesign: parsed.data, updatedAt: new Date() }).where(eq(clientProjects.id, projectId));
  if (!a.isAdmin) {
    const who = a.project.businessName || a.project.clientName || a.project.clientEmail;
    await notifyPortal(adminEmails(), { heading: `${who} picked a business card design`, lines: [`${parsed.data.design} design, ${parsed.data.palette} colors`], path: projectPath(projectId), linkLabel: "See it" }, a.email);
  }
  revalidatePath(projectPath(projectId));
  return { ok: true };
}
