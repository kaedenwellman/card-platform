import { get } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { db, hasDatabase } from "@/db";
import { projectFiles } from "@/db/schema";
import { accessibleProject } from "@/lib/portal";
import { INLINE_TYPES } from "@/lib/portal-shared";

// Streams a client-portal photo or video from the private Blob store, only to people on that
// project (the client and admins). ?download=1 saves it instead of showing it.
export async function GET(req: Request, { params }: RouteContext<"/api/portal/file/[id]">) {
  const { id } = await params;
  if (!hasDatabase() || !/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
  const [f] = await db().select().from(projectFiles).where(eq(projectFiles.id, id)).limit(1);
  if (!f || !(await accessibleProject(f.projectId))) return new Response("Not found", { status: 404 });
  const blob = await get(f.pathname, { access: "private" }).catch(() => null);
  if (!blob || blob.statusCode !== 200) return new Response("Not found", { status: 404 });
  const download = new URL(req.url).searchParams.has("download") || !INLINE_TYPES.includes(f.contentType);
  const name = f.fileName.replace(/[^\w.\- ]+/g, "_");
  return new Response(blob.stream, {
    headers: {
      "content-type": f.contentType,
      "content-length": String(f.size),
      "content-disposition": `${download ? "attachment" : "inline"}; filename="${name}"`,
      "cache-control": "private, max-age=3600",
      "x-content-type-options": "nosniff",
      "content-security-policy": "sandbox; default-src 'none'",
    },
  });
}
