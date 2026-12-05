"use server";

import { and, count, eq, gte } from "drizzle-orm";
import { z } from "zod";
import { db, hasDatabase } from "@/db";
import { inquiries } from "@/db/schema";
import { notifyInquiry } from "./email";
import { NEEDS } from "./inquiries";

export type InquiryState = { ok: boolean; name?: string; error?: string } | null;

const Inquiry = z.object({
  name: z.string().trim().min(1, "Add your name.").max(120),
  email: z.email("That email doesn't look right.").max(200),
  phone: z.string().trim().max(40).default(""),
  need: z.enum(NEEDS, { message: "Pick what you're looking for." }),
  message: z.string().trim().max(4000, "Keep the message under 4,000 characters.").default(""),
  website: z.string().default(""), // honeypot: hidden from people, filled by bots
});

const PER_EMAIL_PER_DAY = 5; // more than this from one address is dropped quietly

// "Tell me about your project" on the home page. Saved, then emailed to ADMIN_EMAILS.
export async function submitInquiry(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  const parsed = Inquiry.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  const r = parsed.data;
  const first = r.name.split(/\s+/)[0];
  if (r.website) return { ok: true, name: first }; // bot
  if (!hasDatabase()) return { ok: false, error: "The form isn't working right now. Please email me instead." };

  const email = r.email.toLowerCase();
  const since = new Date(Date.now() - 24 * 3600 * 1000);
  const [{ n }] = await db()
    .select({ n: count() })
    .from(inquiries)
    .where(and(eq(inquiries.email, email), gte(inquiries.createdAt, since)));
  if (n >= PER_EMAIL_PER_DAY) return { ok: true, name: first };

  const [saved] = await db()
    .insert(inquiries)
    .values({ name: r.name, email, phone: r.phone || null, need: r.need, message: r.message })
    .returning({ id: inquiries.id });
  const sent = await notifyInquiry({ id: saved.id, name: r.name, email, phone: r.phone || null, need: r.need, message: r.message }).catch((err) => {
    console.error("Inquiry email failed", err);
    return false;
  });
  if (sent) await db().update(inquiries).set({ emailed: true }).where(eq(inquiries.id, saved.id));
  return { ok: true, name: first };
}
