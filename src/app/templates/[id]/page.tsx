import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteTemplateView } from "@/components/site-templates/SiteTemplateView";
import { SITE_TEMPLATES, getSiteTemplate } from "@/lib/site-templates";
import { templateFontVars } from "../fonts";

// Full-page preview of one website template with the sample bakery. Public (no sign-in) so the
// portal can show it in a frame; never indexed.
export const metadata: Metadata = { title: "Template preview", robots: { index: false, follow: false } };

export function generateStaticParams() {
  return SITE_TEMPLATES.map((t) => ({ id: t.id }));
}

export default async function TemplatePreview({ params }: PageProps<"/templates/[id]">) {
  const { id } = await params;
  const t = getSiteTemplate(id);
  if (!t) notFound();
  return (
    <div className={templateFontVars}>
      <SiteTemplateView t={t} />
    </div>
  );
}
