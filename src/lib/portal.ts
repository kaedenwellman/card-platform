import "server-only";
import { desc, eq } from "drizzle-orm";
import { db, hasDatabase } from "@/db";
import { clientProjects } from "@/db/schema";
import { adminEmails } from "./email";
import { ensureUser } from "./owner";

export type Project = typeof clientProjects.$inferSelect;

// Who is looking at the portal: their user row, whether they're an admin (ADMIN_EMAILS), and the
// projects they can see (admins see all; clients see the ones added for their email).
export async function portalViewer() {
  if (!hasDatabase()) return null;
  const user = await ensureUser();
  if (!user) return null;
  const email = user.email.toLowerCase();
  const isAdmin = adminEmails().includes(email);
  const projects = isAdmin
    ? await db().select().from(clientProjects).orderBy(desc(clientProjects.updatedAt))
    : email
      ? await db().select().from(clientProjects).where(eq(clientProjects.clientEmail, email)).orderBy(desc(clientProjects.updatedAt))
      : [];
  return { user, email, isAdmin, projects };
}

// The project, if the signed-in person may see it; otherwise null.
export async function accessibleProject(projectId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(projectId)) return null;
  const v = await portalViewer();
  if (!v) return null;
  const project = v.projects.find((p) => p.id === projectId);
  return project ? { ...v, project } : null;
}
