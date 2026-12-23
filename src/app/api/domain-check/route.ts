// TEMPORARY (preview only): checks the Vercel domain search response parses. Remove before merging.
import { searchDomains } from "@/lib/domains";

export async function GET() {
  try {
    return Response.json(await searchDomains(["riverafamilyplumbing.com", "riverafamily.studio", "google.com"]));
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500 });
  }
}
