// Plain transactional emails: a short message, one button, a text version. Light background,
// because dark emails render badly in many mail apps. Everything user-supplied is escaped.

export type Message = { subject: string; html: string; text: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout({ heading, paragraphs, button, footer }: { heading: string; paragraphs: string[]; button: { label: string; href: string }; footer?: string }) {
  const p = (html: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.5;color:#2b2a27">${html}</p>`;
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#f4f2ee">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ee"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:6px"><tr><td style="padding:32px 28px;font-family:Helvetica Neue,Helvetica,Arial,sans-serif">
<h1 style="margin:0 0 20px;font-size:22px;line-height:1.25;color:#111111">${heading}</h1>
${paragraphs.map(p).join("\n")}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 8px"><tr><td style="background:#111111;border-radius:4px">
<a href="${esc(button.href)}" style="display:inline-block;padding:12px 22px;font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none">${esc(button.label)}</a>
</td></tr></table>
${footer ? `<p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#77736b">${footer}</p>` : ""}
</td></tr></table>
</td></tr></table>
</body></html>`;
}

const firstName = (name: string) => name.trim().split(/\s+/)[0] || "there";

export function siteLiveEmail({
  name,
  siteUrl,
  cardUrl,
  printGuideUrl,
  again,
}: {
  name: string;
  siteUrl: string;
  cardUrl: string;
  printGuideUrl: string;
  again: boolean;
}): Message {
  const subject = again ? "Your site is back online" : "Your site is live";
  const lead = again ? "Thanks for renewing. Your site is back online at:" : "Your site is live at:";
  return {
    subject,
    html: layout({
      heading: `Hi ${esc(firstName(name))}, ${again ? "you're back online" : "you're live"}`,
      paragraphs: [
        `${lead}<br><a href="${esc(siteUrl)}" style="color:#111111">${esc(siteUrl.replace(/^https?:\/\//, ""))}</a>`,
        again
          ? "Cards you've already printed work again; their QR code never changed."
          : "Your business card files are ready. Download them, then print at FedEx Office (choose &ldquo;Quick Business Cards&rdquo;), a UPS Store, or at home.",
        `Before printing a whole batch, print one card and scan its QR code with your phone. <a href="${esc(printGuideUrl)}" style="color:#111111">Printing guide</a>`,
      ],
      button: { label: "Get my card files", href: cardUrl },
      footer: "You can edit your site any time. Changes show up right away, and printed cards keep working.",
    }),
    text: [
      `Hi ${firstName(name)},`,
      "",
      `${lead} ${siteUrl}`,
      "",
      again
        ? "Cards you've already printed work again; their QR code never changed."
        : `Your business card files are ready: ${cardUrl}`,
      "Print one card and scan its QR code with your phone before printing a whole batch.",
      `Printing guide: ${printGuideUrl}`,
    ].join("\n"),
  };
}

export function paymentFailedEmail({ name, payUrl, siteUrl }: { name: string; payUrl: string; siteUrl: string }): Message {
  return {
    subject: "Your payment didn't go through",
    html: layout({
      heading: `Hi ${esc(firstName(name))}, your payment didn't go through`,
      paragraphs: [
        "We couldn't charge your card for your site's renewal. We'll try again over the next few days.",
        `Your site at <a href="${esc(siteUrl)}" style="color:#111111">${esc(siteUrl.replace(/^https?:\/\//, ""))}</a> stays up in the meantime. To keep it that way, update your card or pay now.`,
      ],
      button: { label: "Update payment", href: payUrl },
    }),
    text: [
      `Hi ${firstName(name)},`,
      "",
      "We couldn't charge your card for your site's renewal. We'll try again over the next few days.",
      `Your site (${siteUrl}) stays up in the meantime. Update your card or pay here: ${payUrl}`,
    ].join("\n"),
  };
}

export function sitePausedEmail({ name, renewUrl }: { name: string; renewUrl: string }): Message {
  return {
    subject: "Your site is paused",
    html: layout({
      heading: `Hi ${esc(firstName(name))}, your site is paused`,
      paragraphs: [
        "Your subscription ended, so your site now shows only your name and contact details. Your content is saved.",
        "Printed cards still work: their QR code opens that contact page. Renew and everything comes back right away.",
      ],
      button: { label: "Renew my site", href: renewUrl },
    }),
    text: [
      `Hi ${firstName(name)},`,
      "",
      "Your subscription ended, so your site now shows only your name and contact details. Your content is saved.",
      "Printed cards still work: their QR code opens that contact page.",
      `Renew here and everything comes back right away: ${renewUrl}`,
    ].join("\n"),
  };
}

export function reportReceivedEmail({
  siteName,
  siteUrl,
  reason,
  details,
  reporterEmail,
  adminUrl,
}: {
  siteName: string;
  siteUrl: string;
  reason: string;
  details: string;
  reporterEmail: string | null;
  adminUrl: string;
}): Message {
  const from = reporterEmail ? `From ${reporterEmail}.` : "No reply address given.";
  return {
    subject: `Report: ${siteName} (${reason})`,
    html: layout({
      heading: "A page was reported",
      paragraphs: [
        `<strong>${esc(siteName)}</strong><br><a href="${esc(siteUrl)}" style="color:#111111">${esc(siteUrl.replace(/^https?:\/\//, ""))}</a>`,
        `<strong>Reason:</strong> ${esc(reason)}`,
        details ? `<strong>Details:</strong> ${esc(details).replace(/\n/g, "<br>")}` : "No details given.",
        esc(from),
      ],
      button: { label: "Review in admin", href: adminUrl },
    }),
    text: [`A page was reported: ${siteName} (${siteUrl})`, `Reason: ${reason}`, details ? `Details: ${details}` : "No details given.", from, "", `Review: ${adminUrl}`].join("\n"),
  };
}

export function siteRemovedEmail({ name, contact, termsUrl }: { name: string; contact: string | null; termsUrl: string }): Message {
  const appeal = contact
    ? `If you think this is a mistake, email ${contact} and we'll take another look.`
    : "If you think this is a mistake, reply to this email and we'll take another look.";
  return {
    subject: "Your site was taken down",
    html: layout({
      heading: `Hi ${esc(firstName(name))}, your site was taken down`,
      paragraphs: [
        "We removed your site because it broke our Terms of Service. It's no longer visible, and its QR code no longer opens it.",
        esc(appeal),
      ],
      button: { label: "Read the Terms", href: termsUrl },
    }),
    text: [
      `Hi ${firstName(name)},`,
      "",
      "We removed your site because it broke our Terms of Service. It's no longer visible, and its QR code no longer opens it.",
      appeal,
    ].join("\n"),
  };
}

// To the owner (ADMIN_EMAILS) when someone sends the contact form. Reply goes straight to them.
export function inquiryEmail({ name, email, phone, need, message }: { name: string; email: string; phone: string | null; need: string; message: string }): Message {
  const rows: [string, string][] = [
    ["Name", name],
    ["Email", email],
    ["Phone", phone || "(not given)"],
    ["Looking for", need],
  ];
  const html = `<!doctype html>
<html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:24px 16px;background:#f7f1e8;font-family:Helvetica Neue,Helvetica,Arial,sans-serif;color:#2b2420">
<div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:8px;padding:28px">
<h1 style="margin:0 0 18px;font-size:20px">New project inquiry from ${esc(name)}</h1>
<table role="presentation" cellpadding="0" cellspacing="0" style="font-size:15px;line-height:1.5;margin-bottom:16px">
${rows.map(([k, v]) => `<tr><td style="padding:2px 14px 2px 0;color:#7a6e64">${k}</td><td>${esc(v)}</td></tr>`).join("\n")}
</table>
<p style="margin:0;font-size:15px;line-height:1.55;white-space:pre-wrap">${esc(message || "(no message)")}</p>
<p style="margin:20px 0 0;font-size:13px;color:#7a6e64">Reply to this email to answer ${esc(name.split(/\s+/)[0] || name)} directly.</p>
</div></body></html>`;
  const text = [`New project inquiry from ${name}`, "", ...rows.map(([k, v]) => `${k}: ${v}`), "", message || "(no message)"].join("\n");
  return { subject: `New inquiry: ${name} (${need})`, html, text };
}

// Client-portal notices: a new message, upload, or status change. One short note and a link.
export function portalEmail({ heading, lines, link, linkLabel }: { heading: string; lines: string[]; link: string; linkLabel: string }): Message {
  return {
    subject: heading,
    html: layout({ heading: esc(heading), paragraphs: lines.map((l) => esc(l).replace(/\n/g, "<br>")), button: { label: linkLabel, href: link } }),
    text: [heading, "", ...lines, "", `${linkLabel}: ${link}`].join("\n"),
  };
}
