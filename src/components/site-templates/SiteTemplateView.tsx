import type { CSSProperties, ReactNode } from "react";
import { SafeImg } from "@/components/profile/SafeImg";
import { SAMPLE, artUrl, photoUrl, type ArtKey, type FontKey, type SiteTemplate } from "@/lib/site-templates";
import "./site-templates.css";

// Renders one website template (src/lib/site-templates.ts) with the sample bakery content.
// Structure lives here, looks live in site-templates.css under .st-{layout}. Motion is CSS only
// and switched off for people who prefer reduced motion.

const S = SAMPLE;
const font = (k: FontKey) => (k === "archivo" ? "var(--font-archivo)" : k === "fraunces" ? "var(--font-fraunces)" : `var(--font-st-${k})`);

type P = { t: SiteTemplate };

// A stock photo, falling back to the stand-in artwork if the photo can't load.
function Art({ a, className, alt = "" }: { a: ArtKey; className?: string; alt?: string }) {
  const cls = `st-img ${className ?? ""}`;
  // eslint-disable-next-line @next/next/no-img-element
  const fallback = <img src={artUrl(a)} alt={alt} className={cls} />;
  return <SafeImg src={photoUrl(a)} alt={alt} className={cls} loading="lazy" fallback={fallback} />;
}

function Nav({ cta = "Order a cake" }: { cta?: string }) {
  return (
    <nav className="st-nav">
      <span className="st-logo">{S.name}</span>
      <span className="st-links">
        {S.nav.map((n) => (
          <span key={n}>{n}</span>
        ))}
      </span>
      <span className="st-btn st-btn-sm">{cta}</span>
    </nav>
  );
}

function Services({ numbered = false }: { numbered?: boolean }) {
  return (
    <div className="st-services">
      {S.services.map((s, i) => (
        <div key={s.title} className="st-service st-reveal">
          {numbered && <span className="st-num">{String(i + 1).padStart(2, "0")}</span>}
          <h3>{s.title}</h3>
          <p>{s.body}</p>
        </div>
      ))}
    </div>
  );
}

function Quote() {
  return (
    <blockquote className="st-quote st-reveal">
      <p>&ldquo;{S.quote.text}&rdquo;</p>
      <cite>{S.quote.by}</cite>
    </blockquote>
  );
}

function Visit() {
  return (
    <div className="st-visit st-reveal">
      <div>
        <h4>Hours</h4>
        {S.hours.map((h) => (
          <p key={h}>{h}</p>
        ))}
      </div>
      <div>
        <h4>Visit</h4>
        <p>{S.address}</p>
        <p>{S.phone}</p>
        <p>{S.email}</p>
      </div>
    </div>
  );
}

function Stats() {
  return (
    <div className="st-stats">
      {S.stats.map((s) => (
        <div key={s.label} className="st-stat st-reveal">
          <b>{s.n}</b>
          <span>{s.label}</span>
        </div>
      ))}
    </div>
  );
}

const Footer = () => (
  <footer className="st-footer">
    <span>{S.name}</span>
    <span>{S.address}</span>
  </footer>
);

function Marquee({ words, className }: { words: readonly string[]; className?: string }) {
  const run = [...words, ...words, ...words];
  return (
    <div className={`st-marquee ${className ?? ""}`} aria-hidden="true">
      <div className="st-marquee-run">
        {[0, 1].map((h) => (
          <span key={h}>
            {run.map((w, i) => (
              <span key={i}>
                {w}
                <b> ✦ </b>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------- Layouts ----------

function Editorial({ t }: P) {
  const [a, b] = t.theme.art;
  return (
    <>
      <Nav />
      <section className="ed-top">
        <h1>
          Bread
          <br />
          worth
          <br />
          waking up for
        </h1>
        <div className="ed-side">
          <p>{S.intro}</p>
          <span className="st-btn">See the menu →</span>
        </div>
        <Art a={a} className="ed-photo" />
      </section>
      <div className="ed-strip">Open Tuesday to Sunday · {S.address}</div>
      <Marquee words={["Sourdough", "Custom cakes", "Catering", "Since 1998"]} className="ed-ticker" />
      <section className="st-pad">
        <Services numbered />
      </section>
      <section className="st-pad ed-two">
        <Art a={b} />
        <Quote />
      </section>
      <section className="st-pad">
        <Visit />
      </section>
      <Footer />
    </>
  );
}

function Magazine({ t }: P) {
  const [a, b, c] = t.theme.art;
  return (
    <>
      <header className="mg-mast">
        <span>Vol. 27 · Spring</span>
        <h1>{S.short}</h1>
        <span>The family bakery journal</span>
      </header>
      <nav className="mg-nav">
        {S.nav.map((n) => (
          <span key={n}>{n}</span>
        ))}
      </nav>
      <section className="mg-feature">
        <Art a={a} className="mg-hero" />
        <div className="mg-cap">
          <span className="mg-kicker">Cover story</span>
          <h2>{S.tagline}</h2>
        </div>
      </section>
      <section className="mg-cols st-pad">
        <p className="mg-drop">{S.intro}</p>
        {S.story.slice(0, 3).map((s) => (
          <p key={s.year}>
            <b>{s.year}.</b> {s.body}
          </p>
        ))}
      </section>
      <section className="mg-pair st-pad">
        <Art a={b} />
        <Art a={c} />
      </section>
      <section className="st-pad">
        <Quote />
        <Visit />
      </section>
      <Footer />
    </>
  );
}

function Swiss({ t }: P) {
  const [a, b] = t.theme.art;
  return (
    <>
      <Nav />
      <section className="sw-hero">
        <span className="sw-index">01</span>
        <h1>
          Marlowe
          <br />
          Family
          <br />
          Bakery
        </h1>
        <div className="sw-block" />
        <p className="sw-intro">{S.intro}</p>
        <Art a={a} className="sw-photo" />
      </section>
      <section className="sw-row">
        <span className="sw-index">02</span>
        <h2>What we make</h2>
        <Services numbered />
      </section>
      <section className="sw-row">
        <span className="sw-index">03</span>
        <h2>Since 1998</h2>
        <Stats />
      </section>
      <section className="sw-row">
        <span className="sw-index">04</span>
        <Art a={b} />
        <Visit />
      </section>
      <Footer />
    </>
  );
}

function Bento({ t }: P) {
  const [a, b, c] = t.theme.art;
  return (
    <>
      <Nav />
      <section className="bt-grid st-pad">
        <div className="bt-tile bt-hero st-reveal">
          <span className="bt-chip">Family-owned since 1998</span>
          <h1>{S.tagline}</h1>
          <span className="st-btn">Order a cake</span>
        </div>
        <div className="bt-tile bt-photo st-reveal">
          <Art a={a} />
        </div>
        {S.stats.map((s) => (
          <div key={s.label} className="bt-tile bt-stat st-reveal">
            <b>{s.n}</b>
            <span>{s.label}</span>
          </div>
        ))}
        {S.services.map((s, i) => (
          <div key={s.title} className={`bt-tile bt-svc st-reveal ${i === 1 ? "bt-accent" : ""}`}>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </div>
        ))}
        <div className="bt-tile bt-wide st-reveal">
          <Art a={b} />
        </div>
        <div className="bt-tile bt-quote st-reveal">
          <Quote />
        </div>
        <div className="bt-tile bt-photo2 st-reveal">
          <Art a={c} />
        </div>
        <div className="bt-tile bt-visit st-reveal">
          <Visit />
        </div>
      </section>
      <Footer />
    </>
  );
}

function Brutal({ t }: P) {
  const [a, b] = t.theme.art;
  return (
    <>
      <Nav cta="ORDER →" />
      <section className="br-hero st-pad">
        <h1>
          HOT BREAD.
          <br />
          REAL FAMILY.
        </h1>
        <p className="br-box">{S.intro}</p>
        <div className="br-photo">
          <Art a={a} />
          <span className="br-sticker">SINCE 1998!</span>
        </div>
      </section>
      <section className="st-pad">
        <Services numbered />
      </section>
      <section className="st-pad br-two">
        <Quote />
        <Art a={b} />
      </section>
      <section className="st-pad">
        <Visit />
      </section>
      <Footer />
    </>
  );
}

function Glass({ t }: P) {
  const [a] = t.theme.art;
  return (
    <>
      <div className="gl-blobs" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <Nav />
      <section className="gl-hero st-pad">
        <div className="gl-panel gl-main">
          <span className="gl-chip">Three generations · One oven</span>
          <h1>{S.tagline}</h1>
          <p>{S.intro}</p>
          <span className="st-btn">Visit the shop</span>
        </div>
        <div className="gl-panel gl-photo">
          <Art a={a} />
        </div>
      </section>
      <section className="st-pad">
        <div className="gl-panel">
          <Services />
        </div>
      </section>
      <section className="st-pad gl-two">
        <div className="gl-panel">
          <Quote />
        </div>
        <div className="gl-panel">
          <Visit />
        </div>
      </section>
      <Footer />
    </>
  );
}

function PhotoHero({ t }: P) {
  const [a, b, c] = t.theme.art;
  return (
    <>
      <section className="ph-hero">
        <Art a={a} className="ph-bg" />
        <div className="ph-shade" />
        <Nav />
        <div className="ph-copy">
          <span className="ph-kicker">{S.name}</span>
          <h1>{S.tagline}</h1>
          <span className="st-btn">Plan your visit</span>
        </div>
        <span className="ph-scroll">Scroll</span>
      </section>
      <section className="st-pad ph-intro">
        <p>{S.intro}</p>
        <Stats />
      </section>
      <section className="ph-band">
        <Art a={b} className="ph-bg" />
        <div className="ph-shade" />
        <Quote />
      </section>
      <section className="st-pad">
        <Services />
      </section>
      <section className="st-pad ph-two">
        <Art a={c} />
        <Visit />
      </section>
      <Footer />
    </>
  );
}

function SplitPanel({ t }: P) {
  const [a, b] = t.theme.art;
  return (
    <div className="sp-wrap">
      <aside className="sp-left">
        <Art a={a} className="sp-bg" />
        <div className="sp-shade" />
        <div className="sp-brand">
          <span className="st-logo">{S.name}</span>
          <h1>{S.tagline}</h1>
        </div>
      </aside>
      <main className="sp-right">
        <nav className="sp-nav">
          {S.nav.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </nav>
        <span className="sp-kicker">Our story</span>
        <p className="sp-lead">{S.intro}</p>
        <Services />
        <Art a={b} className="sp-inline" />
        <Quote />
        <Visit />
        <span className="st-btn">Order a cake</span>
      </main>
    </div>
  );
}

function Warm({ t }: P) {
  const [a, b, c] = t.theme.art;
  return (
    <>
      <Nav />
      <section className="wm-hero st-pad">
        <div>
          <span className="wm-eyebrow">Family-owned since 1998</span>
          <h1>{S.tagline}</h1>
          <p>{S.intro}</p>
          <span className="st-btn">Come visit</span>
        </div>
        <Art a={a} className="wm-photo" />
      </section>
      <section className="wm-band st-pad">
        <h2>What we bake for you</h2>
        <Services />
      </section>
      <section className="st-pad wm-pair">
        <Art a={b} />
        <Art a={c} />
      </section>
      <section className="st-pad wm-two">
        <Quote />
        <Visit />
      </section>
      <Footer />
    </>
  );
}

function Kinetic({ t }: P) {
  const [a, b] = t.theme.art;
  return (
    <>
      <Nav />
      <section className="kn-hero">
        <Marquee words={["Fresh bread", "Big cakes", "Small town"]} className="kn-m1" />
        <Marquee words={["Since 1998", "Three generations", "From scratch"]} className="kn-m2" />
        <div className="kn-swap st-pad">
          <span>We bake</span>
          <span className="kn-words">
            <i>sourdough.</i>
            <i>birthday cakes.</i>
            <i>Sunday mornings.</i>
          </span>
        </div>
      </section>
      <section className="st-pad kn-two">
        <Art a={a} />
        <div>
          <p className="kn-lead">{S.intro}</p>
          <Services numbered />
        </div>
      </section>
      <Marquee words={["Order a cake", "Visit the shop", "Catering"]} className="kn-m3" />
      <section className="st-pad kn-two">
        <Quote />
        <Art a={b} />
      </section>
      <section className="st-pad">
        <Visit />
      </section>
      <Footer />
    </>
  );
}

function Horizontal({ t }: P) {
  const art = t.theme.art;
  return (
    <div className="hz-wrap">
      <Nav />
      <div className="hz-track">
        <section className="hz-panel hz-title">
          <span className="hz-kicker">{S.name}</span>
          <h1>{S.tagline}</h1>
          <p>{S.intro}</p>
          <span className="hz-hint">Scroll sideways →</span>
        </section>
        {S.story.map((s, i) => (
          <section key={s.year} className="hz-panel hz-photo">
            <Art a={art[i % art.length]} />
            <div className="hz-cap">
              <b>{s.year}</b>
              <h2>{s.title}</h2>
              <p>{s.body}</p>
            </div>
          </section>
        ))}
        <section className="hz-panel hz-end">
          <Services />
          <Visit />
        </section>
      </div>
    </div>
  );
}

function Terminal({ t }: P) {
  const [a] = t.theme.art;
  return (
    <>
      <Nav cta="./order" />
      <section className="tm-hero st-pad">
        <p className="tm-path">~/marlowe-bakery $ cat welcome.txt</p>
        <h1>
          <span className="tm-type">FRESH BREAD SINCE 1998</span>
          <span className="tm-cursor">█</span>
        </h1>
        <p className="tm-out">{S.intro}</p>
        <div className="tm-spec">
          <div className="tm-row tm-head">SPEC SHEET</div>
          {S.stats.map((s) => (
            <div key={s.label} className="tm-row">
              <span>{s.label.toUpperCase()}</span>
              <b>{s.n}</b>
            </div>
          ))}
        </div>
      </section>
      <section className="st-pad">
        <p className="tm-path">$ ls ./menu</p>
        <Services numbered />
      </section>
      <section className="st-pad tm-two">
        <Art a={a} />
        <div>
          <p className="tm-path">$ cat reviews.log</p>
          <Quote />
          <Visit />
        </div>
      </section>
      <Footer />
    </>
  );
}

function Y2K({ t }: P) {
  const [a, b] = t.theme.art;
  return (
    <>
      <div className="y2-stars" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} style={{ "--i": i, top: `${(i * 37) % 90}%` } as CSSProperties}>
            ✦
          </i>
        ))}
      </div>
      <Nav />
      <section className="y2-hero st-pad">
        <div className="y2-win">
          <div className="y2-bar">
            <span>welcome.exe</span>
            <span>_ □ ×</span>
          </div>
          <div className="y2-body">
            <h1>{S.name}</h1>
            <p>{S.tagline}</p>
            <span className="st-btn">★ Order now ★</span>
          </div>
        </div>
        <div className="y2-win y2-pic">
          <div className="y2-bar">
            <span>shop.jpg</span>
            <span>_ □ ×</span>
          </div>
          <Art a={a} />
        </div>
      </section>
      <section className="st-pad">
        <div className="y2-win">
          <div className="y2-bar">
            <span>menu.txt</span>
            <span>_ □ ×</span>
          </div>
          <div className="y2-body">
            <Services />
          </div>
        </div>
      </section>
      <section className="st-pad y2-two">
        <div className="y2-win">
          <div className="y2-bar">
            <span>guestbook</span>
            <span>×</span>
          </div>
          <div className="y2-body">
            <Quote />
          </div>
        </div>
        <div className="y2-win y2-pic">
          <div className="y2-bar">
            <span>visit.jpg</span>
            <span>×</span>
          </div>
          <Art a={b} />
          <div className="y2-body">
            <Visit />
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}

function Memphis({ t }: P) {
  const [a, b] = t.theme.art;
  return (
    <>
      <div className="mp-shapes" aria-hidden="true">
        <i className="mp-circle" />
        <i className="mp-tri" />
        <i className="mp-squig" />
        <i className="mp-dots" />
        <i className="mp-ring" />
      </div>
      <Nav />
      <section className="mp-hero st-pad">
        <h1>
          Fresh bread,
          <br />
          <em>big smiles.</em>
        </h1>
        <p>{S.intro}</p>
        <span className="st-btn">Order a cake!</span>
        <Art a={a} className="mp-photo" />
      </section>
      <section className="st-pad">
        <Services />
      </section>
      <section className="st-pad mp-two">
        <Quote />
        <Art a={b} />
      </section>
      <section className="st-pad">
        <Visit />
      </section>
      <Footer />
    </>
  );
}

function Deco({ t }: P) {
  const [a, b] = t.theme.art;
  return (
    <>
      <Nav />
      <section className="dc-hero st-pad">
        <div className="dc-fan" aria-hidden="true" />
        <span className="dc-est">Est. MCMXCVIII</span>
        <h1>{S.name}</h1>
        <div className="dc-rule" />
        <p>{S.tagline}</p>
      </section>
      <section className="st-pad dc-frame">
        <Art a={a} />
      </section>
      <section className="st-pad">
        <Services />
      </section>
      <section className="st-pad dc-two">
        <Quote />
        <div className="dc-frame">
          <Art a={b} />
        </div>
      </section>
      <section className="st-pad">
        <Visit />
      </section>
      <Footer />
    </>
  );
}

function Organic({ t }: P) {
  const [a, b, c] = t.theme.art;
  return (
    <>
      <Nav />
      <section className="og-hero st-pad">
        <div>
          <h1>{S.tagline}</h1>
          <p>{S.intro}</p>
          <span className="st-btn">Find us</span>
        </div>
        <div className="og-blob">
          <Art a={a} />
        </div>
      </section>
      <section className="og-band st-pad">
        <Services />
      </section>
      <section className="st-pad og-trio">
        <div className="og-blob og-b2">
          <Art a={b} />
        </div>
        <Quote />
        <div className="og-blob og-b3">
          <Art a={c} />
        </div>
      </section>
      <section className="st-pad">
        <Visit />
      </section>
      <Footer />
    </>
  );
}

function Minimal({ t }: P) {
  const [a] = t.theme.art;
  return (
    <div className="mn-col">
      <nav className="mn-nav">
        <span>{S.short}</span>
        <span>Menu · Visit</span>
      </nav>
      <h1>{S.tagline}</h1>
      <p className="mn-lead">{S.intro}</p>
      <Art a={a} className="mn-photo" />
      <Services />
      <Quote />
      <Visit />
      <Footer />
    </div>
  );
}

function Clay({ t }: P) {
  const [a, b] = t.theme.art;
  return (
    <>
      <Nav />
      <section className="cl-hero st-pad">
        <div className="cl-card cl-main">
          <span className="cl-emoji">🥐</span>
          <h1>{S.tagline}</h1>
          <span className="st-btn">Order a cake</span>
        </div>
        <div className="cl-card cl-pic">
          <Art a={a} />
        </div>
      </section>
      <section className="st-pad cl-svcs">
        {S.services.map((s, i) => (
          <div key={s.title} className="cl-card st-reveal">
            <span className="cl-emoji">{["🍞", "🎂", "🧺"][i]}</span>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </div>
        ))}
      </section>
      <section className="st-pad cl-two">
        <div className="cl-card">
          <Quote />
        </div>
        <div className="cl-card cl-pic">
          <Art a={b} />
        </div>
      </section>
      <section className="st-pad">
        <div className="cl-card">
          <Visit />
        </div>
      </section>
      <Footer />
    </>
  );
}

function Collage({ t }: P) {
  const art = t.theme.art;
  return (
    <>
      <Nav />
      <section className="cg-hero st-pad">
        <h1>
          <span>Fresh</span> <span>bread</span> <span>&amp;</span> <span>family</span>
        </h1>
        <div className="cg-board">
          {art.slice(0, 4).map((a, i) => (
            <figure key={a} className={`cg-pic cg-p${i}`}>
              <Art a={a} />
              <figcaption>{["the shop, 1998", "Sunday line", "Ellie's cakes", "Grandma Ruth"][i]}</figcaption>
            </figure>
          ))}
          <span className="cg-note">made from scratch, every single morning ♥</span>
          <span className="cg-sticker">since 98!</span>
        </div>
      </section>
      <section className="st-pad">
        <p className="cg-lead">{S.intro}</p>
        <Services />
      </section>
      <section className="st-pad">
        <Quote />
        <Visit />
      </section>
      <Footer />
    </>
  );
}

function Luxe({ t }: P) {
  const [a, b] = t.theme.art;
  return (
    <>
      <Nav cta="Reserve" />
      <section className="lx-hero">
        <span className="lx-est">Est. 1998 · Colorado Springs</span>
        <h1>{S.name}</h1>
        <div className="lx-line" />
        <p>{S.tagline}</p>
      </section>
      <Art a={a} className="lx-wide" />
      <section className="st-pad lx-two">
        <p className="lx-lead">{S.intro}</p>
        <Services />
      </section>
      <section className="st-pad lx-two">
        <Art a={b} />
        <div>
          <Quote />
          <Visit />
        </div>
      </section>
      <Footer />
    </>
  );
}

function Stack({ t }: P) {
  const art = t.theme.art;
  const cards: { title: string; body: ReactNode; a?: ArtKey }[] = [
    { title: S.tagline, body: <p>{S.intro}</p>, a: art[0] },
    ...S.services.map((s, i) => ({ title: s.title, body: <p>{s.body}</p>, a: art[(i + 1) % art.length] })),
    { title: "Come say hi", body: <Visit /> },
  ];
  return (
    <>
      <Nav />
      <div className="sk-cards st-pad">
        {cards.map((c, i) => (
          <section key={i} className="sk-card" style={{ "--i": i } as CSSProperties}>
            <div>
              <span className="sk-n">0{i + 1}</span>
              <h2>{c.title}</h2>
              {c.body}
            </div>
            {c.a && <Art a={c.a} />}
          </section>
        ))}
      </div>
      <section className="st-pad">
        <Quote />
      </section>
      <Footer />
    </>
  );
}

function Timeline({ t }: P) {
  const art = t.theme.art;
  return (
    <>
      <Nav />
      <section className="tl-hero st-pad">
        <span className="tl-eyebrow">Our family story</span>
        <h1>{S.tagline}</h1>
        <p>{S.intro}</p>
      </section>
      <section className="tl-line st-pad">
        {S.story.map((s, i) => (
          <div key={s.year} className="tl-item st-reveal">
            <span className="tl-year">{s.year}</span>
            <div className="tl-card">
              <Art a={art[i % art.length]} />
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          </div>
        ))}
      </section>
      <section className="st-pad">
        <Services />
      </section>
      <section className="st-pad tl-two">
        <Quote />
        <Visit />
      </section>
      <Footer />
    </>
  );
}

function Newspaper({ t }: P) {
  const [a, b] = t.theme.art;
  return (
    <div className="np-page">
      <header className="np-mast">
        <span>Est. 1998</span>
        <h1>The Marlowe Daily</h1>
        <span>Price: one smile</span>
      </header>
      <div className="np-date">
        <span>Colorado Springs</span>
        <span>Morning edition</span>
        <span>{S.phone}</span>
      </div>
      <h2 className="np-head">LOCAL FAMILY STILL BAKING FROM SCRATCH AFTER 27 YEARS</h2>
      <div className="np-cols">
        <div>
          <Art a={a} />
          <p className="np-cap">The shop on Main Street at 7 a.m.</p>
        </div>
        <div>
          <p className="np-drop">{S.intro}</p>
          {S.story.map((s) => (
            <p key={s.year}>
              <b>{s.year}:</b> {s.body}
            </p>
          ))}
        </div>
        <div>
          <h3>On the menu</h3>
          <Services />
          <Art a={b} />
          <Quote />
          <Visit />
        </div>
      </div>
      <Footer />
    </div>
  );
}

const LAYOUTS: Record<SiteTemplate["layout"], (p: P) => ReactNode> = {
  editorial: Editorial,
  magazine: Magazine,
  swiss: Swiss,
  bento: Bento,
  brutal: Brutal,
  glass: Glass,
  photohero: PhotoHero,
  splitpanel: SplitPanel,
  warm: Warm,
  kinetic: Kinetic,
  horizontal: Horizontal,
  terminal: Terminal,
  y2k: Y2K,
  memphis: Memphis,
  deco: Deco,
  organic: Organic,
  minimal: Minimal,
  clay: Clay,
  collage: Collage,
  luxe: Luxe,
  stack: Stack,
  timeline: Timeline,
  newspaper: Newspaper,
};

export function SiteTemplateView({ t }: P) {
  const th = t.theme;
  const vars = {
    "--bg": th.bg,
    "--surface": th.surface,
    "--ink": th.ink,
    "--muted": th.muted,
    "--accent": th.accent,
    "--accent2": th.accent2,
    "--line": th.line,
    "--fd": font(th.display),
    "--fb": font(th.body),
    "--r": `${th.radius}px`,
  } as CSSProperties;
  const Layout = LAYOUTS[t.layout];
  return (
    <div className={`st st-${t.layout} st-id-${t.id}`} style={vars}>
      <Layout t={t} />
    </div>
  );
}
