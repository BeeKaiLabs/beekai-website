// Owner notifications through Resend (https://resend.com), plus small formatting helpers
// shared by the lead alert, the daily digest and the private inbox page.

import { SITE_URL } from "./knowledge.mts";

const env = (k: string) => (typeof process !== "undefined" ? process.env[k] : undefined);

export const TIME_ZONE = "America/New_York";

/** Escape text for HTML. Every piece of visitor or model text goes through this. */
export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const fmtTime = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
};

/** Public base URL of this deploy (production URL on Netlify, localhost in netlify dev). */
export function baseUrl(): string {
  return (env("URL") ?? SITE_URL).replace(/\/$/, "");
}

export const inboxUrl = (conversationId?: string) =>
  `${baseUrl()}/admin/chats${conversationId ? `#c-${encodeURIComponent(conversationId)}` : ""}`;

/** Send an email to the owner. Returns false (and logs a warning) when email is not configured. */
export async function sendOwnerEmail(subject: string, html: string, text: string): Promise<boolean> {
  const key = env("RESEND_API_KEY");
  const to = (env("CHAT_ALERT_EMAIL") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!key || !to.length) {
    console.warn("chat: RESEND_API_KEY or CHAT_ALERT_EMAIL not set, email skipped");
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(10_000),
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      from: env("CHAT_ALERT_FROM") ?? "Buzz <onboarding@resend.dev>",
      to,
      subject,
      html,
      text,
    }),
  });
  if (!res.ok) throw new Error(`resend ${res.status}`);
  return true;
}

/** Shared email wrapper: simple, inline-styled, readable in every mail client. */
export function emailShell(title: string, body: string): string {
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#faf7f3;font-family:Arial,Helvetica,sans-serif;color:#3a3631">
<div style="max-width:640px;margin:0 auto;background:#fff;border:1px solid #f3e3d8;border-radius:16px;padding:24px">
<p style="margin:0 0 4px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#b8430a">Buzz &middot; website chat</p>
<h1 style="margin:0 0 16px;font-size:20px;line-height:1.3">${esc(title)}</h1>
${body}
</div></body></html>`;
}
