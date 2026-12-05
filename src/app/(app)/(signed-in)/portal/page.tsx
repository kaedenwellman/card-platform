import Link from "next/link";
import { redirect } from "next/navigation";
import { NewProjectForm } from "@/components/portal/forms";
import { portalViewer } from "@/lib/portal";
import { STAGES } from "@/lib/portal-shared";
import "@/components/landing/brandit.css";

export const metadata = { title: "My project · BRANDIT", robots: { index: false, follow: false } };

const when = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

// The client portal's front door. Clients with one project go straight to it; admins see every
// project and can add new ones.
export default async function PortalHome() {
  const v = await portalViewer();
  if (!v) redirect("/");
  if (!v.isAdmin && v.projects.length === 1) redirect(`/portal/${v.projects[0].id}`);

  return (
    <div className="bi flex flex-col gap-10">
      <header>
        <p className="bi-eyebrow">{v.isAdmin ? "Admin" : "Client portal"}</p>
        <h1 className="bi-h2 mt-3">{v.isAdmin ? "Client projects" : `Welcome${v.user.firstName ? `, ${v.user.firstName}` : ""}.`}</h1>
      </header>

      {v.isAdmin && (
        <section className="rounded-[24px] bg-paper p-6 sm:p-8">
          <h2 className="font-serif text-2xl">Add a client</h2>
          <p className="mt-1 mb-5 text-muted">They get an email inviting them to sign up with that address. Their project appears as soon as they do.</p>
          <NewProjectForm />
        </section>
      )}

      {v.projects.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {v.projects.map((p) => {
            const stage = STAGES.find((s) => s.id === p.stage)!;
            return (
              <li key={p.id}>
                <Link href={`/portal/${p.id}`} className="block rounded-2xl border border-line bg-white p-5 hover:border-gold">
                  <p className="font-serif text-xl">{p.businessName || p.clientName || p.clientEmail}</p>
                  <p className="text-sm text-muted">
                    {p.clientEmail} · {stage.label} · updated {when(p.updatedAt)}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        !v.isAdmin && (
          <section className="max-w-2xl rounded-[24px] bg-paper p-6 sm:p-8">
            <h2 className="font-serif text-2xl">Your project isn&apos;t connected yet</h2>
            <p className="mt-2 text-muted">
              Projects show up here once Kaeden adds them for your email ({v.email}). If you signed up with a different email, or
              you haven&apos;t talked yet, <Link href="/#contact" className="text-gold underline underline-offset-4">send a message</Link> and he&apos;ll get you set up.
            </p>
            <p className="mt-4 text-muted">
              In the meantime, <Link href="/portal/templates" className="text-gold underline underline-offset-4">browse website styles</Link> to see what you like.
            </p>
          </section>
        )
      )}
    </div>
  );
}
