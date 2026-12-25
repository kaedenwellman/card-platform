# Project handoff: Resume → Website + Business Card platform

> Working name: **BRAND** (placeholder: replace everywhere once Kaeden picks a name and domain).
> Owner: Kaeden Wellman. This file is the source of truth for what we're building. Read it fully before writing code, and update the "Status" section as milestones finish.

## 1. What we're building

A self-serve web app. A person uploads their resume, and within minutes they get:

1. **A hosted personal site**: a slideshow of their experience, like Kaeden's own site at meetkaeden.site.
2. **A print-ready business card PDF** with a QR code that points to that site. They print it themselves at FedEx Office, a UPS Store, or at home.

**Goal: zero manual work per customer.** Kaeden should never have to touch an order. Everything from upload to live site to PDF download is automatic.

**We do not print or ship anything.** No print APIs, no fulfillment. Shipped premium cards may be added much later as an upsell; don't build for it now.

### Target customers (v1)
College students applying for internships, recruited athletes, and early-career people who want "something better than a resume."

## 2. Reference implementation

`/reference/` contains Kaeden's own working versions. Match their look and behavior.

- `reference/portfolio/index.html` (+ `media/`): his live site, copied from the OnlineResume repo on 2026-09-27 (newer than the original handoff copy: adds `media.position`, `fit: "contain"`, underlined section tabs, and the desktop footer peek). The slide data shape (`section`, `title`, `role`, `body`, `points`, `link`, `media`, `tint`), the carousel (current slide large, neighbors dimmed and peeking), section tabs, the "View my full resume" and "Download PDF" links, the Future Projects popup, and the phone-first layout are the baseline template.
- `reference/resume.pdf`: Kaeden's resume. Use it as the test input for resume parsing (M2); the parsed result should closely match the slides in `reference/portfolio/index.html`.
- **Business card design** (Kaeden to add an export as `reference/card-front.png` and `reference/card-back.png`): 3.5 × 2 in trim with ⅛ in bleed (3.75 × 2.25 in), black background, Archivo font.
  - Front: name top left in small, widely spaced caps (weight 600, wide stretch); one line under it in gold `#CFB87C` ("Electrical Engineering, UCCS"); phone and email bottom left in gray `#A9A6A0`.
  - Back: QR code centered on a white tile (about 1.2 in), with the site domain in small spaced gold caps underneath. Nothing else.
- Design tokens from the site: background `#000000`, ink `#EDEBE6`, muted `#8C8A85`, lines `#262626`, accent gold `#CFB87C`, font Archivo (Google Fonts, variable `wdth` 62–125).

## 3. Core user flow

1. **Landing** (`/`): what it is, an example (Kaeden's site), price, "Get started."
2. **Sign up / sign in.**
3. **Upload resume** (`/start`): PDF or DOCX, max 5 MB. Optional headshot.
4. **AI parse**: the server sends the resume text to the Claude API, which returns structured profile data (name, headline, contact, links) and an ordered list of slides grouped by resume section. Slides mirror the resume closely; the AI must not invent facts.
5. **Editor** (`/edit`) with live preview side by side (stacked on mobile):
   - Edit profile fields and every slide; add, remove, and reorder slides; upload a photo per slide.
   - Choose the URL slug (checked for uniqueness).
   - Choose what goes on the card (phone optional) and the accent color.
   - Preview the site at phone width and the card front and back.
6. **Checkout** via Stripe.
7. **After payment** (triggered by the Stripe webhook, not the redirect):
   - Profile is published at `BRAND.com/{slug}`.
   - Card PDFs are generated and stored.
   - Email sent: "Your site is live" with a site link, PDF links, and a printing guide.
8. **Dashboard** (`/dashboard`): site link, download PDFs, printing guide, edit site, scan count, subscription status.

Editing after launch updates the live site immediately. Card PDFs regenerate only when something printed on the card changes. The QR code never changes (see §5).

## 4. Tech stack

| Concern | Choice | Notes |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | |
| Styling | Tailwind CSS | App pages use Tailwind. Public profile pages use plain CSS ported 1:1 from the reference (`src/components/profile/profile.css`) so they match it exactly |
| Hosting | Vercel **Pro** | The Hobby plan is non-commercial only |
| Database | Railway Postgres + Drizzle ORM | Switched from Neon on 2026-09-27 (Kaeden already has Railway). Driver: `postgres` (postgres.js) with a small per-instance pool. Vercel connects over Railway's **public** URL (`DATABASE_PUBLIC_URL`), not the private `.railway.internal` one |
| Auth | Clerk | Decided 2026-09-27. `ClerkProvider` wraps only the signed-in app (`src/app/(app)`), not public pages |
| File storage | Vercel Blob | Resumes **private**; photos and PDFs public |
| AI | Anthropic API | Use tool use with a JSON schema for structured output. Check docs.claude.com for the current model names; a Sonnet-class model is right for parsing |
| Payments | Stripe Checkout + webhooks | |
| Email | Resend | |
| Card PDFs | `@react-pdf/renderer` | Vector output with embedded fonts. No headless Chrome |
| QR codes | `qrcode` npm package → SVG | Error correction level Q |
| Resume text extraction | `pdf-parse` (PDF), `mammoth` (DOCX) | |

## 5. Key design decisions (don't change without asking Kaeden)

1. **One multi-tenant app.** Every customer's site is the same code rendered from database rows. Never generate or deploy a separate site per customer.
2. **The QR code points to a permanent short URL we control: `BRAND.com/c/{code}`.**
   - `code` is a random 8-character ID assigned once per profile and never reused or changed.
   - The route looks up the profile, redirects (302) to the current `/{slug}`, and logs a scan.
   - This means customers can change their slug, add a custom domain later, or edit anything else, and **printed cards keep working.** This is the product's main promise; protect it.
3. **Cards never break, even if a subscription lapses.** If a profile is unpaid or lapsed, `/{slug}` shows a minimal contact page (name, headline, email) instead of a 404, and the owner sees a reactivate prompt when signed in. Only a takedown (§10) fully removes a page.
4. **The resume is the source of truth.** The AI parser keeps the resume's order and wording. It may shorten text to fit a slide but must never add accomplishments, numbers, or skills that aren't in the resume.
5. **Phone-first.** Almost every visitor arrives by scanning a QR code with a phone. Design and test public pages at 390px wide first.
6. **BRANDIT prints and ships cards (changed by Kaeden, Dec 2026).** Clients pick a design, material and quantity in the portal; Kaeden orders the print and it's shipped to them. No print partner yet (research: Gelato's API for automation, 4OVER4's reseller program for blind-shipped manual orders, MOO for premium). Material prices in `src/lib/card-materials.ts` are examples until then. The self-serve card PDFs still exist.

## 6. Data model (starting point)

```
users           id, auth_id, email, created_at
profiles        id, user_id, slug (unique), qr_code (unique, immutable), status (draft|active|lapsed|removed),
                name, headline, email, phone, show_phone_on_site, show_phone_on_card,
                links (jsonb: github, linkedin, website...), theme (jsonb: accent color, template id),
                resume_blob_url (private), resume_pdf_public_url (optional), noindex (bool),
                created_at, updated_at, published_at
slides          id, profile_id, position, section, title, role, body, points (jsonb string[]),
                link (jsonb {label, href} | null), media (jsonb {type: image|video, url} | null), tint
future_items    id, profile_id, position, title, body
cards           id, profile_id, template_id, version, fields_hash,
                pdf_bleed_url, pdf_trim_url, pdf_sheet_url, generated_at
scans           id, profile_id, scanned_at, user_agent_family, referrer (no IPs stored)
subscriptions   id, profile_id, stripe_customer_id, stripe_subscription_id, status, current_period_end
```

## 7. Routes

```
/                      landing page
/start                 upload resume (auth required)
/edit                  editor + live preview (auth required)
/dashboard             owner dashboard (auth required)
/[slug]                public profile page (server-rendered, cached, revalidated on edit)
/c/[code]              QR redirect + scan logging
/print-guide           public printing instructions
/terms, /privacy       legal pages
/api/resume/parse      POST: extract text → Claude → return draft profile + slides
/api/upload            signed upload for photos and resumes
/api/cards/generate    regenerate card PDFs for a profile
/api/stripe/checkout   create a Checkout session
/api/stripe/webhook    handle checkout.session.completed, invoice.paid, customer.subscription.updated/deleted
```

Reserve slugs that collide with routes or look official: `start, edit, dashboard, c, api, print-guide, terms, privacy, admin, login, signup, help, support, about, pricing`, and similar.

## 8. AI resume parsing

- Extract plain text from the upload, then call Claude with a tool whose input schema matches `{ profile, slides[], future_items[] }`.
- Instructions to the model:
  - Use only facts present in the resume. Never invent.
  - Keep the resume's section order: summary → education → projects → leadership/activities → work → skills → awards.
  - One slide per resume entry. `role` = position + organization + dates. `points` = the entry's bullets, lightly shortened (max about 5 per slide, about 220 characters each).
  - Extract URLs only if they appear in the resume.
- Validate the output with Zod. On failure, retry once, then fall back to an empty editor with the raw text shown so the user can fill it in.
- Rate limit: 5 parses per user per day. Keep resume files private; never expose them publicly unless the user turns on "Show my resume PDF on my site."
- Show a banner in the editor: "Review everything. The AI drafted this from your resume."

## 9. Business card PDFs

Generate three files per card version:

1. **`card-bleed.pdf`**: 2 pages (front, back), 3.75 × 2.25 in, content inside a 0.125 in safe zone from trim. For print shops that accept bleed.
2. **`card-trim.pdf`**: 2 pages at exactly 3.5 × 2 in. For FedEx Office "Quick Business Cards" upload (double-sided = a 2-page PDF).
3. **`card-sheet.pdf`**: US Letter, 10-up fronts on page 1 and matching backs on page 2 (mirrored layout for duplex), with crop marks. For home or self-serve printing.

Rules:
- The QR encodes `https://BRAND.com/c/{code}`, rendered as a vector, dark on a white tile with a 4-module quiet zone, at least 1.0 in printed.
- **Every generated QR must be verified** by decoding it (for example `jsqr` on a rasterized render) in the generation pipeline; fail loudly if it doesn't match.
- Embed fonts. No text under 8 pt. Enforce max lengths on card fields and shrink-to-fit within limits; block generation if text still overflows.
- The printing guide (`/print-guide`, also linked in emails and the dashboard) covers: which file to use where; choosing FedEx "Quick Business Cards" (same day or next day), not "Premium" (about 5 business days); matte, heavier stock recommended; printing at 100% (never "fit to page"); and scanning one card before cutting or taking the whole batch.

## 10. Trust, safety, privacy

- Phone number is optional and separately toggleable for the site and the card.
- Public pages get an optional `noindex` toggle so the page doesn't show up in search results.
- Terms of Service and Privacy Policy pages before launch (placeholder text is fine during development, clearly marked).
- An admin-only takedown switch (`status = removed`) and a "Report this page" link in public page footers that emails the admins.
- Sanitize all user text before rendering; allow only `https://` links.
- Uploaded images: max 8 MB, re-encoded to WebP around 1600px wide; reject slide photos under 600px wide.
- Never log IP addresses for scans.

## 11. Pricing (placeholder, owned by Kaeden)

Store prices in Stripe, not code. Assume **one-time setup fee + annual renewal** (the renewal keeps the site live). The card PDF is free to download and reprint forever.

## 12. Milestones

Work in order. Each milestone ends with a working deploy and its acceptance check passing. Update §14 as you go.

**M1: Foundation**
- Next.js app, Tailwind, Drizzle + Railway Postgres, auth, Vercel project with preview deploys.
- Public `/[slug]` page that renders a seed profile (Kaeden's content from `/reference`) and **matches the reference site** on phone and desktop.
- ✅ The seed profile at `/kaeden` looks and behaves like meetkaeden.site at 390px and 1400px.

**M2: Resume → draft**
- Upload, text extraction, Claude parsing, Zod validation, draft saved to the database.
- ✅ Uploading `reference/resume.pdf` produces slides that match his site's content, with no invented facts.

**M3: Editor**
- Edit all fields and slides, reorder, photo upload, slug picker, live preview.
- ✅ Every field on the public page can be changed in the editor, and the preview updates without a reload.

**M4: Cards**
- `/c/[code]` redirect with scan logging, the three PDF outputs, QR verification, card preview in the editor.
- ✅ All three PDFs open at the correct physical size; the QR decodes to the right URL; changing the slug doesn't change the QR.

**M5: Payments + launch flow**
- Stripe Checkout, webhook-driven publishing, Resend emails, dashboard, lapsed-state page.
- ✅ A test-mode purchase goes from upload to live site to emailed PDFs with no manual steps; cancelling the subscription shows the lapsed page, and the QR still resolves.

**M6: Launch polish**
- Landing page, print guide, terms and privacy, report link, admin takedown, reserved slugs, rate limits, error states, empty states.
- ✅ A stranger can complete the full flow on a phone without help.

**Later (not now):** multiple site and card templates, custom domains via the Vercel Domains API, scan analytics charts, team or school bulk accounts, shipped premium cards.

## 13. Conventions

- TypeScript strict mode. Zod for every external input (forms, API bodies, AI output, webhooks).
- Server components by default; client components only for interactive parts (editor, carousel).
- Secrets only in environment variables; never commit `.env*`.
- Small, focused commits with clear messages. Open a PR per milestone.
- Before finishing any task: typecheck, lint, test the changed flow at 390px wide, and check for console errors.
- Ask Kaeden before adding a paid service, changing anything in §5, or changing the data model in a way that breaks existing rows.

### Environment variables
```
DATABASE_URL
CLERK_SECRET_KEY, NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
BLOB_READ_WRITE_TOKEN
ANTHROPIC_API_KEY
STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, STRIPE_PRICE_SETUP, STRIPE_PRICE_ANNUAL
RESEND_API_KEY, EMAIL_FROM
NEXT_PUBLIC_SITE_URL          # e.g. https://BRAND.com
ADMIN_EMAILS                  # comma-separated, for takedowns and reports
VERCEL_TOKEN                  # Vercel access token for the team; buys and attaches client domains (secret)
VERCEL_TEAM_ID                # team_uKH9gwdcBVN1rpcixOW87VU1
DOMAIN_REGISTRANT             # JSON registrant contact for bought domains: {"firstName","lastName","email","phone":"+1...","address1","city","state","zip","country":"US","companyName"?}
DOMAIN_AUTO_RENEW             # optional; "false" turns off auto-renew on bought domains (default on)
```

## 14. Status

- [x] M1 Foundation (done 2026-09-30). Live at https://card-platform-mu.vercel.app (`/kaeden`, sign-up and sign-in verified).
  - Next.js 16 + Tailwind 4, Drizzle schema for every table in §6 (`drizzle/0000_init.sql`), Clerk sign-in with protected `/start`, `/edit`, `/dashboard` (placeholders), public `/[slug]` page with lapsed (contact-only) and draft/removed (404) states, reserved slugs, https-only link sanitizing.
  - `/kaeden` vs. the live site in Chromium at 390 and 1400 px: pixel-identical within antialiasing; arrows, arrow keys, swipe, section tabs, Future projects popup, and `tel:` links behave the same; no console errors; no horizontal scroll.
  - Deploys: `vercel-build` applies migrations and inserts the /kaeden seed if missing. `/healthz` shows which env vars the running deployment can see (set/missing only).
  - Without `DATABASE_URL` the app serves the built-in seed (`src/seed/kaeden.ts`) at `/kaeden`.
  - Font: Archivo is self-hosted (`src/fonts/`, from `@fontsource-variable/archivo`) via `next/font/local` instead of the Google Fonts stylesheet.
  - Clerk is on the development instance (`pk_test_`). Before launch: create a production instance on the real domain and swap in `pk_live_`/`sk_live_` keys. Consider enabling first/last name at sign-up.
  - Vercel env var gotcha: `NEXT_PUBLIC_*` vars must be type Config, and switching a var between Sensitive and Config can blank its value. Check `/healthz` after changing vars, and redeploy without the build cache.
- [x] M2 Resume → draft (live upload verified 2026-09-30). Still to do: Kaeden's line-by-line review of the AI draft against `reference/resume.pdf` for invented facts.
  - Flow: `/start` uploads the resume (private) and optional photo straight from the browser to Vercel Blob via `/api/upload` (Vercel caps request bodies at ~4.5 MB), then `/api/resume/parse` extracts text, asks Claude for a draft, validates it, and saves a `draft` profile. `/edit` shows the draft for review with the "Review everything" banner; `/preview` renders it exactly like the public page (owner only).
  - AI: `claude-sonnet-5-5` via `client.beta.messages.parse` with a Zod schema (structured outputs, the current replacement for "tool use with a JSON schema"), effort `medium`, server-side refusal fallback. Output goes through `src/lib/resume/normalize.ts` (app Zod schemas, https-only links, tints). Retried once; if both fail, the draft keeps the raw resume text for the editor.
  - PDF text: `unpdf` instead of `pdf-parse` (pdf-parse's worker file breaks inside the Next.js bundle; unpdf is built for serverless and gives the same text). DOCX: `mammoth`.
  - Photos: re-encoded with `sharp` to WebP, 1600px wide, min 600px; the headshot goes on the first slide (`fit: "contain"`). The Blob store is **private**, so photos are served through `/media/photos/...` (only that folder, immutable cache headers); resumes are never readable publicly.
  - Limits: 5 parses per user per 24h (`resume_parses` table). Re-uploading replaces a draft; published profiles are never overwritten.
  - Blob store is private and connected via OIDC (`BLOB_STORE_ID`, no `BLOB_READ_WRITE_TOKEN`), so uploads use presigned URLs (`handleUploadPresigned` + `uploadPresigned`, browser picks a random path inside the user's folder). `/healthz` reports both Blob credentials.
  - Verified locally with a fake Claude server: extraction of `reference/resume.pdf` inside the built server, retry after malformed output, link normalization, save and re-save, draft not public (404).
- [ ] M3 Editor: partly done
  - Designs (2026-09-30, Kaeden's request): 4 website layouts (`carousel` = Kaeden's site, `profile` = modeled on Bryson States's site, `timeline`, `gallery`) × 6 palettes, and 5 card designs, all in `src/lib/design.ts`, stored on `profiles.theme` ({templateId, paletteId, cardTemplateId}). Layouts live in `src/components/profile/*Template.tsx`; `ProfileView` picks one. Every color is a palette CSS variable; the default gold palette keeps `/kaeden` pixel-identical to meetkaeden.site (re-verified).
  - `profiles.facts` (up to 4 {label, value, detail}) feeds the Profile layout's stat grid; the AI drafts them from the resume.
  - Flow: dashboard has three options: Create website & card (`/create`: layout + colors, card design, resume upload; once per account), Update your website (`/edit`: change layout/colors with a live preview of your own site, review content), Print my business card (`/card`: card design picker, QR link, printing guide). `/start` is now only for re-uploading a draft.
  - `/examples/[template]?palette=&person=` renders fictional sample people (`src/seed/examples.ts`: John Doe, Maya Patel, Marcus Reed, Sofia Alvarez; different majors and stats, all text made up) in any design; each layout has its own default person. Photos are Unsplash stock loaded from images.unsplash.com (this dev environment can't reach Unsplash, so check them in a browser); `SafeImg` falls back to placeholder art if any image fails. Don't use Kaeden's name, photos, or content in examples. The landing page's "Sites I've built" section is the `WORK` list in `src/app/(app)/page.tsx` (first one featured, the rest in a two-column grid; screenshots in `public/examples/` at 2000x1250).
  - Style note from Kaeden: keep the app UI plain and editorial, not "AI-generated" looking: no glowing rings, pill chips, boxed card grids, or marketing slogans; square corners, thin rules, short copy.
  - Add content (`/edit`): add an entry (section, title, where/when, text, link, photo) or remove one; server actions `addEntry`/`removeEntry` in `src/lib/actions.ts`, scoped to the owner's profile. Several lines of text become bullet points.
  - "Don't have a resume?" (create flow step 3): `InterviewForm` asks the basics plus 7 questions (`src/lib/resume/questions.ts`), one per screen, typed or spoken (`VoiceTextarea`: browser Web Speech API; hidden where unsupported, with a tip to use the keyboard's dictation). Answers are kept in localStorage until the build succeeds. `/api/resume/interview` turns them into a transcript and drafts the site with the same prompt plus an interview note (clean up spoken wording, never add facts); shares the 5-per-day limit.
  - Editing (`/edit`): every entry has Edit (the same `EntryForm` as Add content, pre-filled; `updateEntry`), Add/Change/Remove photo (`setEntryPhoto`), and Remove. Name, headline, email, phone, and links are editable (`BasicsEditor`, `updateBasics`).
  - Also on `/edit`: ↑/↓ to reorder entries within a section and whole sections (`moveEntry`, `moveSection`; `reorder()` rewrites positions so each section's entries stay together, and runs after add/edit too); Key facts editor (up to 4, `updateFacts`); Web address picker (`updateSlug`: format, reserved, taken checks; the old address expires immediately with `revalidateTag(..., { expire: 0 })`; `/c/{code}` follows the new slug so printed cards keep working); Start over for drafts only (`startOver`: refused if any subscription row exists; deletes the profile, best-effort deletes its photos and resume from Blob, redirects to `/create`).
  - Verified against real Postgres by calling the actions directly (temporary auth bypass, not committed).
- [x] M4 Cards
  - `/c/[code]` redirect (302, scan logging without IPs), 5 card designs rendered in HTML/CSS at card proportions (`src/components/card/`), QR via `qrcode` (EC level Q, 4-module quiet zone). QR URLs use `NEXT_PUBLIC_SITE_URL` (falls back to the Vercel production URL): set it to the permanent domain before anyone prints.
  - PDFs (`src/lib/card-pdf/`, `@react-pdf/renderer`): `GET /api/cards/{trim|bleed|sheet}` for the signed-in owner, published (active or lapsed) sites only. Built on request from the current profile, not stored (so the `cards` table is unused): always matches the saved design and never goes stale. trim = 3.5 × 2 in, 2 pages; bleed = 3.75 × 2.25 in, 2 pages; sheet = Letter, 2 × 5 cards touching, bleed on the outer edge only, crop marks, backs mirrored for long-edge duplex.
  - Layout is computed in points (`layout.ts`, same proportions as `card.css`); text is measured with fontkit and shrunk/wrapped to fit (`fit.ts`: fewest lines first, nothing under 8 pt, breaks at spaces and after hyphens, long emails break before "@"). If it still doesn't fit, the route returns 422 with a message for the owner (`CardFitError`).
  - QR is drawn as one vector path from the `qrcode` module matrix, ~1.19 in tile. Every build decodes that exact matrix with `jsqr` and refuses to serve the file on mismatch (`QrVerifyError`). Verified by rasterizing the PDFs and decoding the QR from the images.
  - Fonts: static Archivo TTFs in `src/fonts/pdf/`, cut from the site's variable woff2 with fontTools (`instancer`, weight/width per design); traced into the route via `outputFileTracingIncludes`.
  - Photo design uses the site's first photo (sharp → square PNG), initials if none.
- [x] M5 Payments + launch flow
  - Stripe Checkout (`/api/stripe/checkout`, subscription mode): setup fee (`STRIPE_PRICE_SETUP`, first purchase only) + yearly renewal (`STRIPE_PRICE_ANNUAL`). Prices live in Stripe; the dashboard shows them via `priceSummary()`.
  - Publishing happens only in the webhook (`/api/stripe/webhook`, excluded from the Clerk proxy, verified by `STRIPE_WEBHOOK_SECRET`). Every event re-fetches the subscription from Stripe and syncs it (`syncSubscription` in `src/lib/stripe.ts`): active/trialing/past_due → profile active (sets published_at), canceled/unpaid/incomplete_expired/paused → lapsed, unless another subscription for the profile is active. Removed profiles are never changed. Note: billing period end is on subscription items in current Stripe API versions.
  - Webhook events to enable: checkout.session.completed, checkout.session.async_payment_succeeded, customer.subscription.created/updated/deleted, invoice.paid, invoice.payment_failed.
  - Billing portal (`/api/stripe/portal`) from the dashboard; lapsed sites get a Renew button (no setup fee).
  - Verified locally with a fake Stripe API (`STRIPE_API_HOST`) and real Postgres: bad signature rejected, publish, duplicate event, past_due grace, cancel → lapsed, renewal, late event for an old subscription.
  - Verified live in Stripe test mode (Oct 2026): checkout with 4242 card → site live, Manage billing opens the portal, cancel → paused + Renew. Annual price set; no setup fee for now. Checkout uses the Checkout Studio settings (see STRIPE_INTEGRATION_TODO.md).
  - Emails (`src/lib/email/`, Resend; env `RESEND_API_KEY`, `EMAIL_FROM`, optional `EMAIL_REPLY_TO`): "Your site is live" (draft → active; "back online" wording after a lapse) links the site and `/card` for the PDFs; "Your site is paused" (→ lapsed) links Renew; "Your payment didn't go through" on `invoice.payment_failed` for renewals only (not `subscription_create`), one per attempt, linking Stripe's hosted invoice. Sent to the owner's Clerk email (fallback: the site's contact email).
  - Each email is sent at most once: `email_log.dedupe_key` (`site_live:{sub}`, `site_paused:{sub}`, `payment_failed:{invoice}:{attempt}`) plus Resend's idempotency key. Email never blocks publishing or fails the webhook: a failed send is logged and dropped. Unconfigured → skipped.
  - Verified live (Oct 2026) with Resend's `onboarding@resend.dev` sender: the email arrived after a real test-mode payment. Before launch: verify the brand domain in Resend and switch `EMAIL_FROM` to it (resend.dev only delivers to the Resend account's own address).
  - Renewal reminders and receipts come from Stripe itself (Settings → Billing → Subscriptions and emails / Customer emails), not from us.
  - Verified locally with fake Stripe + fake Resend (`RESEND_BASE_URL`) and real Postgres: one live email per subscription, duplicates ignored, no email for a failed first payment, one per failed renewal attempt, Resend outage doesn't block pausing, "back online" after renewal.
- [ ] M6 Launch polish
  - Terms (`/terms`) and Privacy (`/privacy`): plain-language drafts written against what the app actually does (providers: Clerk, Vercel, Railway, Anthropic, Stripe, Resend; scan logging without IPs; paused-site behavior; auto-renewal and cancellation). Facts they depend on live in `src/lib/legal.ts` (business name, contact email, state, minimum age, `DRAFT` flag); null values show as bracketed placeholders and `DRAFT: true` shows a draft notice. Linked from the app footer and the Publish row ("By publishing, you agree…"). Have a lawyer review before launch.
  - The terms promise renewal reminder emails: turn on Stripe → Settings → Billing → "Send emails about upcoming renewals".
  - `scripts/check-proxy.mjs` now checks every page under `src/app/(app)`, not just signed-in ones (the shared layout uses Clerk).
  - Reports and takedowns: every public page ends with a "Report this page" strip (in the site's colors) linking to `/report?site={slug}` (public, outside Clerk). The form (`src/lib/report-actions.ts`: reason from `REPORT_REASONS`, optional details and email, honeypot, at most 20 stored per page per day) saves to `reports` and emails `ADMIN_EMAILS`. `/admin` (signed-in, 404 for anyone not in `ADMIN_EMAILS`) lists open reports grouped by site, taken-down sites, and a find-by-address box. Take down (`takeDown`): status `removed` (page and QR 404 immediately), remembers `removed_from_status`, closes the site's open reports, emails the owner. Restore (`restore`): status recomputed from billing (paying → active, else lapsed if it was ever published, else draft). Billing isn't touched by takedowns; cancel/refund in Stripe by hand. The owner's dashboard says the site was taken down.
  - Verified locally (real Postgres, fake Resend, temporary auth bypass not committed): form submit → stored + emailed to all admins; bad email and unknown site messages; honeypot and the daily cap drop silently; takedown → 404 on page and QR, reports actioned, owner emailed once (repeat takedown is a no-op); restore → active with a paying subscription, lapsed after cancel; non-admin gets "Not allowed".

### App design: Editorial (locked in, Oct 2026)
- Kaeden chose the Editorial look (after Raw Goods) for the whole app, not just the landing page. Don't redesign without asking.
- Tokens in `src/app/globals.css` (`@theme`, so they're CSS variables): bg `#f4f3ee` off-white paper, ink `#0e0e0e`, muted `#5e5d58`, line `#0e0e0e` (black 1px rules), accent `#1f4bff` electric blue (the token is still called `gold` for history). Archivo at normal width.
- Conventions: headings `font-semibold uppercase tracking-tight`; section labels are small boxed uppercase tags; primary buttons are black (`bg-ink text-bg`) and turn blue on hover; square corners (no `rounded-*` in app UI); errors `text-red-700`. Clerk uses its light theme with black primary and square corners.
- Landing (`/`): copy on the left, a spinnable 3D business card tipped onto its corner on the right (`src/components/landing/Card3D.tsx`: CSS 3D, floats and slowly spins, drag/swipe/arrow keys to turn, paused off screen, no auto-motion under reduced motion), then a black strip and a scrolling blue ticker (`Heroes.tsx`, `looks.css`). The Original/Cinematic/Brutal looks and the style switcher were tried and removed.
- Customers' public sites (`/[slug]`, previews, examples) and the card designs keep their own palettes; the app theme doesn't apply to them.

### Setup guide (dashboard)
- `src/app/(app)/(signed-in)/dashboard/SetupGuide.tsx`: a 4-step "Getting set up" tutorial at the top of the dashboard: make your site → check every line → publish → print and test your card. Steps check themselves off from real state (a site exists; published; at least one QR scan logged), the current step gets a blue edge and one button, and the guide disappears when all four are done (hidden for taken-down sites).

### Dashboard, editor, admin extras (Oct 2026)
- QR scans on the dashboard: total, last 7 days, last scan date (from `scans`), shown once published.
- "Hide from Google" checkbox on `/edit` (`setHiddenFromSearch` → `profiles.noindex` → `noindex, nofollow` robots meta on `/[slug]`). The site stays public.
- AI cost tracking: `resume_parses` stores `input_tokens`, `output_tokens`, `model` for every generation, summed over retries and failed attempts (`draftFromResumeText` uses `messages.create` and validates with Zod itself so a bad reply still reports usage). `/admin` shows generations, tokens, cost, and cost per generation for the last 30 days and all time, priced from `src/lib/ai-cost.ts` (update when prices change). Verified with a fake Claude API: one clean run $0.048; a failed attempt plus retry recorded as both ($0.096).
- `/print-guide` (public): which file to use, FedEx/UPS steps, home printing (100%, flip on long edge, cut marks), test scan, troubleshooting. Linked from `/card`, the setup guide, and the "you're live" email.

- End-to-end phone test passed (Oct 2026, Kaeden, test mode): sign up → create → publish → print → scan.

### Launch checklist (Kaeden asked to be reminded; most depend on the brand name/LLC)
- [ ] Form the LLC; pick the brand name and buy the domain
- [x] Set `ADMIN_EMAILS` in Vercel (done Oct 2026)
- [ ] Fill in `src/lib/legal.ts` (business name, contact email, state, refund policy), set `DRAFT: false`; lawyer review of /terms and /privacy
- [ ] Clerk → Legal/Compliance: require consent to /terms and /privacy at sign-up
- [x] Stripe renewal reminder emails and receipts turned on (Oct 2026; re-check after switching Stripe to live mode, settings are per mode)
- [ ] `NEXT_PUBLIC_SITE_URL` = the permanent domain (QR codes and emails use it) before anyone prints a card
- [ ] Resend: verify the domain, set `EMAIL_FROM` to it
- [ ] Switch Stripe and Clerk to live mode; real prices; replace `BRAND` in the app header/metadata

### Open decisions for Kaeden
- [ ] Brand name and domain
- [x] Clerk vs. Auth0: **Clerk**
- [x] Annual price created in Stripe (test mode); setup fee skipped for now
- [ ] Which business entity runs this (existing LLC or a new one)
- [ ] Legal page facts in `src/lib/legal.ts`: business name, public contact email, governing state (Colorado assumed), refund policy (drafted as: no refunds except where required or charged by mistake)
- [ ] Whether meetkaeden.site moves onto the platform as its first profile or stays separate

@AGENTS.md

## Client portal (done-for-you, added 2026-12, redesigned 2026-12-23)

BRANDIT builds sites for clients; the portal is the shared space between Kaeden and each client.

- `/portal`: for admins (ADMIN_EMAILS) this is **Kaeden's hub**: counts, a "Needs you" list (open domain requests with inline approve/decline, threads whose last message is from a client), every client in one row each (stage, site, domain, card, badges), an **Upload center**, all comments, domain request history, latest client uploads, Kaeden's own files, and "Add a client" (the client is emailed an invite). Clients see their project once they sign in with that email; sign-in and sign-up land here.
- `/portal/[id]` follows the pipeline: Kaeden meets the client, builds a first draft, then the client reviews it here. The layout depends on whether the project has a `siteUrl` (set by an admin in the status form). Everything stacks on phones.
  - **Before a draft:** domain | business card on top, then **"Pick a style you like"** (dashed box, says plainly these are ideas, not their site), then comments, dropbox. No site preview at all.
  - **Once a draft is shared:** **site preview | "What should I change?" comments** side by side on top, then domain | card, dropbox, the styles they picked.
  - The **progress bar (status) is always last.** The header still shows the current stage in one line.
  - **Site preview** (`SitePreview`): the `siteUrl` in a phone/desktop frame; tapping opens it on its current domain. Sites must allow framing (Vercel-hosted sites do).
  - **Domain** (`DomainPanel`, `src/lib/domains.ts`, left third of its row, stretched to the card box's height on desktop with its list scrolling): live availability and prices from Vercel's public registrar search (no token), ideas from the business name, or a typed search. BRANDIT covers up to `DOMAIN_ALLOWANCE` ($40) of the first year; the client pays any overage and all renewals (overage invoicing is manual for now). "I want this" creates a `domain_requests` row and emails admins. Admin "Approve & buy" re-checks the price, buys one year through the Vercel registrar API (charged to the team's card, auto-renew on), attaches it to the project's `vercelProject` and sets `siteUrl`; "Decline" emails the client the reason. Buying needs VERCEL_TOKEN, VERCEL_TEAM_ID and DOMAIN_REGISTRANT.
  - **Business card** (`CardStudio`, right two thirds): one box with two halves that line up (container query, side by side when the box is at least 580px wide). Left: the card in 3D (spin by dragging), cycling through 28 concepts (all landscape; no tall cards; `src/lib/card-concepts.ts`, rendered by `CardConcept` + `card-concepts.css`), corners (square by default, or rounded), editable wording. Right: how many (each amount shows its price in the chosen material) and what it's printed on (`src/lib/card-materials.ts`, example prices), then Save. One save stores design, wording, corners, material and quantity in `client_projects.card_design`. Card text scales by name length (`--cc-ns`/`--cc-ls`) and sizes in `cqw` inside a `.cc-wrap` container, so it fits at any card size.
  - **Custom cards** (`CustomCard.tsx`, under the card box). Clients get "Ask me for a custom card": an idea ("a fish on the front") plus up to 5 photos or sketches. It's saved as a `project_messages` row of kind `card` (tagged "card idea" in the thread and hub, emails admins, shows in "Needs you"); the attachments go to their dropbox. Admins instead get "Add a card you designed for them": a name, front image, optional back (JPG/PNG/WebP, 3.5 × 2). It creates a `custom_cards` row whose images are `project_files` with `purpose = 'card'` (kept out of the dropbox lists), emails the client, and shows **first** in their picker as "Made for you" with a "For you" tag, rendered on the same 3D card with their corners and paper finish. No back image means the back shows their QR code and site address. Picking one saves `card_design.design = "custom:<id>"` (checked to belong to the project) plus `designName` for the hub. Admins can remove a design (deletes its images). Wording on a custom design is part of the artwork, so the wording editor is hidden for it.
- Also on the page: **comments & suggestions** (emails the other side), **status** (6 stages + note + site link + Vercel project, admin-set and emailed), **dropbox** (photos, videos, PDFs, logos, Office files, zips; private Blob under `portal/{projectId}/`, served only to people on the project by `/api/portal/file/[id]`, 500 MB per file; non-image types always download, never render; files Kaeden shares are marked "From Kaeden" and email the client), and **website styles** picks.
- **Admin-only "Your files" section** on each project: that client's site image library and private files (`admin_files`, Blob under `admin/`, served admin-only by `/api/portal/admin-file/[id]`). Clients never see it.
- **Guided walkthrough** (`PortalTour`): spotlights each `[data-tour]` section on a person's first visit (remembered per browser), replays from "How this works". It only covers sections on screen, in page order, so it fits both layouts. Clients and admins get slightly different wording.
- `/portal/templates`: the 47 website starting points (`src/lib/site-templates.ts`, rendered by `src/components/site-templates/`), filterable by family; clients heart up to 12. Full previews at `/templates/[id]` (public, noindex). Photos are Unsplash with drawn-artwork fallback.
- Tables: `client_projects`, `project_files`, `project_messages` (0007); `domain_requests` + `client_projects.domain`, `.vercel_project` (0008); `admin_files` + `project_files.from_admin` (0009).

### Homepage and templates style rules (Dec 2026 de-slop pass; keep them)

- Homepage: no small label above the headline, no italics, a big headline that says what we do, Kaeden's name and one big photo in the hero, one button that says what happens, three menu links (Work, About, Contact), short copy. No made-up stats or reviews; add real reviews only when Kaeden sends them. Pricing is set per project at the first meeting (say so; no numbers).
- Link previews: `public/og.jpg` (1200x630) with Open Graph tags on the homepage only, so client sites don't inherit them. Regenerate if the headline or photo changes.
- Everywhere: never remove focus rings (`:focus-visible` in globals.css), button text never wraps, `svh` not `vh` for tall sections, shadows tinted toward the background colour, eased (multi-stop) gradient scrims, slashed zeros in code-style text, no thin weights on small text.
- Template sample content (`SAMPLE` in `site-templates.ts`): three nav links, short copy, prices on services, stats are facts from the story (not vanity metrics).
