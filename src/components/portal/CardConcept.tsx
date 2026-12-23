import type { CSSProperties } from "react";
import type { CardConcept as Concept, Corners } from "@/lib/card-concepts";
import type { Material } from "@/lib/card-materials";
import { photoUrl, type FontKey } from "@/lib/site-templates";
import "./card-concepts.css";

// One side of a business card concept (src/lib/card-concepts.ts), filled with the client's
// details. Sized in container units, so it scales to any width. `finish` overlays the chosen
// material's look (kraft fibers, foil, clear plastic, brushed metal...).

export type CardFace = { name: string; line: string; phone: string; email: string; qrSvg: string; domain: string };

const font = (k: FontKey) => (k === "archivo" ? "var(--font-archivo)" : k === "fraunces" ? "var(--font-fraunces)" : `var(--font-st-${k})`);
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]!.toUpperCase())
    .slice(0, 2)
    .join("") || "YN";

const Leaf = () => (
  <svg className="cc-leaf" viewBox="0 0 60 60" aria-hidden="true">
    <path d="M8 52 C 10 24, 30 8, 54 6 C 52 30, 36 50, 8 52 Z" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M8 52 C 22 40, 34 26, 48 12" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

function Qr({ svg, className }: { svg: string; className?: string }) {
  // qrSvg is generated server-side by the qrcode library from a URL we control, never user input.
  return <div className={`cc-qr ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}

function Contact({ f }: { f: CardFace }) {
  return (
    <div className="cc-contact">
      {f.phone && <span>{f.phone}</span>}
      {f.email && <span>{f.email}</span>}
    </div>
  );
}

function Front({ c, f }: { c: Concept; f: CardFace }) {
  const name = f.name || "Your Name";
  const line = f.line;
  switch (c.layout) {
    case "corner":
      return (
        <>
          {c.id === "botanical" && <Leaf />}
          <div className="cc-top">
            <span className="cc-rule" />
            <h3 className="cc-name">{name}</h3>
            {line && <p className="cc-line">{line}</p>}
          </div>
          <Contact f={f} />
        </>
      );
    case "center":
    case "frame":
      return (
        <div className="cc-mid">
          {c.layout === "frame" && <span className="cc-frame" aria-hidden="true" />}
          <h3 className="cc-name">{name}</h3>
          {line && <p className="cc-line">{line}</p>}
          <span className="cc-rule" />
          <Contact f={f} />
        </div>
      );
    case "bigname":
      return (
        <>
          <Contact f={f} />
          <div className="cc-bottom">
            <h3 className="cc-name">{name}</h3>
            {line && <p className="cc-line">{line}</p>}
          </div>
        </>
      );
    case "split":
      return (
        <>
          <div className="cc-panel">
            <span>{initials(name)}</span>
          </div>
          <div className="cc-side">
            <h3 className="cc-name">{name}</h3>
            {line && <p className="cc-line">{line}</p>}
            <Contact f={f} />
          </div>
        </>
      );
    case "monogram":
      return (
        <>
          <span className="cc-mono" aria-hidden="true">
            {initials(name)[0]}
          </span>
          <div className="cc-bottom">
            <h3 className="cc-name">{name}</h3>
            {line && <p className="cc-line">{line}</p>}
            <Contact f={f} />
          </div>
        </>
      );
    case "stripe":
      return (
        <>
          <div className="cc-stripes" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="cc-top">
            <h3 className="cc-name">{name}</h3>
            {line && <p className="cc-line">{line}</p>}
          </div>
          <Contact f={f} />
        </>
      );
    case "qrfront":
      return (
        <>
          <div className="cc-side">
            <h3 className="cc-name">{name}</h3>
            {line && <p className="cc-line">{line}</p>}
            <Contact f={f} />
          </div>
          <div className="cc-qrbox">
            <Qr svg={f.qrSvg} />
            <span>Scan me</span>
          </div>
        </>
      );
    case "signature":
      return (
        <>
          <h3 className="cc-name">{name}</h3>
          <span className="cc-rule" />
          {line && <p className="cc-line">{line}</p>}
          <Contact f={f} />
        </>
      );
    case "photo":
      return (
        <>
          <div className="cc-photo" style={{ backgroundImage: `url(${photoUrl(c.photo ?? "forest", 900)})` }} aria-hidden="true" />
          <div className="cc-shade" aria-hidden="true" />
          <div className="cc-bottom">
            <h3 className="cc-name">{name}</h3>
            {line && <p className="cc-line">{line}</p>}
            <Contact f={f} />
          </div>
        </>
      );
    case "terminal":
      return (
        <>
          <p className="cc-prompt">~ $ whoami</p>
          <h3 className="cc-name">
            {name}
            <span className="cc-cursor">█</span>
          </h3>
          {line && <p className="cc-line">{`// ${line}`}</p>}
          <Contact f={f} />
        </>
      );
    case "badge":
      return (
        <>
          <span className="cc-shape cc-s1" aria-hidden="true" />
          <span className="cc-shape cc-s2" aria-hidden="true" />
          <div className="cc-badge">{initials(name)}</div>
          <div className="cc-side">
            <h3 className="cc-name">{name}</h3>
            {line && <p className="cc-line">{line}</p>}
            <Contact f={f} />
          </div>
        </>
      );
    case "dot":
      return (
        <>
          <span className="cc-dot" aria-hidden="true" />
          <div className="cc-bottom">
            <h3 className="cc-name">{name}</h3>
            {line && <p className="cc-line">{line}</p>}
          </div>
          <Contact f={f} />
        </>
      );
    case "grid":
      return (
        <>
          <span className="cc-gridlines" aria-hidden="true" />
          <span className="cc-num">01</span>
          <h3 className="cc-name">{name}</h3>
          {line && <p className="cc-line">{line}</p>}
          <span className="cc-block" aria-hidden="true" />
          <Contact f={f} />
        </>
      );
    case "brutal":
      return (
        <>
          <div className="cc-box">
            <h3 className="cc-name">{name}</h3>
            {line && <p className="cc-line">{line}</p>}
          </div>
          <span className="cc-sticker">hi!</span>
          <Contact f={f} />
        </>
      );
  }
}

function Back({ c, f }: { c: Concept; f: CardFace }) {
  switch (c.back) {
    case "logo":
      return (
        <div className="cc-back-logo">
          <span className="cc-mono-sm">{initials(f.name || "Your Name")}</span>
          <Qr svg={f.qrSvg} className="cc-qr-sm" />
          <span className="cc-domain">{f.domain}</span>
        </div>
      );
    case "pattern":
      return (
        <div className="cc-back-pattern">
          <Qr svg={f.qrSvg} />
          <span className="cc-domain">{f.domain}</span>
        </div>
      );
    case "qrside":
      return (
        <div className="cc-back-side">
          <Qr svg={f.qrSvg} />
          <div>
            <p className="cc-scan">Scan to see my site</p>
            <span className="cc-domain">{f.domain}</span>
          </div>
        </div>
      );
    default:
      return (
        <div className="cc-back-qr">
          <Qr svg={f.qrSvg} />
          <span className="cc-domain">{f.domain}</span>
        </div>
      );
  }
}

// Long names and lines shrink so they never crowd the card.
const nameScale = (n: string) => (n.length > 26 ? 0.68 : n.length > 21 ? 0.78 : n.length > 16 ? 0.88 : 1);
const lineScale = (n: string) => (n.length > 44 ? 0.78 : n.length > 34 ? 0.88 : 1);

export function CardConcept({
  concept: c,
  face,
  side,
  finish,
  corners = "square",
  className,
}: {
  concept: Concept;
  face: CardFace;
  side: "front" | "back";
  finish?: Material["finish"];
  corners?: Corners;
  className?: string;
}) {
  const style = {
    "--cc-ns": nameScale(face.name || "Your Name"),
    "--cc-ls": lineScale(face.line),
    "--cc-bg": c.bg,
    "--cc-ink": c.ink,
    "--cc-sub": c.sub,
    "--cc-accent": c.accent,
    "--cc-fd": font(c.font),
    "--cc-fb": font(c.body),
  } as CSSProperties;
  const cls = [
    "cc",
    "cc-h",
    corners === "rounded" ? "cc-rounded" : "cc-square",
    `cc-l-${c.layout}`,
    `cc-t-${c.texture}`,
    `cc-id-${c.id}`,
    side === "back" ? "cc-back" : "cc-front",
    c.foil ? "cc-foil" : "",
    c.glow ? "cc-glow" : "",
    finish ? `cc-m-${finish}` : "",
    className ?? "",
  ].join(" ");
  return (
    <div className="cc-wrap">
      <div className={cls} style={style} role="img" aria-label={`${c.name} business card, ${side}`}>
        <div className="cc-in">{side === "front" ? <Front c={c} f={face} /> : <Back c={c} f={face} />}</div>
        <span className="cc-finish" aria-hidden="true" />
      </div>
    </div>
  );
}
