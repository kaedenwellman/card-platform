import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { CardTemplateId, PaletteId, TemplateId } from "../lib/design";

// Shapes stored in jsonb columns. Validated with Zod at the edges (see src/lib/validation.ts).
export type ProfileLinks = {
  github?: string;
  linkedin?: string;
  website?: string;
};
export type ProfileTheme = {
  templateId?: TemplateId; // website layout, see src/lib/design.ts (default "carousel")
  paletteId?: PaletteId; // color palette (default "gold")
  cardTemplateId?: CardTemplateId; // business card design (default "classic")
  accent?: string; // optional hex override of the palette's accent
};
// Key facts shown in the "profile" layout's stat grid, e.g. { label: "Major", value: "Data Analytics" }.
export type ProfileFact = { label: string; value: string; detail?: string };
export type SlideLink = { label: string; href: string };
export type SlideMedia = {
  type: "image" | "video";
  url: string;
  position?: string; // CSS object-position
  fit?: "cover" | "contain"; // images only
};

export const profileStatus = pgEnum("profile_status", ["draft", "active", "lapsed", "removed"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
};

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  authId: text("auth_id").notNull().unique(), // Clerk user id
  email: text("email").notNull(),
  ...timestamps,
});

export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    slug: text("slug").notNull(),
    // Printed on cards via /c/{qrCode}. Assigned once, never changed or reused.
    qrCode: text("qr_code").notNull(),
    status: profileStatus("status").notNull().default("draft"),

    name: text("name").notNull(),
    headline: text("headline").notNull().default(""),
    email: text("email").notNull().default(""),
    phone: text("phone"),
    showPhoneOnSite: boolean("show_phone_on_site").notNull().default(true),
    showPhoneOnCard: boolean("show_phone_on_card").notNull().default(true),
    links: jsonb("links").$type<ProfileLinks>().notNull().default({}),
    theme: jsonb("theme").$type<ProfileTheme>().notNull().default({}),
    facts: jsonb("facts").$type<ProfileFact[]>().notNull().default([]),

    resumeBlobUrl: text("resume_blob_url"), // private
    resumeText: text("resume_text"), // extracted text, shown beside the editor
    resumePdfPublicUrl: text("resume_pdf_public_url"), // shown only if the owner opts in
    noindex: boolean("noindex").notNull().default(false),

    ...timestamps,
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    // Takedowns: the status to go back to if an admin restores the page, and when it was removed.
    removedFromStatus: profileStatus("removed_from_status"),
    removedAt: timestamp("removed_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("profiles_slug_idx").on(t.slug), uniqueIndex("profiles_qr_code_idx").on(t.qrCode)],
);

export const slides = pgTable(
  "slides",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    section: text("section").notNull(),
    title: text("title").notNull(),
    role: text("role").notNull().default(""),
    body: text("body"),
    points: jsonb("points").$type<string[]>().notNull().default([]),
    link: jsonb("link").$type<SlideLink | null>(),
    media: jsonb("media").$type<SlideMedia | null>(),
    tint: text("tint").notNull().default("#2a2f45"),
  },
  (t) => [index("slides_profile_idx").on(t.profileId, t.position)],
);

// One row per resume upload attempt; used for the per-user daily parse limit.
export const resumeParses = pgTable(
  "resume_parses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    ok: boolean("ok").notNull().default(false),
    error: text("error"),
    // Claude API usage for this generation (all attempts), for cost tracking. Null if no AI call ran.
    inputTokens: integer("input_tokens"),
    outputTokens: integer("output_tokens"),
    model: text("model"),
  },
  (t) => [index("resume_parses_user_idx").on(t.userId, t.createdAt)],
);

export const futureItems = pgTable(
  "future_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    title: text("title").notNull(),
    body: text("body").notNull().default(""),
  },
  (t) => [index("future_items_profile_idx").on(t.profileId, t.position)],
);

export const cards = pgTable("cards", {
  id: uuid("id").primaryKey().defaultRandom(),
  profileId: uuid("profile_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  templateId: text("template_id").notNull().default("classic"),
  version: integer("version").notNull(),
  fieldsHash: text("fields_hash").notNull(),
  pdfBleedUrl: text("pdf_bleed_url"),
  pdfTrimUrl: text("pdf_trim_url"),
  pdfSheetUrl: text("pdf_sheet_url"),
  generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
});

// No IP addresses, ever.
export const scans = pgTable(
  "scans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    scannedAt: timestamp("scanned_at", { withTimezone: true }).notNull().defaultNow(),
    userAgentFamily: text("user_agent_family"),
    referrer: text("referrer"),
  },
  (t) => [index("scans_profile_idx").on(t.profileId, t.scannedAt)],
);

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  profileId: uuid("profile_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  stripeCustomerId: text("stripe_customer_id").notNull(),
  stripeSubscriptionId: text("stripe_subscription_id").unique(),
  status: text("status").notNull(),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
});

// One row per email we've sent, keyed so webhook retries and duplicate events never send twice
// (e.g. "live:sub_123", "payment_failed:in_456:2").
export const emailLog = pgTable("email_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  profileId: uuid("profile_id").references(() => profiles.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  dedupeKey: text("dedupe_key").notNull().unique(),
  sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
});

// "Report this page" submissions from public sites. No IP or browser details are stored.
export const reportStatus = pgEnum("report_status", ["open", "dismissed", "actioned"]);

export const reports = pgTable(
  "reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    reason: text("reason").notNull(),
    details: text("details").notNull().default(""),
    reporterEmail: text("reporter_email"),
    status: reportStatus("status").notNull().default("open"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (t) => [index("reports_status_idx").on(t.status, t.createdAt), index("reports_profile_idx").on(t.profileId, t.createdAt)],
);

// Messages from the contact form on the home page ("Tell me about your project"). Kept here so
// nothing is lost if the email to ADMIN_EMAILS fails.
export const inquiries = pgTable(
  "inquiries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    need: text("need").notNull(),
    message: text("message").notNull().default(""),
    emailed: boolean("emailed").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("inquiries_created_idx").on(t.createdAt), index("inquiries_email_idx").on(t.email, t.createdAt)],
);

// ---------- Client portal (done-for-you projects) ----------
// Kaeden adds a project for a client's email; when someone signs in with that email they see it
// at /portal. Stages are shown to the client as a progress bar.
export const projectStage = pgEnum("project_stage", ["kickoff", "content", "design", "build", "review", "launched"]);

export const clientProjects = pgTable(
  "client_projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientEmail: text("client_email").notNull(), // lowercase; the client signs in with this
    clientName: text("client_name").notNull().default(""),
    businessName: text("business_name").notNull().default(""),
    stage: projectStage("stage").notNull().default("kickoff"),
    statusNote: text("status_note").notNull().default(""), // what's happening right now, from Kaeden
    siteUrl: text("site_url"), // preview or live link, once there is one
    templatePicks: jsonb("template_picks").$type<string[]>().notNull().default([]),
    // The client's saved business card: a concept design (src/lib/card-concepts.ts), their wording,
    // and the material and quantity they'd like (src/lib/card-materials.ts).
    cardDesign: jsonb("card_design").$type<{
      design: string; // a concept id, or "custom:<custom_cards.id>"
      designName?: string; // display name at save time (custom designs have no concept entry)
      palette?: string;
      name: string;
      line: string;
      phone: string;
      email: string;
      material?: string;
      quantity?: number;
      corners?: string;
    } | null>(),
    domain: text("domain"), // the site's custom domain once bought and connected
    vercelProject: text("vercel_project"), // Vercel project hosting the client's site; bought domains are attached to it
    ...timestamps,
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("client_projects_email_idx").on(t.clientEmail)],
);

// "dropbox": shown in the project's dropbox. "card": the image of a custom card design (see custom_cards).
export const filePurpose = pgEnum("file_purpose", ["dropbox", "card"]);

export const projectFiles = pgTable(
  "project_files",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => clientProjects.id, { onDelete: "cascade" }),
    uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
    pathname: text("pathname").notNull(), // private Blob path under portal/
    fileName: text("file_name").notNull(),
    contentType: text("content_type").notNull(),
    size: integer("size").notNull(),
    fromAdmin: boolean("from_admin").notNull().default(false), // Kaeden shared it with the client
    purpose: filePurpose("purpose").notNull().default("dropbox"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("project_files_project_idx").on(t.projectId, t.createdAt)],
);

// "card": a client asking for a custom business card design ("a fish on the front").
export const messageKind = pgEnum("message_kind", ["comment", "concern", "update", "card"]);

export const projectMessages = pgTable(
  "project_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => clientProjects.id, { onDelete: "cascade" }),
    authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    fromAdmin: boolean("from_admin").notNull().default(false),
    kind: messageKind("kind").notNull().default("comment"),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("project_messages_project_idx").on(t.projectId, t.createdAt)],
);

// Domains a client asks for from the portal. Kaeden approves (bought through the Vercel registrar
// and attached to the project's Vercel site) or declines. BRANDIT covers up to the allowance of
// the first year's price; the client pays the rest and all renewals.
export const domainRequestStatus = pgEnum("domain_request_status", ["requested", "purchased", "declined", "failed"]);

export const domainRequests = pgTable(
  "domain_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => clientProjects.id, { onDelete: "cascade" }),
    domain: text("domain").notNull(),
    price: doublePrecision("price").notNull(), // first year, USD, at the time of the request
    renewalPrice: doublePrecision("renewal_price"),
    covered: doublePrecision("covered").notNull(), // what BRANDIT pays of the first year
    clientPays: doublePrecision("client_pays").notNull(),
    status: domainRequestStatus("status").notNull().default("requested"),
    note: text("note").notNull().default(""), // decline reason or purchase error
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
  },
  (t) => [index("domain_requests_project_idx").on(t.projectId, t.createdAt)],
);

// Kaeden's own files, never shown to clients: "private" (notes, contracts, exports; optionally
// tagged to a client) and "site" (the image library for building a client's website).
export const adminFileKind = pgEnum("admin_file_kind", ["private", "site"]);

export const adminFiles = pgTable(
  "admin_files",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id").references(() => clientProjects.id, { onDelete: "set null" }),
    kind: adminFileKind("kind").notNull(),
    pathname: text("pathname").notNull(), // private Blob path under admin/
    fileName: text("file_name").notNull(),
    contentType: text("content_type").notNull(),
    size: integer("size").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("admin_files_project_idx").on(t.projectId, t.createdAt), index("admin_files_kind_idx").on(t.kind, t.createdAt)],
);

// Business card designs Kaeden made for one client (from a call, or a client's card idea). They
// show first in that client's design cycler as "Made for you"; picking one saves
// card_design.design = "custom:<id>". Images live in project_files with purpose "card".
export const customCards = pgTable(
  "custom_cards",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => clientProjects.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    frontFileId: uuid("front_file_id")
      .notNull()
      .references(() => projectFiles.id, { onDelete: "cascade" }),
    backFileId: uuid("back_file_id").references(() => projectFiles.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("custom_cards_project_idx").on(t.projectId, t.createdAt)],
);
