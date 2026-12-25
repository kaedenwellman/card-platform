import { and, asc, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { adminFiles, customCards, domainRequests, projectFiles, projectMessages } from "@/db/schema";
import { CardStudio, type CardChoice } from "@/components/portal/CardStudio";
import { DomainPanel } from "@/components/portal/DomainPanel";
import { FileDrop } from "@/components/portal/FileDrop";
import { DeleteAdminFileButton, DeleteFileButton, MessageForm, StatusForm } from "@/components/portal/forms";
import { FileTile } from "@/components/portal/FileTile";
import { PortalTour } from "@/components/portal/PortalTour";
import { SitePreview } from "@/components/portal/SitePreview";
import { qrSvg, siteOrigin } from "@/lib/card";
import { conceptIds, type Corners } from "@/lib/card-concepts";
import { QUANTITIES, materialIds, type Quantity } from "@/lib/card-materials";
import { DOMAIN_ALLOWANCE } from "@/lib/domains";
import { accessibleProject } from "@/lib/portal";
import { STAGES } from "@/lib/portal-shared";
import { getSiteTemplate } from "@/lib/site-templates";
import { templateFontVars } from "@/app/templates/fonts";
import "@/components/landing/brandit.css";

export const metadata = { title: "My project · BRANDIT", robots: { index: false, follow: false } };

const when = (d: Date) => d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const hostOf = (u: string | null) => {
  try {
    return u ? new URL(u).host : null;
  } catch {
    return null;
  }
};

function Section({ id, eyebrow, title, intro, children }: { id: string; eyebrow: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section id={id} data-tour={id} className="scroll-mt-6 border-t border-line pt-10">
      <p className="bi-eyebrow">{eyebrow}</p>
      <h2 className="mt-2 font-serif text-3xl">{title}</h2>
      {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

// One client project. The pipeline: Kaeden meets the client, builds a first draft, then the client
// reviews it here and leaves feedback.
// - Before a draft (no siteUrl): domain | business card, then "Pick a style you like" (clearly
//   ideas, not their site), comments, files.
// - Once a draft is shared: their site | comments side by side, then domain | card, files, styles.
// The progress bar is always last. Clients and admins see the same page; admins also get status
// and domain-approval controls and their own private files section.
export default async function ProjectPage({ params }: PageProps<"/portal/[id]">) {
  const { id } = await params;
  const a = await accessibleProject(id);
  if (!a) notFound();
  const { project: p, isAdmin } = a;

  const [files, messages, requests, mine, customs] = await Promise.all([
    db()
      .select()
      .from(projectFiles)
      .where(and(eq(projectFiles.projectId, id), eq(projectFiles.purpose, "dropbox")))
      .orderBy(desc(projectFiles.createdAt)),
    db().select().from(projectMessages).where(eq(projectMessages.projectId, id)).orderBy(asc(projectMessages.createdAt)),
    db().select().from(domainRequests).where(eq(domainRequests.projectId, id)).orderBy(desc(domainRequests.createdAt)),
    isAdmin ? db().select().from(adminFiles).where(eq(adminFiles.projectId, id)).orderBy(desc(adminFiles.createdAt)) : Promise.resolve([]),
    db().select().from(customCards).where(eq(customCards.projectId, id)).orderBy(desc(customCards.createdAt)),
  ]);
  // Designs Kaeden made for this client, newest first; their images are served by the file route.
  const custom = customs.map((x) => ({ id: x.id, name: x.name, front: `/api/portal/file/${x.frontFileId}`, back: x.backFileId ? `/api/portal/file/${x.backFileId}` : null }));
  const designIds = [...custom.map((x) => `custom:${x.id}`), ...conceptIds];
  const stageIndex = STAGES.findIndex((s) => s.id === p.stage);
  const stage = STAGES[stageIndex];
  const title = p.businessName || p.clientName || "Your project";

  const saved = p.cardDesign;
  const card: CardChoice = {
    design: saved && designIds.includes(saved.design) ? saved.design : (designIds[0] ?? conceptIds[0]),
    name: saved?.name ?? p.clientName,
    line: saved?.line ?? p.businessName,
    phone: saved?.phone ?? "",
    email: saved?.email ?? p.clientEmail,
    material: saved?.material && materialIds.includes(saved.material) ? saved.material : materialIds[0],
    quantity: (QUANTITIES as readonly number[]).includes(saved?.quantity ?? 0) ? (saved!.quantity as Quantity) : 250,
    corners: (saved?.corners === "rounded" ? "rounded" : "square") as Corners,
  };
  const qrTarget = p.siteUrl || siteOrigin();
  const picks = p.templatePicks.map(getSiteTemplate).filter((t) => t !== null);
  const currentDomain = p.domain ?? hostOf(p.siteUrl);
  const draftUrl = p.siteUrl;
  const qr = await qrSvg(qrTarget);

  // Domain (left third, stretched to the card's height) | business card (right two thirds)
  const domainAndCard = (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="relative min-w-0">
        <div className="lg:absolute lg:inset-0">
          <DomainPanel
            projectId={p.id}
            current={currentDomain}
            allowance={DOMAIN_ALLOWANCE}
            isAdmin={isAdmin}
            requests={requests.map((r) => ({
              id: r.id,
              domain: r.domain,
              price: r.price,
              covered: r.covered,
              clientPays: r.clientPays,
              renewalPrice: r.renewalPrice,
              status: r.status,
              note: r.note,
            }))}
          />
        </div>
      </div>
      <div className="min-w-0 lg:col-span-2">
        <CardStudio projectId={p.id} initial={card} qrSvg={qr} domain={hostOf(qrTarget) ?? "your-site.com"} custom={custom} isAdmin={isAdmin} notLive={p.stage !== "launched"} />
      </div>
    </div>
  );

  // Comments & suggestions. "compact" = the narrow column next to the site preview.
  const comments = (compact: boolean) => (
    <section id="messages" data-tour="messages" className={`flex min-w-0 scroll-mt-6 flex-col rounded-[24px] border border-line bg-white ${compact ? "p-5" : "p-6 sm:p-8"}`}>
      <p className="bi-eyebrow">Talk to me</p>
      <h2 className={`mt-2 font-serif ${compact ? "text-2xl" : "text-3xl"}`}>{compact ? "What should I change?" : "Comments & suggestions"}</h2>
      <p className="mt-2 max-w-2xl text-muted">
        {compact
          ? "Look through your site and tell me anything you'd like different. Every message comes straight to me, and I answer every one."
          : "Want something changed on your website or card? Put it here. Every message comes straight to me, and I answer every one."}
      </p>
      <div className={compact ? "mt-5 flex flex-1 flex-col gap-5" : "mt-6 grid gap-8 lg:grid-cols-[1.2fr_1fr]"}>
        <ol className={`flex flex-col gap-3 overflow-y-auto ${compact ? "max-h-[360px] min-h-[72px] lg:max-h-none lg:flex-1 lg:basis-0" : "max-h-[520px]"}`}>
          {messages.length === 0 && <li className="text-muted">No messages yet.</li>}
          {messages.map((m) => (
            <li key={m.id} className={`max-w-[92%] rounded-2xl p-4 ${m.fromAdmin ? "self-start bg-paper" : "self-end border border-line bg-white"}`}>
              <p className="text-xs text-muted">
                {m.fromAdmin ? "Kaeden" : isAdmin ? p.clientName || p.clientEmail : "You"} · {when(m.createdAt)}
                {m.kind === "concern" && <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-red-800">concern</span>}
                {m.kind === "card" && <span className="ml-2 rounded-full bg-[#fbf1ea] px-2 py-0.5 text-gold">card idea</span>}
              </p>
              <p className="mt-1 whitespace-pre-wrap">{m.body}</p>
            </li>
          ))}
        </ol>
        <MessageForm projectId={p.id} isAdmin={isAdmin} />
      </div>
    </section>
  );

  // Website styles. Before a draft this is the "pick a style" step, dashed so it never reads as
  // their actual site. After, it's a small record of where the design started.
  const styles = (
    <section id="styles" data-tour="styles" className={`scroll-mt-6 rounded-[24px] p-6 sm:p-8 ${draftUrl ? "bg-paper" : "border-2 border-dashed border-[#c9b8a3]"}`}>
      <p className="bi-eyebrow">{draftUrl ? "Where we started" : "While I build your first draft"}</p>
      <h2 className="mt-2 font-serif text-3xl">{draftUrl ? "Styles you liked" : "Pick a style you like"}</h2>
      <p className="mt-2 max-w-2xl text-muted">
        {draftUrl
          ? "The looks you picked at the start, if you ever want to try a different direction."
          : "Your website isn't built yet. Browse dozens of very different looks and heart the ones that feel like you. They're ideas for me to start from, not your site."}
      </p>
      {picks.length > 0 ? (
        <div className="mt-6 flex flex-wrap gap-2">
          {picks.map((t) => (
            <a key={t.id} href={`/templates/${t.id}`} target="_blank" rel="noopener" className="rounded-full border border-gold bg-white px-4 py-1.5 text-sm">
              ♥ {t.name}
            </a>
          ))}
        </div>
      ) : (
        <p className="mt-6 text-muted">{isAdmin ? "No picks yet." : "You haven't picked any yet."}</p>
      )}
      <Link href={`/portal/templates?project=${p.id}`} className="bi-btn mt-6">
        {picks.length > 0 ? "See more styles" : "Browse website styles"}
      </Link>
    </section>
  );

  return (
    <div className={`bi flex flex-col gap-12 ${templateFontVars}`}>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {isAdmin && (
            <Link href="/portal" className="text-sm text-muted hover:text-ink">
              ← All projects
            </Link>
          )}
          <p className="bi-eyebrow mt-3">{isAdmin ? p.clientEmail : "Your project with Kaeden"}</p>
          <h1 className="bi-h2 mt-3">{title}</h1>
          <p className="mt-2 text-muted">
            Now: <b className="text-ink">{stage.label}</b>
            {p.statusNote ? ` · ${p.statusNote}` : ""}
          </p>
        </div>
        <PortalTour storageKey={`brandit-tour-v1-${isAdmin ? "admin" : "client"}`} isAdmin={isAdmin} />
      </header>

      {draftUrl ? (
        <>
          {/* Their site | feedback */}
          <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
            <SitePreview url={draftUrl} label={currentDomain} />
            {comments(true)}
          </div>
          {domainAndCard}
        </>
      ) : (
        <>
          {domainAndCard}
          {styles}
          {comments(false)}
        </>
      )}

      {/* Files */}
      <Section id="files" eyebrow="Dropbox" title="Photos, videos & files" intro="Send me anything you'd like on your site: photos of you, your family, your work, your space, short videos, or your logo. Straight from your phone is fine. Files I share with you show up here too.">
        <FileDrop target={{ kind: "project", projectId: p.id }} label={isAdmin ? "Share files with this client" : "Drop photos, videos and files here"} />
        {files.length > 0 && (
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {files.map((f) => (
              <FileTile
                key={f.id}
                src={`/api/portal/file/${f.id}`}
                name={f.fileName}
                contentType={f.contentType}
                size={f.size}
                createdAt={f.createdAt}
                badge={f.fromAdmin ? "From Kaeden" : undefined}
                action={(isAdmin || f.uploadedBy === a.user.id) && <DeleteFileButton projectId={p.id} fileId={f.id} />}
              />
            ))}
          </ul>
        )}
      </Section>

      {/* Kaeden only: site image library + private files for this client */}
      {isAdmin && (
        <section className="rounded-[24px] border-2 border-dashed border-ink/30 p-6 sm:p-8">
          <p className="bi-eyebrow">Only you see this</p>
          <h2 className="mt-2 font-serif text-3xl">Your files for {title}</h2>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            {(["site", "private"] as const).map((kind) => {
              const list = mine.filter((f) => f.kind === kind);
              return (
                <div key={kind}>
                  <h3 className="font-serif text-xl">{kind === "site" ? "Site image library" : "Private files"}</h3>
                  <p className="mb-3 text-sm text-muted">{kind === "site" ? "Images and video you'll use on their website." : "Notes, contracts, exports. Never shown to the client."}</p>
                  <FileDrop target={{ kind, projectId: p.id }} label={kind === "site" ? "Add to site library" : "Add private files"} />
                  {list.length > 0 && (
                    <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {list.map((f) => (
                        <FileTile key={f.id} src={`/api/portal/admin-file/${f.id}`} name={f.fileName} contentType={f.contentType} size={f.size} createdAt={f.createdAt} action={<DeleteAdminFileButton fileId={f.id} />} />
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {draftUrl && styles}

      {/* Status */}
      <section id="status" data-tour="status" className="scroll-mt-6 rounded-[24px] bg-paper p-6 sm:p-10">
        <p className="bi-eyebrow">Where things stand</p>
        <h2 className="mt-2 font-serif text-3xl">{stage.label}</h2>
        <p className="mt-2 max-w-2xl text-lg text-muted">{p.statusNote || stage.blurb}</p>
        <ol className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-6" aria-label="Progress">
          {STAGES.map((s, i) => (
            <li key={s.id} aria-current={i === stageIndex ? "step" : undefined}>
              <div className={`h-2 rounded-full ${i <= stageIndex ? "bg-gold" : "bg-white"}`} />
              <p className={`mt-2 text-xs sm:text-sm ${i === stageIndex ? "font-semibold text-ink" : "text-muted"}`}>{s.label}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-muted">Last updated {when(p.updatedAt)}</p>
        {isAdmin && (
          <div className="mt-8 rounded-2xl bg-white p-5 sm:p-6">
            <p className="mb-4 font-semibold">Update status (admin)</p>
            <StatusForm projectId={p.id} stage={p.stage} note={p.statusNote} siteUrl={p.siteUrl} vercelProject={p.vercelProject} />
          </div>
        )}
      </section>
    </div>
  );
}
