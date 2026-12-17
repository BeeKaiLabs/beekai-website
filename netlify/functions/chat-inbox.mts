// Private chat insights page - Netlify Function at /admin/chats.
// HTTP Basic Auth: user "admin", password from the CHAT_ADMIN_PASSWORD environment variable.
// Shows the latest AI digest, earlier digests, then every saved conversation (newest first, searchable).
// Every conversation has an anchor #c-<id>, so links in digests and emails open it directly.

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { listChats, type ChatRecord } from "./chat/log.mts";
import { listDigests, urgentCount, type Digest, type Urgency } from "./chat/digest.mts";
import { esc, fmtTime } from "./chat/mail.mts";

const env = (k: string) => (typeof process !== "undefined" ? process.env[k] : undefined);

const PRIVATE_HEADERS = {
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
  "referrer-policy": "no-referrer",
  "x-frame-options": "DENY",
  "x-content-type-options": "nosniff",
};

const sha = (s: string) => createHash("sha256").update(s).digest();
const same = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));

function authorized(req: Request, password: string): boolean {
  const h = req.headers.get("authorization") ?? "";
  if (!h.startsWith("Basic ")) return false;
  let decoded = "";
  try {
    decoded = Buffer.from(h.slice(6), "base64").toString("utf8");
  } catch {
    return false;
  }
  const i = decoded.indexOf(":");
  if (i < 0) return false;
  // Compare both parts every time (no early exit) so timing does not reveal which one was wrong.
  const userOk = same(decoded.slice(0, i), "admin");
  const passOk = same(decoded.slice(i + 1), password);
  return userOk && passOk;
}

// ---------- rendering ----------

const URGENCY_CLASS: Record<Urgency, string> = { today: "u-today", "this week": "u-week", low: "u-low" };

function digestHtml(d: Digest): string {
  const r = d.result;
  const head = `<p class="meta">${d.conversations.length} conversation(s), ${esc(fmtTime(d.from))} to ${esc(fmtTime(d.to))}</p>`;
  if (!r) return `${head}<p class="warn">The AI summary failed (${esc(d.error ?? "unknown error")}). The conversations are listed below.</p>`;
  let html = head;
  if (r.summary) html += `<p class="summary">${esc(r.summary)}</p>`;
  if (r.actions.length) html += `<h3>Top actions</h3><ol>${r.actions.map((a) => `<li>${esc(a)}</li>`).join("")}</ol>`;
  html += `<h3>Needs your attention (${r.important.length})</h3>`;
  html += r.important.length
    ? `<div class="cards">${r.important
        .map(
          (i) => `<div class="card"><span class="urg ${URGENCY_CLASS[i.urgency]}">${esc(i.urgency)}</span>
<p><strong>${esc(i.who)}</strong>: ${esc(i.why)}</p><p>Action: ${esc(i.action)}</p>
<a href="#c-${esc(i.conversationId)}">Open conversation</a></div>`,
        )
        .join("")}</div>`
    : `<p>Nothing needs a personal reply.</p>`;
  if (r.themes.length) html += `<h3>Themes</h3><ul>${r.themes.map((t) => `<li>${esc(t.topic)} <span class="muted">(${t.count})</span></li>`).join("")}</ul>`;
  if (r.knowledgeGaps.length)
    html += `<h3>Knowledge gaps</h3><ul>${r.knowledgeGaps
      .map((g) => `<li><strong>${esc(g.question)}</strong>${g.suggestion ? ` &rarr; ${esc(g.suggestion)}` : ""}</li>`)
      .join("")}</ul>`;
  return html;
}

function conversationHtml(c: ChatRecord): string {
  const firstQ = c.turns.find((t) => t.role === "user")?.content ?? "";
  const search = [c.page, ...c.turns.map((t) => t.content)].join(" ").toLowerCase();
  const turns = c.turns
    .map(
      (t) => `<div class="msg ${t.role === "user" ? "msg-user" : "msg-bot"}"><div class="msg-meta">${
        t.role === "user" ? "Visitor" : "Buzz"
      } &middot; ${esc(fmtTime(t.time))}</div><div class="msg-text">${esc(t.content)}</div></div>`,
    )
    .join("");
  return `<details class="conv" id="c-${esc(c.id)}" data-search="${esc(search)}">
<summary><span class="when">${esc(fmtTime(c.updated))}</span>${c.alerted ? `<span class="tag">contact left</span>` : ""}
<span class="q">${esc(firstQ.slice(0, 140))}</span>
<span class="muted">${esc(c.page || "unknown page")} &middot; ${c.turns.length} messages &middot; started ${esc(fmtTime(c.started))}</span></summary>
<div class="turns">${turns}</div></details>`;
}

function page(digests: Digest[], chats: ChatRecord[], nonce: string): string {
  const [latest, ...earlier] = digests;
  const latestHtml = latest
    ? `<section class="panel"><h2>Latest digest <span class="muted">${esc(fmtTime(latest.created))}</span>${
        urgentCount(latest) ? ` <span class="urg u-today">${urgentCount(latest)} need a reply today</span>` : ""
      }</h2>${digestHtml(latest)}</section>`
    : `<section class="panel"><h2>Latest digest</h2><p class="muted">No digest yet. The first one runs at 13:00 UTC after the first chats.</p></section>`;
  const earlierHtml = earlier.length
    ? `<section><h2>Earlier digests</h2>${earlier
        .map((d) => `<details class="panel"><summary>${esc(fmtTime(d.created))} &middot; ${d.conversations.length} conversation(s)</summary>${digestHtml(d)}</details>`)
        .join("")}</section>`
    : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Buzz chat inbox</title>
<style>
:root{--accent:#b8430a;--soft:#fff1e8;--line:#f0e4da;--text:#3a3631;--muted:#6b655e}
*{box-sizing:border-box}body{margin:0;background:#faf7f3;color:var(--text);font:15px/1.55 system-ui,-apple-system,"Segoe UI",Arial,sans-serif}
main{max-width:920px;margin:0 auto;padding:32px 20px 64px}h1{margin:0 0 4px;font-size:24px}h2{font-size:18px;margin:32px 0 12px}h3{font-size:15px;margin:20px 0 8px}
.panel{background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px;margin:0 0 12px}.panel h2{margin-top:0}
details.panel>summary{cursor:pointer;font-weight:600}.muted,.meta{color:var(--muted);font-size:13px;font-weight:400}.summary{font-size:16px}
.warn{background:#fdecea;border-radius:10px;padding:10px 12px}a{color:var(--accent);font-weight:600}
.cards{display:grid;gap:10px}.card{border:1px solid var(--line);border-radius:12px;padding:12px 14px}.card p{margin:4px 0}
.urg{display:inline-block;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;padding:2px 8px;border-radius:999px;vertical-align:middle}
.u-today{background:#fdecea;color:#b42318}.u-week{background:var(--soft);color:var(--accent)}.u-low{background:#f2f1ee;color:var(--muted)}
.search{width:100%;padding:12px 16px;border:1px solid var(--line);border-radius:999px;font:inherit;margin:0 0 12px;background:#fff}
.search:focus{outline:2px solid var(--accent);outline-offset:2px}
.conv{background:#fff;border:1px solid var(--line);border-radius:14px;margin:0 0 8px}.conv[hidden]{display:none}
.conv>summary{cursor:pointer;padding:12px 16px;display:grid;gap:2px}.conv:target{border-color:var(--accent);box-shadow:0 0 0 3px rgba(255,106,26,.15)}
.when{font-weight:600}.q{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tag{justify-self:start;font-size:11px;font-weight:700;background:#fdecea;color:#b42318;border-radius:999px;padding:1px 8px}
.turns{padding:0 16px 16px;display:grid;gap:8px}.msg{max-width:85%;padding:10px 12px;border-radius:14px}
.msg-user{justify-self:end;background:var(--soft)}.msg-bot{background:#f6f5f3}.msg-meta{font-size:11px;color:var(--muted)}.msg-text{white-space:pre-wrap;overflow-wrap:anywhere}
</style></head><body><main>
<h1>Buzz chat inbox</h1><p class="muted">Private. Times are New York time. ${chats.length} conversation(s) saved.</p>
${latestHtml}${earlierHtml}
<section><h2>All conversations</h2>
<label for="q" class="muted">Search conversations</label>
<input id="q" class="search" type="search" placeholder="Search words, pages, emails…" autocomplete="off">
<p id="none" class="muted" hidden>No conversations match.</p>
${chats.map(conversationHtml).join("\n") || `<p class="muted">No conversations yet.</p>`}
</section></main>
<script nonce="${nonce}">
const openHash=()=>{const id=decodeURIComponent(location.hash.slice(1));const el=id&&document.getElementById(id);if(el&&el.tagName==="DETAILS"){el.hidden=false;el.open=true;el.scrollIntoView({block:"start"});}};
addEventListener("hashchange",openHash);openHash();
const q=document.getElementById("q"),none=document.getElementById("none"),convs=[...document.querySelectorAll(".conv")];
q.addEventListener("input",()=>{const v=q.value.trim().toLowerCase();let n=0;for(const c of convs){const hit=!v||c.dataset.search.includes(v);c.hidden=!hit;if(hit)n++;}none.hidden=n>0;});
</script></body></html>`;
}

// ---------- handler ----------

export default async (req: Request): Promise<Response> => {
  const password = env("CHAT_ADMIN_PASSWORD");
  if (!password) return new Response("Inbox is not configured (set CHAT_ADMIN_PASSWORD).", { status: 503, headers: PRIVATE_HEADERS });
  if (!authorized(req, password)) {
    return new Response("Authentication required", {
      status: 401,
      headers: { ...PRIVATE_HEADERS, "www-authenticate": 'Basic realm="Buzz chat inbox", charset="UTF-8"' },
    });
  }
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: PRIVATE_HEADERS });

  try {
    const [digests, chats] = await Promise.all([listDigests(), listChats()]);
    const nonce = randomBytes(16).toString("base64");
    return new Response(page(digests, chats, nonce), {
      headers: {
        ...PRIVATE_HEADERS,
        "content-type": "text/html; charset=utf-8",
        "content-security-policy": `default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      },
    });
  } catch (err) {
    console.error("chat-inbox: failed", String((err as Error)?.message ?? err));
    return new Response("Could not load conversations.", { status: 500, headers: PRIVATE_HEADERS });
  }
};

export const config = {
  path: ["/admin/chats", "/admin/chats/"],
};
