// Conversation log for the website chat, stored in Netlify Blobs.
// One record per visitor session (store "chat-log", key = session id).
// saveChat never throws: a logging or email problem must never break the chat.

import { getStore } from "@netlify/blobs";
import { emailShell, esc, fmtTime, inboxUrl, sendOwnerEmail } from "./mail.mts";

export type Turn = { role: "user" | "assistant"; content: string; time: string };
export type ChatRecord = {
  id: string;
  started: string;
  updated: string;
  page: string;
  turns: Turn[];
  alerted?: string; // time the lead alert was sent (one per conversation)
};

type Msg = { role: "user" | "assistant"; content: string };

export const CHAT_STORE = "chat-log";
export const chatStore = () => getStore({ name: CHAT_STORE, consistency: "strong" });

const MAX_TURNS_STORED = 200; // ~100 exchanges; older turns are dropped
const SESSION_RE = /^[A-Za-z0-9-]{8,64}$/;

// Contact details a visitor may leave in a message.
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
// US phone: 555-123-4567, (555) 123 4567, +1 555.123.4567, 5551234567. Not part of a longer number or a $ amount.
const PHONE_RE = /(?<![\d$])(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}(?!\d)/;

export const hasContactDetails = (text: string) => EMAIL_RE.test(text) || PHONE_RE.test(text);

/** Session id from the widget header; a random id when it is missing or malformed. */
export function sessionId(req: Request): string {
  const id = (req.headers.get("x-chat-session") ?? "").trim();
  return SESSION_RE.test(id) ? id : crypto.randomUUID();
}

function pageFrom(req: Request): string {
  const ref = req.headers.get("referer") ?? "";
  try {
    const u = new URL(ref);
    return u.pathname + u.search;
  } catch {
    return "";
  }
}

export async function saveChat(messages: Msg[], reply: string, req: Request): Promise<void> {
  try {
    const last = messages[messages.length - 1];
    if (!last || last.role !== "user") return;

    const store = chatStore();
    const id = sessionId(req);
    const now = new Date().toISOString();
    const rec: ChatRecord = ((await store.get(id, { type: "json" })) as ChatRecord | null) ?? {
      id,
      started: now,
      updated: now,
      page: pageFrom(req),
      turns: [],
    };

    rec.turns.push({ role: "user", content: last.content, time: now }, { role: "assistant", content: reply, time: now });
    if (rec.turns.length > MAX_TURNS_STORED) rec.turns = rec.turns.slice(-MAX_TURNS_STORED);
    rec.updated = now;

    const needsAlert = !rec.alerted && hasContactDetails(last.content);
    if (needsAlert) rec.alerted = now; // mark before sending so a slow email can't cause a second alert
    await store.setJSON(id, rec);

    if (needsAlert) {
      try {
        await sendLeadAlert(rec);
      } catch (err) {
        console.error("chat-log: lead alert failed", String((err as Error)?.message ?? err));
      }
    }
  } catch (err) {
    console.error("chat-log: save failed", String((err as Error)?.message ?? err));
  }
}

/** All saved conversations, newest activity first. Reads in small parallel batches. */
export async function listChats(): Promise<ChatRecord[]> {
  const store = chatStore();
  const { blobs } = await store.list();
  const out: ChatRecord[] = [];
  for (let i = 0; i < blobs.length; i += 10) {
    const batch = await Promise.all(
      blobs.slice(i, i + 10).map((b) => store.get(b.key, { type: "json" }) as Promise<ChatRecord | null>),
    );
    for (const r of batch) if (r && Array.isArray(r.turns)) out.push(r);
  }
  return out.sort((a, b) => b.updated.localeCompare(a.updated));
}

// ---------- rendering shared by emails ----------

export function transcriptHtml(rec: ChatRecord): string {
  return rec.turns
    .map((t) => {
      const user = t.role === "user";
      return `<div style="margin:0 0 8px;padding:10px 12px;border-radius:12px;background:${user ? "#fff1e8" : "#f6f5f3"}">
<div style="font-size:11px;color:#6b655e;margin-bottom:2px">${user ? "Visitor" : "Buzz"} &middot; ${esc(fmtTime(t.time))}</div>
<div style="font-size:14px;line-height:1.5;white-space:pre-wrap">${esc(t.content)}</div></div>`;
    })
    .join("\n");
}

export const transcriptText = (rec: ChatRecord) =>
  rec.turns.map((t) => `${t.role === "user" ? "Visitor" : "Buzz"} (${fmtTime(t.time)}): ${t.content}`).join("\n\n");

async function sendLeadAlert(rec: ChatRecord): Promise<void> {
  const link = inboxUrl(rec.id);
  const html = emailShell(
    "A visitor left contact details",
    `<p style="margin:0 0 16px;font-size:14px;line-height:1.5">Started ${esc(fmtTime(rec.started))}${
      rec.page ? ` on <strong>${esc(rec.page)}</strong>` : ""
    }. <a href="${esc(link)}" style="color:#b8430a;font-weight:bold">Open in the chat inbox</a></p>
${transcriptHtml(rec)}`,
  );
  const text = `A visitor left contact details in the website chat.\nOpen: ${link}\n\n${transcriptText(rec)}`;
  await sendOwnerEmail("Buzz lead: a visitor left contact details", html, text);
}
