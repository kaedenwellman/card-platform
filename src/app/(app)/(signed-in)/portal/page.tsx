import { and, desc, eq, inArray } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { adminFiles, domainRequests, projectFiles, projectMessages } from "@/db/schema";
import { DomainRequestActions, UploadCenter } from "@/components/portal/AdminTools";
import { FileTile } from "@/components/portal/FileTile";
import { DeleteAdminFileButton, NewProjectForm } from "@/components/portal/forms";
import { getConcept } from "@/lib/card-concepts";
import { getMaterial } from "@/lib/card-materials";
import { portalViewer, type Project } from "@/lib/portal";
import { STAGES } from "@/lib/portal-shared";
import "@/components/landing/brandit.css";

export const metadata = { title: "My project · BRANDIT", robots: { index: false, follow: false } };

const day = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
const when = (d: Date) => d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const nameOf = (p: Pick<Project, "businessName" | "clientName" | "clientEmail">) => p.businessName || p.clientName || p.clientEmail;

// The portal's front door. Clients with one project go straight to it. Admins (ADMIN_EMAILS)
// get the hub: what needs them, every client at a glance, all comments and requests, and one
// place to upload anything.
export default async function PortalHome() {
  const v = await portalViewer();
  if (!v) redirect("/");
  if (!v.isAdmin) {
    if (v.projects.length === 1) redirect(`/portal/${v.projects[0].id}`);
    return <ClientHome email={v.email} firstName={v.user.firstName} projects={v.projects} />;
  }
  return <AdminHub projects={v.projects} firstName={v.user.firstName} />;
}

function ClientHome({ email, firstName, projects }: { email: string; firstName: string | null; projects: Project[] }) {
  return (
    <div className="bi flex flex-col gap-10">
      <header>
        <p className="bi-eyebrow">Client portal</p>
        <h1 className="bi-h2 mt-3">Welcome{firstName ? `, ${firstName}` : ""}.</h1>
      </header>
      {projects.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {projects.map((p) => (
            <li key={p.id}>
              <Link href={`/portal/${p.id}`} className="block rounded-2xl border border-line bg-white p-5 hover:border-gold">
                <p className="font-serif text-xl">{nameOf(p)}</p>
                <p className="text-sm text-muted">{STAGES.find((s) => s.id === p.stage)!.label}</p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <section className="max-w-2xl rounded-[24px] bg-paper p-6 sm:p-8">
          <h2 className="font-serif text-2xl">Your project isn&apos;t connected yet</h2>
          <p className="mt-2 text-muted">
            Projects show up here once Kaeden adds them for your email ({email}). If you signed up with a different email, or you
            haven&apos;t talked yet,{" "}
            <Link href="/#contact" className="text-gold underline underline-offset-4">
              send a message
            </Link>{" "}
            and he&apos;ll get you set up.
          </p>
          <p className="mt-4 text-muted">
            In the meantime,{" "}
            <Link href="/portal/templates" className="text-gold underline underline-offset-4">
              browse website styles
            </Link>{" "}
            to see what you like.
          </p>
        </section>
      )}
    </div>
  );
}

async function AdminHub({ projects, firstName }: { projects: Project[]; firstName: string | null }) {
  const ids = projects.map((p) => p.id);
  const none = ["00000000-0000-0000-0000-000000000000"];
  const [messages, requests, uploads, mine, fileRows] = await Promise.all([
    db().select().from(projectMessages).where(inArray(projectMessages.projectId, ids.length ? ids : none)).orderBy(desc(projectMessages.createdAt)).limit(200),
    db().select().from(domainRequests).where(inArray(domainRequests.projectId, ids.length ? ids : none)).orderBy(desc(domainRequests.createdAt)),
    db()
      .select()
      .from(projectFiles)
      .where(and(eq(projectFiles.fromAdmin, false), eq(projectFiles.purpose, "dropbox")))
      .orderBy(desc(projectFiles.createdAt))
      .limit(12),
    db().select().from(adminFiles).orderBy(desc(adminFiles.createdAt)).limit(60),
    db()
      .select({ projectId: projectFiles.projectId })
      .from(projectFiles)
      .where(and(inArray(projectFiles.projectId, ids.length ? ids : none), eq(projectFiles.purpose, "dropbox"))),
  ]);
  const byId = new Map(projects.map((p) => [p.id, p]));
  const project = (id: string | null) => (id ? byId.get(id) : undefined);

  // A thread needs a reply when its latest message came from the client.
  const latest = new Map<string, (typeof messages)[number]>();
  for (const m of messages) if (!latest.has(m.projectId)) latest.set(m.projectId, m);
  const needsReply = [...latest.values()].filter((m) => !m.fromAdmin);
  const openRequests = requests.filter((r) => r.status === "requested" || r.status === "failed");
  const fileCount = new Map<string, number>();
  for (const f of fileRows) fileCount.set(f.projectId, (fileCount.get(f.projectId) ?? 0) + 1);
  const live = projects.filter((p) => p.stage === "launched").length;

  return (
    <div className="bi flex flex-col gap-10">
      <header>
        <p className="bi-eyebrow">Your hub</p>
        <h1 className="bi-h2 mt-3">Hi{firstName ? ` ${firstName}` : ""}. Here&apos;s everything.</h1>
        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Clients", projects.length],
            ["Live sites", live],
            ["Waiting on your reply", needsReply.length],
            ["Domain requests", openRequests.length],
          ].map(([label, n]) => (
            <div key={label} className={`rounded-2xl p-4 ${typeof n === "number" && n > 0 && (label === "Waiting on your reply" || label === "Domain requests") ? "bg-[#fbf1ea] ring-1 ring-gold" : "bg-paper"}`}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="font-serif text-3xl">{n}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* Needs you */}
      {(needsReply.length > 0 || openRequests.length > 0) && (
        <section className="rounded-[24px] border border-gold bg-[#fbf1ea] p-6 sm:p-8">
          <h2 className="font-serif text-2xl">Needs you</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {openRequests.map((r) => {
              const p = project(r.projectId);
              return (
                <li key={r.id} className="flex flex-col gap-2 rounded-2xl bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-muted">
                      {p ? nameOf(p) : "Client"} wants a domain{r.status === "failed" ? " (last try failed)" : ""}
                    </p>
                    <p className="font-semibold">
                      {r.domain} · ${r.price.toFixed(2)} first year · you cover ${r.covered.toFixed(2)}, they pay ${r.clientPays.toFixed(2)}
                    </p>
                    {r.status === "failed" && r.note && <p className="text-sm text-red-700">{r.note}</p>}
                  </div>
                  <DomainRequestActions id={r.id} domain={r.domain} price={r.price} />
                </li>
              );
            })}
            {needsReply.map((m) => {
              const p = project(m.projectId);
              return (
                <li key={m.id} className="rounded-2xl bg-white p-4">
                  <p className="text-sm text-muted">
                    {p ? nameOf(p) : "Client"} · {when(m.createdAt)}
                    {m.kind === "concern" && <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-red-800">concern</span>}
                    {m.kind === "card" && <span className="ml-2 rounded-full bg-[#fbf1ea] px-2 py-0.5 text-gold">card idea</span>}
                  </p>
                  <p className="mt-1 line-clamp-3 whitespace-pre-wrap">{m.body}</p>
                  <Link href={`/portal/${m.projectId}#messages`} className="mt-2 inline-block text-sm text-gold underline underline-offset-4">
                    Reply →
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Every client */}
      <section>
        <h2 className="font-serif text-2xl">Your clients</h2>
        {projects.length === 0 ? (
          <p className="mt-2 text-muted">No clients yet. Add your first one below.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {projects.map((p) => {
              const stage = STAGES.find((s) => s.id === p.stage)!;
              const card = p.cardDesign;
              const reqs = openRequests.filter((r) => r.projectId === p.id).length;
              const reply = needsReply.some((m) => m.projectId === p.id);
              return (
                <li key={p.id} className="grid gap-3 rounded-2xl border border-line bg-white p-4 sm:p-5 lg:grid-cols-[1.4fr_1fr_1.2fr_1.2fr_auto] lg:items-center">
                  <div className="min-w-0">
                    <p className="truncate font-serif text-xl">{nameOf(p)}</p>
                    <p className="truncate text-sm text-muted">
                      {p.clientName ? `${p.clientName} · ` : ""}
                      {p.clientEmail}
                    </p>
                  </div>
                  <div className="text-sm">
                    <p className="font-semibold">{stage.label}</p>
                    <p className="text-muted">updated {day(p.updatedAt)}</p>
                  </div>
                  <div className="min-w-0 text-sm">
                    {p.siteUrl ? (
                      <a href={p.siteUrl} target="_blank" rel="noopener" className="block truncate text-gold underline underline-offset-4">
                        {p.domain ?? p.siteUrl.replace(/^https?:\/\//, "")} ↗
                      </a>
                    ) : (
                      <p className="text-muted">No site link yet</p>
                    )}
                    <p className="truncate text-muted">
                      {card ? `${card.designName ?? getConcept(card.design).name} · ${getMaterial(card.material).name}${card.quantity ? ` · ${card.quantity}` : ""}` : "No card saved"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    {reply && <span className="rounded-full bg-gold px-2.5 py-1 font-semibold text-white">needs reply</span>}
                    {reqs > 0 && <span className="rounded-full bg-gold px-2.5 py-1 font-semibold text-white">{reqs} domain</span>}
                    <span className="rounded-full bg-paper px-2.5 py-1">{fileCount.get(p.id) ?? 0} files</span>
                    <span className="rounded-full bg-paper px-2.5 py-1">{p.templatePicks.length} style picks</span>
                  </div>
                  <Link href={`/portal/${p.id}`} className="rounded-full bg-ink px-4 py-2 text-center text-sm font-semibold text-bg hover:bg-gold hover:text-white">
                    Open →
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Upload center */}
      <section className="rounded-[24px] bg-paper p-6 sm:p-8">
        <h2 className="font-serif text-2xl">Upload</h2>
        <p className="mt-1 mb-5 text-muted">Photos, videos, PDFs, logos, documents, up to 500 MB each.</p>
        <UploadCenter clients={projects.map((p) => ({ id: p.id, name: nameOf(p) }))} />
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* All comments */}
        <section>
          <h2 className="font-serif text-2xl">All comments & suggestions</h2>
          {messages.length === 0 ? (
            <p className="mt-2 text-muted">No messages yet.</p>
          ) : (
            <ol className="mt-4 flex max-h-[640px] flex-col gap-2 overflow-y-auto pr-1">
              {messages.slice(0, 60).map((m) => {
                const p = project(m.projectId);
                return (
                  <li key={m.id} className={`rounded-2xl p-3 ${m.fromAdmin ? "bg-paper" : "border border-line bg-white"}`}>
                    <p className="text-xs text-muted">
                      {m.fromAdmin ? "You" : "Client"} → {p ? nameOf(p) : "?"} · {when(m.createdAt)}
                      {m.kind === "concern" && <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-red-800">concern</span>}
                      {m.kind === "card" && <span className="ml-2 rounded-full bg-[#fbf1ea] px-2 py-0.5 text-gold">card idea</span>}
                    </p>
                    <p className="mt-1 line-clamp-4 whitespace-pre-wrap text-[15px]">{m.body}</p>
                    <Link href={`/portal/${m.projectId}#messages`} className="text-xs text-gold underline underline-offset-4">
                      Open thread
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* Domain request history */}
        <section>
          <h2 className="font-serif text-2xl">Domain requests</h2>
          {requests.length === 0 ? (
            <p className="mt-2 text-muted">No requests yet.</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2">
              {requests.slice(0, 40).map((r) => {
                const p = project(r.projectId);
                return (
                  <li key={r.id} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-3 text-sm">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{r.domain}</span>
                      <span className="text-muted">
                        {p ? nameOf(p) : "?"} · ${r.price.toFixed(2)} · {day(r.createdAt)}
                      </span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${r.status === "purchased" ? "bg-[#e5eadc] text-[#3f5a35]" : r.status === "requested" ? "bg-gold text-white" : "bg-paper text-muted"}`}>
                      {r.status === "purchased" ? "bought" : r.status === "requested" ? "waiting" : r.status}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Recent client uploads */}
      {uploads.length > 0 && (
        <section>
          <h2 className="font-serif text-2xl">Latest from clients</h2>
          <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {uploads.map((f) => (
              <FileTile key={f.id} src={`/api/portal/file/${f.id}`} name={f.fileName} contentType={f.contentType} size={f.size} createdAt={f.createdAt} badge={project(f.projectId) ? nameOf(project(f.projectId)!) : undefined} />
            ))}
          </ul>
        </section>
      )}

      {/* Kaeden's files */}
      {mine.length > 0 && (
        <section>
          <h2 className="font-serif text-2xl">Your files</h2>
          <p className="mt-1 text-muted">Private files and site libraries. Only you see these.</p>
          <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {mine.map((f) => {
              const p = project(f.projectId);
              return (
                <FileTile
                  key={f.id}
                  src={`/api/portal/admin-file/${f.id}`}
                  name={f.fileName}
                  contentType={f.contentType}
                  size={f.size}
                  createdAt={f.createdAt}
                  badge={`${f.kind === "site" ? "Site" : "Private"}${p ? ` · ${nameOf(p)}` : ""}`}
                  action={<DeleteAdminFileButton fileId={f.id} />}
                />
              );
            })}
          </ul>
        </section>
      )}

      {/* Add a client */}
      <section className="rounded-[24px] border border-line bg-white p-6 sm:p-8">
        <h2 className="font-serif text-2xl">Add a client</h2>
        <p className="mt-1 mb-5 text-muted">They get an email inviting them to sign up with that address. Their project appears as soon as they do.</p>
        <NewProjectForm />
      </section>
    </div>
  );
}
