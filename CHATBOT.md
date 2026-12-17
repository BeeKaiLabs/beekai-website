# Buzz: the website chatbot

Branch `KA_ai-chatbot-dec13` adds **Buzz**, an AI assistant on every page of the site, plus a private back office that saves chats, alerts you about leads and sends a daily AI summary.

## What's new

| Feature | What it does |
| :-- | :-- |
| Buzz chatbot | Answers visitors' questions about BeeKai, 24/7, from our own facts only |
| Chat window design | Light, floating "cloud" window in BeeKai orange with a soft honeycomb background |
| Saved conversations | Every chat is stored, one record per visitor session |
| Lead alerts | Instant email when a visitor types an email address or US phone number |
| Daily AI digest | Morning email: summary, who needs a reply, themes, gaps in Buzz's knowledge, top 3 actions |
| Private inbox | `/admin/chats`, password protected: all digests and all conversations, searchable |

### 1. Buzz chatbot

- An "Ask Buzz" button in the bottom-right corner of every page opens the chat.
- Buzz answers **only from `netlify/functions/chat/knowledge.mts`**. If the answer isn't there, it says it doesn't know and points to the contact form.
- It never invents prices: any dollar amount not found in the knowledge file is replaced with a link to the pricing page.
- Only links to our own site are kept. They show as page names, for example "Pricing" or "Free preview".
- It replies in the visitor's language, says it is an AI when asked, and declines off-topic requests.
- Built-in limits:
  - each message is at most 600 characters;
  - each IP address can send at most 10 messages per minute;
  - there is a daily cap (default 500);
  - only the last 8 messages are sent to the AI.
- Quick-question buttons ("How much is a website?" and others) are shown before the first message.
- The conversation stays when the visitor moves between pages. It is cleared when they close the browser tab.
- Works with Gemini (what the live site uses), Anthropic Claude or OpenAI. The provider is chosen by environment variables.

### 2. Chat window design

- A light, frosted-glass window with soft shadows and rounded corners. It is clearly visible above both the dark hero and the white sections.
- The header title "Buzz" is in brand orange. A small honeycomb (from the hero) fills the window and the "Ask Buzz" button.
- On phones (480px wide or less) it opens as a bottom sheet.
- Accessibility:
  - full keyboard use, with Esc to close and visible focus rings;
  - text contrast meets WCAG AA;
  - animations turn off for visitors who prefer reduced motion.

### 3. Saved conversations

- Each visitor tab gets a random session id. Every question and Buzz's answer are saved under it, with the time and the page the chat started on.
- Chats are stored in **Netlify Blobs** (store `chat-log`). It's built into Netlify, so no database is needed.
- Under the chat input, visitors see: "Chats are saved so we can follow up and improve our service."
- Saving happens after the reply is sent. If saving fails, the chat still works.

### 4. Lead alerts

- The first time a visitor types an email address or US phone number, you get an email right away, with the full conversation and a link that opens it in the inbox.
- At most one alert per conversation.
- Emails are sent with **Resend** (resend.com). The free plan allows 3,000 emails a month and 100 a day, far more than this sends.

### 5. Daily AI digest

- Runs every day at 13:00 UTC: 8 AM New York in winter, 9 AM in summer.
- Reads conversations updated since the last run (the first run covers the last 7 days). No new chats means no email.
- The AI returns:
  - a short summary;
  - recurring themes;
  - **who needs a reply**, rated "today", "this week" or "low";
  - questions Buzz answered poorly, with what to add to the knowledge file;
  - the top 3 actions for you.
- Email subject: "Buzz digest: N chat(s) need a reply today" when something is urgent, otherwise "Buzz digest: N new conversation(s)".
- Every digest is also saved and shown in the inbox. If the AI step fails, you still get an email listing the chats.

### 6. Private inbox: `/admin/chats`

- Log in with username `admin` and the password from `CHAT_ADMIN_PASSWORD`.
- Shows the latest digest first, then earlier digests (collapsed), then every conversation, newest first, with a search box.
- Links in emails and digests open the exact conversation.
- Conversations where contact details were left are tagged "contact left". Times are New York time.
- The page is never indexed by search engines and never cached.

## Files

| File | Purpose |
| :-- | :-- |
| `src/layouts/components/ChatWidget.astro` | The chat window, the "Ask Buzz" button and their styles |
| `src/layouts/Base.astro` | Adds the chat window to every page |
| `netlify/functions/chat/chat.mts` | `/api/chat`: Buzz's rules, safety checks and AI call |
| `netlify/functions/chat/knowledge.mts` | **Everything Buzz knows.** Keep in sync with the website |
| `netlify/functions/chat/log.mts` | Saves conversations, detects contact details, sends the lead alert |
| `netlify/functions/chat/digest.mts` | Digest prompt, checks and email layout |
| `netlify/functions/chat/ai.mts` | Picks the AI provider; AI call used by the digest |
| `netlify/functions/chat/mail.mts` | Sends email through Resend; shared formatting |
| `netlify/functions/chat-digest.mts` | Scheduled job that runs the daily digest |
| `netlify/functions/chat-inbox.mts` | The private `/admin/chats` page |
| `netlify.toml` | Tells Netlify where the functions are |

## Settings (environment variables)

Set these in Netlify under **Project configuration → Environment variables**, or from the project folder with `netlify env:set NAME "value"`. `netlify dev` loads them automatically, so you don't need a `.env` file. After changing a setting, redeploy, or restart `netlify dev` when working locally.

**Needed**

| Variable | What it's for |
| :-- | :-- |
| `GEMINI_API_KEY` | AI key for Buzz and the digest (already set). Or use `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` |
| `RESEND_API_KEY` | Sends lead alerts and digests (resend.com → API Keys, "Sending access") |
| `CHAT_ALERT_EMAIL` | Where alerts and digests go. Until a domain is verified in Resend, this must be the email you signed up to Resend with. Several addresses: separate with commas |
| `CHAT_ADMIN_PASSWORD` | Password for `/admin/chats` (username `admin`). Use a long, unique one |

**Optional**

| Variable | Default | What it's for |
| :-- | :-- | :-- |
| `CHAT_MODEL` | provider's small model | Model Buzz uses (already set on Netlify) |
| `CHAT_DIGEST_MODEL` | provider's small model | Model the digest uses |
| `CHAT_ALERT_FROM` | `Buzz <onboarding@resend.dev>` | Sender address, once your own domain is verified in Resend |
| `CHAT_PROVIDER` | picked from the key that is set | Force `gemini`, `anthropic` or `openai` |
| `CHAT_DAILY_CAP` | `500` | Max chat messages per day before Buzz sends people to the contact form |
| `CHAT_MAX_TOKENS` | `400` | Max length of a Buzz reply |
| `CHAT_TEMPERATURE` | provider default | How varied Buzz's wording is |
| `CHAT_ALLOWED_ORIGINS` | the site's own address | Extra sites allowed to call `/api/chat`, comma separated |

## Run it locally

Requires Node.js 22+, the Netlify CLI (`npm install -g netlify-cli`), and a project linked to Netlify (`netlify link`, done once).

```bash
npm install
npx astro dev stop   # only if Astro is already running on port 4321
netlify dev
```

Open **`http://localhost:8888`**, not 4321. Port 4321 is Astro alone, without the chat function, so Buzz can only reply with an error there.

Chats saved locally stay on your computer and never mix with the live site. Local chats use the real AI key, so each message uses a little of its quota.

### Test checklist

1. **Chat:** open `http://localhost:8888`, click "Ask Buzz" and ask "How much is a website?". You should get prices with "Pricing" and "Free preview" links.
2. **Lead alert:** send `please email me at test@example.com`. An email arrives within seconds, or the terminal shows `email skipped` if Resend isn't set up.
3. **Digest:** in a second terminal run:
   ```bash
   netlify functions:invoke chat-digest
   ```
   A digest email arrives. Running it again right away says "no new conversations".
4. **Inbox:** open `http://localhost:8888/admin/chats` and log in with `admin` and your password. You should see the digest and your test chat, and "Open conversation" should jump to it.
5. **Before committing:**
   ```bash
   npm run astro-check
   npm run build
   ```

## Deploy

1. Set the needed environment variables in Netlify (see above).
2. Commit, push and merge this branch. Netlify builds and deploys automatically.
3. On the live site, chat once with a test email to check the alert, then open `https://beekai.netlify.app/admin/chats`.
4. The first digest arrives the next morning at 13:00 UTC.

The chatbot needs Netlify (Functions, Blobs and scheduled functions). The rest of the site is still static.

## Common changes

| To change | Edit |
| :-- | :-- |
| What Buzz knows (services, prices, process) | `netlify/functions/chat/knowledge.mts`. Update it whenever the website changes |
| Buzz's rules | `SYSTEM_PROMPT` in `netlify/functions/chat/chat.mts` |
| Greeting, bot name, quick questions, contact and privacy links | Props at the top of `ChatWidget.astro`, or pass them in `Base.astro`: `<ChatWidget greeting="..." />` |
| Colors, corners, honeycomb | `--bk-chat-*` variables at the top of the `<style>` block in `ChatWidget.astro` |
| Digest time | `schedule` at the bottom of `netlify/functions/chat-digest.mts` (UTC, cron format) |
| What the digest looks for | `SYSTEM` prompt in `netlify/functions/chat/digest.mts` |

## Open items before launch

- **Buzz tells visitors it can't see their contact details.** When someone types a phone number or email, Buzz says it "cannot see or take down" it. That's no longer true now that chats are saved and you get alerted. Update rule 5 in `SYSTEM_PROMPT` so Buzz says the team will follow up.
- **Privacy policy:** mention that chats are saved and may contain contact details (`src/content/pages/english/privacy.md`).
- **How long chats are kept:** chats are currently kept indefinitely. Consider deleting them automatically after, for example, 12 months.
- **Resend sender:** with the default sender, emails only go to your Resend signup address. To send from and to any address, buy a domain and verify it in Resend.
- **"Powered by Netlify" badge:** Netlify adds this to free-plan sites, outside our code. Turn it off under Project configuration → General → Powered by Netlify badge. If the switch is locked, a paid plan is needed.
- **Volume limits:** the digest must finish within Netlify's 30-second limit for scheduled jobs. It sends the AI about 60,000 characters of the newest chats; older ones are still listed. The inbox loads every chat. All of this is fine at small-business volume but needs paging if chats reach the thousands.
