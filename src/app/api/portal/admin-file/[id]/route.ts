import { get } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { db, hasDatabase } from "@/db";
import { adminFiles } from "@/db/schema";
import { portalViewer } from "@/lib/portal";
import { INLINE_TYPES } from "@/lib/portal-shared";

// Kaeden's own files (private and site library). Admins only. Photos and videos show inline;
// everything else downloads. ?download=1 always downloads.
export async function GET(req: Request, { params }: RouteContext<"/api/portal/admin-file/[id]">) {
  const { id } = await params;
  if (!hasDatabase() || !/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
  if (!(await portalViewer())?.isAdmin) return new Response("Not found", { status: 404 });
  const [f] = await db().select().from(adminFiles).where(eq(adminFiles.id, id)).limit(1);
  if (!f) return new Response("Not found", { status: 404 });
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
