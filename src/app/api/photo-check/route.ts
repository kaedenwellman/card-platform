// TEMPORARY (preview only): checks the template stock photos exist. Remove before merging.
import { photoUrl, type ArtKey } from "@/lib/site-templates";

export async function GET() {
  const keys: ArtKey[] = ["kitchen", "pastry", "cake", "hills", "ocean", "forest", "desert", "city", "mesh", "aurora"];
  const out = await Promise.all(
    keys.map(async (k) => {
      const r = await fetch(photoUrl(k, 200), { method: "GET" }).catch((e) => ({ status: String(e), headers: new Headers() }) as unknown as Response);
      return [k, r.status, r.headers.get("content-type")];
    }),
  );
  return Response.json(out);
}
