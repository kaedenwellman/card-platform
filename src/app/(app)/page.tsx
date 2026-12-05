import Image from "next/image";
import { BusinessCard } from "@/components/card/BusinessCard";
import { Card3D } from "@/components/landing/Card3D";
import { ContactForm } from "@/components/landing/ContactForm";
import { cardLine, qrSvg, qrUrl, siteOrigin } from "@/lib/card";
import { getPalette } from "@/lib/design";
import "@/components/landing/looks.css";
import "@/components/landing/brandit.css";
import { EXAMPLES, headshotOf } from "@/seed/examples";

// BRANDIT home page: done-for-you websites and business cards, built and looked after by Kaeden.
// The message: a real person who answers every request, not a cheap build-and-vanish agency.

const PROMISES = [
  {
    title: "I answer you.",
    body: "Every email, text, and change request gets a reply from me. Not a ticket number, not a chatbot.",
  },
  {
    title: "Changes don't stop at launch.",
    body: "New photos, new hours, a new page next spring. Send it to me and I'll make it.",
  },
  {
    title: "We build it together.",
    body: "You see drafts as I go, and nothing goes live until you're proud of it.",
  },
];

const STEPS = [
  { title: "We talk", body: "A call or a coffee. You tell me about you, your family or your business, and what you need." },
  { title: "I build a first draft", body: "You give feedback, I revise. As many rounds as it takes to feel like you." },
  { title: "You launch", body: "Your site goes live and your business cards are ready to print." },
  { title: "I stay on", body: "When something changes in your life or your business, your site changes with it." },
];

// Sites Kaeden has built. href is null for private apps (shown without a link). "builtFor" and
// "does" fill the dropdown under each screenshot.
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
    does: "Shows off the club's projects and builds, shares news and learning resources, introduces the officers, and sends new members to sign up. The club can update projects, news, and the team list themselves, without touching any code.",
  },
  {
    href: null,
    label: "Diane & Bruce Halle Foundation",
    note: "Grant review app",
    src: "/examples/halle-site.webp",
    w: 2000,
    h: 1130,
    pos: "object-left-top",
    builtFor: "The grant reviewers at the Diane & Bruce Halle Foundation.",
    does: "A private workspace that follows each grant from first letter to final report. It replaced the reviewers' patchwork of Zoom, notes, and chat tools, writes AI summaries at every stage, and signs reviewers in securely with their foundation Microsoft accounts.",
  },
  {
    href: "https://meetkaeden.site",
    label: "meetkaeden.site",
    note: "Personal site",
    src: "/examples/kaeden-site.jpg",
    w: 2000,
    h: 1250,
    builtFor: "Me. It's the site my own business card's QR code opens.",
    does: "Turns my resume into a swipeable slideshow with photos and video, made for phones first, with tap-to-call, tap-to-email, and my full resume one tap away.",
  },
  {
    href: "https://brysonstates.website",
    label: "brysonstates.website",
    note: "Personal site",
    src: "/examples/bryson-site.webp",
    w: 2000,
    h: 1352,
    builtFor: "Bryson States, a student and NCAA Division II track athlete at UCCS.",
    does: "A personal profile site that puts his studies, grades, athletics, leadership, and projects on one page, so coaches and employers can see the whole picture at once.",
  },
];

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

  return (
    <div className="bi flex flex-col">
      {/* Hero */}
      <section className="bi-hero grid items-center gap-10 py-6 md:grid-cols-[1.15fr_1fr] md:gap-14 md:py-12">
        <div>
          <p className="bi-eyebrow">Websites &amp; business cards</p>
          <h1 className="bi-h1 mt-4">A real person behind your website.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            I&apos;m Kaeden. I build websites and business cards for families, small businesses, and the people who run
            them. When you need a change next month or next year, you&apos;ll be talking to me.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href="#contact" className="bi-btn">
              Tell me about your project
            </a>
            <a href="#work" className="bi-link">
              See my work ↓
            </a>
          </div>
        </div>
        <figure className="bi-portrait">
          <Image
            src="/seed/kaeden/about.jpg"
            alt="Kaeden Wellman, founder of BRANDIT"
            width={532}
            height={620}
            priority
            className="h-full w-full rounded-[28px] object-cover"
          />
        </figure>
      </section>

      {/* The promise */}
      <section className="bi-band mt-10 rounded-[28px] px-6 py-12 sm:px-10 sm:py-16">
        <h2 className="bi-h2 max-w-3xl">I&apos;m not the $1,000-in-an-hour kind of agency.</h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
          You&apos;ve probably seen it: a cheap site built fast, and then nobody answers when something breaks. That&apos;s
          not how I work. I&apos;d rather build fewer sites and stand behind every one of them.
        </p>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {PROMISES.map((p) => (
            <div key={p.title}>
              <p className="font-serif text-xl">{p.title}</p>
              <p className="mt-2 leading-relaxed text-muted">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What I make */}
      <section id="work" className="scroll-mt-6 py-16">
        <p className="bi-eyebrow">What I make</p>
        <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-8">
          <div>
            <h2 className="bi-h3">Websites</h2>
            <p className="mt-2 max-w-md leading-relaxed text-muted">
              A site that looks like you and works on every phone, since that&apos;s where most people will find you.
            </p>
          </div>
          <div>
            <h2 className="bi-h3">Business cards</h2>
            <p className="mt-2 max-w-md leading-relaxed text-muted">
              Print-ready cards with a QR code that always opens your site, even after we update it.
            </p>
          </div>
        </div>
        <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-8">
          {WORK.map((w) => {
            const body = (
              <>
                <div className="bi-shot overflow-hidden rounded-2xl">
                  <Image src={w.src} alt={w.label} width={w.w} height={w.h} className={`aspect-[16/10] w-full object-cover ${w.pos ?? "object-top"} transition-transform duration-500 group-hover:scale-[1.02]`} />
                </div>
                <p className="mt-3 flex justify-between gap-4 text-[15px]">
                  <span className="group-hover:text-gold">
                    {w.label}
                    {w.href && " ↗"}
                  </span>
                  <span className="text-muted">{w.note}</span>
                </p>
              </>
            );
            const more = (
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
            );
            return (
              <div key={w.label}>
                {w.href ? (
                  <a href={w.href} target="_blank" rel="noopener" className="group block">
                    {body}
                  </a>
                ) : (
                  body
                )}
                {more}
              </div>
            );
          })}
        </div>
        <div className="bi-cardrow mt-12 grid items-center gap-6 rounded-[28px] px-6 py-8 sm:px-10 md:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="font-serif text-2xl">Spin the card.</p>
            <p className="mt-2 max-w-sm leading-relaxed text-muted">
              Drag it around to see both sides. Every card I design comes with print files for FedEx, a UPS Store, or
              your own printer.
            </p>
          </div>
          <Card3D
            front={<BusinessCard design="bold" palette={palette} side="front" card={face} />}
            back={<BusinessCard design="bold" palette={palette} side="back" card={face} />}
            label={`Example business card for ${face.name}, front and back`}
          />
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-line py-16">
        <p className="bi-eyebrow">How it works</p>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <span className="bi-num">{i + 1}</span>
              <p className="mt-3 font-serif text-xl">{s.title}</p>
              <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* My story */}
      <section id="about" className="bi-band scroll-mt-6 grid gap-10 rounded-[28px] px-6 py-12 sm:px-10 sm:py-16 md:grid-cols-[1fr_1.3fr] md:items-center">
        <div className="bi-video mx-auto flex aspect-[4/5] w-full max-w-[340px] items-center justify-center rounded-2xl text-center text-sm text-muted">
          A short video from me is coming soon.
        </div>
        <div>
          <p className="bi-eyebrow">Why I started BRANDIT</p>
          <h2 className="bi-h2 mt-4">Hi, I&apos;m Kaeden.</h2>
          <div className="mt-5 flex max-w-xl flex-col gap-4 text-lg leading-relaxed text-muted">
            <p>
              I started building websites as a hobby with my dad. We built whatever came to mind, and we had a ton of fun
              doing it.
            </p>
            <p>
              When I got to college, I wanted something to bring to job fairs that showed more personality than a paper
              resume. So I built my own website.
            </p>
            <p>
              Then my friends saw it and loved it. They started asking me to teach them how to make their own, or to just
              make one for them. So I did.
            </p>
            <p>
              From there I started working with local business owners and the clubs I&apos;m part of. My work grew past
              websites into management and security systems, and into tracking tools that show owners how much traffic
              their site gets, and when and where it&apos;s coming from.
            </p>
            <p className="text-ink">
              Every one of those projects started with someone I knew. That&apos;s still how I want to work: you, me, and
              a site we&apos;re both proud of.
            </p>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-6 grid gap-10 py-16 md:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="bi-eyebrow">Let&apos;s talk</p>
          <h2 className="bi-h2 mt-4">Tell me about your project.</h2>
          <p className="mt-5 max-w-sm leading-relaxed text-muted">
            No pressure and no sales pitch. Tell me what you&apos;re thinking, and I&apos;ll reach out to talk it through.
          </p>
        </div>
        <ContactForm />
      </section>
    </div>
  );
}
