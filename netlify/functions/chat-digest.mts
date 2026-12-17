// Daily AI digest of website chats - Netlify Scheduled Function.
// Runs at 13:00 UTC (8 AM New York in winter, 9 AM in summer).
// Reads conversations updated since the last run (first run: last 7 days), asks the AI for a summary,
// saves the digest in Blobs ("chat-digests") and emails it to the owner. No new chats = no email.
// Test locally: netlify functions:invoke chat-digest

import { listChats } from "./chat/log.mts";
import {
  analyse,
  digestEmailHtml,
  digestEmailText,
  digestSubject,
  getLastRun,
  saveDigest,
  setLastRun,
  type Digest,
} from "./chat/digest.mts";
import { sendOwnerEmail } from "./chat/mail.mts";

const FIRST_RUN_DAYS = 7;

export default async (): Promise<Response> => {
  const now = new Date().toISOString();
  try {
    const since = (await getLastRun()) ?? new Date(Date.now() - FIRST_RUN_DAYS * 86_400_000).toISOString();
    const chats = (await listChats()).filter((c) => c.updated > since);
    if (!chats.length) {
      console.log("chat-digest: no new conversations since", since);
      return new Response("No new conversations", { status: 200 });
    }

    const digest: Digest = {
      id: now,
      created: now,
      from: since,
      to: now,
      conversations: chats.map((c) => ({ id: c.id, started: c.started, page: c.page, turns: c.turns.length })),
      result: null,
    };
    try {
      digest.result = await analyse(chats);
    } catch (err) {
      // Still save and send the list of chats, so nothing is missed.
      digest.error = String((err as Error)?.message ?? err);
      console.error("chat-digest: AI step failed", digest.error);
    }

    await saveDigest(digest);
    try {
      await sendOwnerEmail(digestSubject(digest), digestEmailHtml(digest), digestEmailText(digest));
    } catch (err) {
      console.error("chat-digest: email failed", String((err as Error)?.message ?? err));
    }
    await setLastRun(now);
    console.log(`chat-digest: ${chats.length} conversation(s) summarised`);
    return new Response(`Digest saved: ${chats.length} conversation(s)`, { status: 200 });
  } catch (err) {
    console.error("chat-digest: failed", String((err as Error)?.message ?? err));
    return new Response("Digest failed", { status: 500 });
  }
};

export const config = {
  schedule: "0 13 * * *",
};
