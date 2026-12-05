import Link from "next/link";
import { redirect } from "next/navigation";
import { TemplateGallery } from "@/components/portal/TemplateGallery";
import { portalViewer } from "@/lib/portal";
import { SITE_TEMPLATES } from "@/lib/site-templates";
import "@/components/landing/brandit.css";

export const metadata = { title: "Website styles · BRANDIT", robots: { index: false, follow: false } };

// Every website starting point. With ?project=ID, hearts save to that project.
export default async function TemplatesPage({ searchParams }: PageProps<"/portal/templates">) {
  const v = await portalViewer();
  if (!v) redirect("/");
  const { project } = await searchParams;
  const p = typeof project === "string" ? v.projects.find((x) => x.id === project) : v.projects.length === 1 ? v.projects[0] : undefined;
  return (
    <div className="bi flex flex-col gap-8">
      <header className="max-w-3xl">
        {p && (
          <Link href={`/portal/${p.id}`} className="text-sm text-muted hover:text-ink">
            ← Back to my project
          </Link>
        )}
        <p className="bi-eyebrow mt-4">Website styles</p>
        <h1 className="bi-h2 mt-3">{SITE_TEMPLATES.length} ways your site could look.</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">
          Each one is shown with a made-up family bakery so you can compare them side by side. Open any of them full size, and
          tap <b className="text-ink">♡ Pick</b> on the ones you like. They&apos;re just starting points: your site gets your
          photos, your words, and any mix of these we come up with together.
        </p>
      </header>
      <TemplateGallery projectId={p?.id ?? null} initialPicks={p?.templatePicks ?? []} />
    </div>
  );
}
