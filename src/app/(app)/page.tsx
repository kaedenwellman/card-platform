import Image from "next/image";
import { BusinessCard } from "@/components/card/BusinessCard";
import { Card3D } from "@/components/landing/Card3D";
import { ContactForm } from "@/components/landing/ContactForm";
import { cardLine, qrSvg, qrUrl, siteOrigin } from "@/lib/card";
import { getPalette } from "@/lib/design";
import { DOMAIN_ALLOWANCE } from "@/lib/domains";
import "@/components/landing/looks.css";
import "@/components/landing/brandit.css";
import { EXAMPLES, headshotOf } from "@/seed/examples";
import type { Metadata } from "next";

const desc = "Websites and business cards for small businesses and families, built and looked after by Kaeden Wellman.";
// Link previews (iMessage, LinkedIn, Slack...) for the home page only, so client sites don't inherit them.
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: "BRANDIT · Websites & business cards by Kaeden Wellman",
  description: desc,
  openGraph: { type: "website", siteName: "BRANDIT", title: "BRANDIT · Websites & business cards", description: desc, images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "BRANDIT: websites and business cards by Kaeden Wellman" }] },
  twitter: { card: "summary_large_image", title: "BRANDIT · Websites & business cards", description: desc, images: ["/og.jpg"] },
};

// BRANDIT home page: done-for-you websites and business cards, built and looked after by Kaeden.
// Kept deliberately plain: says what we do, one button, one big photo, short copy, no made-up
// numbers or reviews. Real reviews get added once there are some.

// Sites Kaeden has built. href is null for private apps (shown without a link). The first one is
// featured large; "builtFor" and "does" fill the dropdown under each screenshot.
type Work = { href: string | null; label: string; note: string; src: string; w: number; h: number; pos?: string; builtFor: string; does: string };
const WORK: Work[] = [
  {
    href: "https://wirelionengineering.com",
    label: "wirelionengineering.com",
    note: "Engineering club",
    src: "/examples/wirelion-site.jpg",
    w: 2000,
    h: 1250,
    builtFor: "The Wire Lion Engineering Club, a student-led electrical and computer engineering club at UCCS.",
    does: "Shows the club's projects, news, and officers, and signs up new members. The club updates it themselves, no code needed.",
  },
  {
    href: "https://gosanaz.vercel.app",
    label: "Gosan Poke & Roll",
    note: "Restaurant",
    src: "/examples/gosan-site.webp",
    w: 2000,
    h: 1250,
    builtFor: "Gosan Poke & Roll, a family-owned poke and sushi restaurant in Chandler, Arizona.",
    does: "Their full menu with prices, pickup and delivery ordering, catering, and hours that show whether they're open right now.",
  },
  {
    href: null,
    label: "Diane & Bruce Halle Foundation",
    note: "Grant review app",
    src: "/examples/halle-site.webp",
    w: 2000,
    h: 1130,
    pos: "object-left-top",
    builtFor: "The foundation's grant reviewers.",
    does: "A private workspace that follows each grant from first letter to final report, with AI summaries and Microsoft sign-in.",
  },
  {
    href: "https://meetkaeden.site",
    label: "meetkaeden.site",
    note: "Personal site",
    src: "/examples/kaeden-site.jpg",
    w: 2000,
    h: 1250,
    builtFor: "Me. It's what my own business card's QR code opens.",
    does: "My resume as a swipeable, phone-first slideshow, with tap-to-call and my full resume one tap away.",
  },
  {
    href: "https://brysonstates.website",
    label: "brysonstates.website",
    note: "Personal site",
    src: "/examples/bryson-site.webp",
    w: 2000,
    h: 1352,
    builtFor: "Bryson States, a UCCS student and NCAA Division II track athlete.",
    does: "His studies, athletics, leadership, and projects on one page for coaches and employers.",
  },
];

function WorkItem({ w, big }: { w: Work; big?: boolean }) {
  const shot = (
    <>
      <div className="bi-shot overflow-hidden rounded-2xl">
        <Image src={w.src} alt={w.label} width={w.w} height={w.h} sizes={big ? "(min-width: 768px) 1100px, 100vw" : "(min-width: 768px) 540px, 100vw"} className={`aspect-[16/10] w-full object-cover ${w.pos ?? "object-top"} transition-transform duration-500 group-hover:scale-[1.02]`} />
      </div>
      <p className="mt-3 flex justify-between gap-4 text-[15px]">
        <span className="font-semibold group-hover:text-gold">
          {w.label}
          {w.href && " ↗"}
        </span>
        <span className="text-muted">{w.note}</span>
      </p>
    </>
  );
  return (
    <div>
      {w.href ? (
        <a href={w.href} target="_blank" rel="noopener" className="group block">
          {shot}
        </a>
      ) : (
        shot
      )}
      <details className="bi-more mt-2">
        <summary className="cursor-pointer text-[15px] text-muted hover:text-ink">About this project</summary>
        <dl className="mt-3 grid gap-3 text-[15px] leading-relaxed">
          <div>
            <dt className="font-semibold">Who it&apos;s for</dt>
            <dd className="text-muted">{w.builtFor}</dd>
          </div>
          <div>
            <dt className="font-semibold">What it does</dt>
            <dd className="text-muted">{w.does}</dd>
          </div>
        </dl>
      </details>
    </div>
  );
}

export default async function Home() {
  const john = EXAMPLES.john;
  const face = {
    name: john.name,
    line: cardLine(john.headline),
    phone: john.phone,
    email: john.email,
    photoUrl: headshotOf(john),
    qrSvg: await qrSvg(qrUrl(john.qrCode)),
    domain: new URL(siteOrigin()).host,
  };
  const palette = getPalette("gold");
  const [featured, ...rest] = WORK;

  return (
    <div className="bi flex flex-col">
      {/* Hero: what we do, who does it, one button, one big photo */}
      <section className="bi-hero grid items-end gap-10 pb-10 pt-4 md:grid-cols-[1.55fr_1fr] md:gap-12 md:pt-10">
        <div className="md:pb-6">
          <h1 className="bi-h1">Websites and business cards for small businesses and families.</h1>
          <p className="mt-6 max-w-lg text-xl leading-relaxed text-muted">
            Built by me, Kaeden Wellman. I answer every message, before launch and long after.
          </p>
          <a href="#contact" className="bi-btn mt-8">
            Message me about your site
          </a>
        </div>
        <figure className="bi-portrait">
          <Image src="/seed/kaeden/about.jpg" alt="Kaeden Wellman, who builds every BRANDIT site" width={532} height={620} priority sizes="(min-width: 768px) 520px, 100vw" className="h-full w-full rounded-[28px] object-cover" />
        </figure>
      </section>

      {/* The promise: one statement on a real colour, not three matching cards */}
      <section className="bi-promise -mx-4 px-6 py-14 sm:mx-0 sm:rounded-[28px] sm:px-12 sm:py-16">
        <h2 className="bi-h2 max-w-3xl">Cheap sites get built in an hour and forgotten. I stay.</h2>
        <ul className="bi-promise-list mt-8 max-w-3xl">
          <li>I reply to every message myself.</li>
          <li>Changes after launch are part of the deal.</li>
          <li>Nothing goes live until you&apos;re proud of it.</li>
        </ul>
      </section>

      {/* Work: one featured, the rest smaller */}
      <section id="work" className="scroll-mt-6 py-16">
        <h2 className="bi-h2">Sites I&apos;ve built</h2>
        <div className="mt-8">
          <WorkItem w={featured} big />
        </div>
        <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-8">
          {rest.map((w) => (
            <WorkItem key={w.label} w={w} />
          ))}
        </div>
      </section>

      {/* Business cards */}
      <section className="bi-cardrow grid items-center gap-6 rounded-[28px] px-6 py-10 sm:px-10 md:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className="bi-h2">Business cards, sent to your door.</h2>
          <p className="mt-4 max-w-sm leading-relaxed text-muted">
            We design them together. You pick the paper. The QR code opens your site, even after it changes. Drag the card to spin it.
          </p>
        </div>
        <Card3D
          front={<BusinessCard design="bold" palette={palette} side="front" card={face} />}
          back={<BusinessCard design="bold" palette={palette} side="back" card={face} />}
          label={`Example business card for ${face.name}, front and back`}
        />
      </section>

      {/* How it works + pricing, as plain text */}
      <section className="grid gap-12 py-16 md:grid-cols-[1.3fr_1fr] md:gap-16">
        <div>
          <h2 className="bi-h2">How it works</h2>
          <ol className="bi-steps mt-8">
            <li>
              <span><b>We meet.</b> You tell me what you need.</span>
            </li>
            <li>
              <span><b>I build a draft.</b> We change it until it feels like you.</span>
            </li>
            <li>
              <span><b>You launch.</b> Your site goes live and your cards ship.</span>
            </li>
            <li>
              <span><b>I stay on.</b> Send me changes any time.</span>
            </li>
          </ol>
        </div>
        <div>
          <h2 className="bi-h2">Pricing</h2>
          <p className="mt-6 text-lg leading-relaxed text-muted">
            Every project is different, so we set the price together when we meet. You get one clear number before any work starts.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-muted">I also cover your domain&apos;s first year, up to ${DOMAIN_ALLOWANCE}.</p>
        </div>
      </section>

      {/* My story (Kaeden's words) */}
      <section id="about" className="bi-story scroll-mt-6 grid gap-10 rounded-[28px] px-6 py-12 sm:px-10 sm:py-16 md:grid-cols-[1fr_1.3fr] md:items-center">
        <div className="bi-video mx-auto flex aspect-[4/5] w-full max-w-[340px] items-center justify-center rounded-2xl text-center text-sm">
          A short video from me is coming soon.
        </div>
        <div>
          <h2 className="bi-h2">Why I started BRANDIT</h2>
          <div className="mt-6 flex max-w-xl flex-col gap-4 text-lg leading-relaxed">
            <p>I started building websites as a hobby with my dad. We built whatever came to mind, and we had a ton of fun doing it.</p>
            <p>When I got to college, I wanted something to bring to job fairs that showed more personality than a paper resume. So I built my own website.</p>
            <p>Then my friends saw it and loved it. They started asking me to teach them how to make their own, or to just make one for them. So I did.</p>
            <p>
              From there I started working with local business owners and the clubs I&apos;m part of. My work grew past websites into management and security systems, and
              into tracking tools that show owners how much traffic their site gets, and when and where it&apos;s coming from.
            </p>
            <p className="bi-story-end">Every one of those projects started with someone I knew. That&apos;s still how I want to work: you, me, and a site we&apos;re both proud of.</p>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-6 grid gap-10 py-16 md:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="bi-h2">Tell me about your project.</h2>
          <p className="mt-4 max-w-sm leading-relaxed text-muted">I read every message myself and write back personally.</p>
        </div>
        <ContactForm />
      </section>
    </div>
  );
}
