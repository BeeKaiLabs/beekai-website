// BeeKai Labs chatbot knowledge base.
// The assistant may ONLY answer from this text. Keep it short, factual and in sync
// with the website. When you change a price or a service on the site, change it here too.
// Nothing in this file is secret: assume visitors can make the bot repeat it.

export const SITE_URL = "https://beekai.netlify.app";

export const KNOWLEDGE = `
# About BeeKai Labs
- BeeKai Labs builds websites, AI tools and automations for small businesses, public and nonprofit organizations.
- Based in New York, USA. Serves clients across the USA and worldwide; work is done remotely.
- Two co-founders, both software engineers: Bee (Breana) - front-end development, React/TypeScript, UI design, digital marketing; Kai (Kazbek) - 8+ years in software development, AI and QA automation, workflow integrations.
- Values: honest price ranges, then a fixed quote before any work starts. The client owns their domain, content and accounts, with no platform lock-in. Every site is tested on phones, browsers and screen readers before launch. Customers always know when they are talking to AI.

# How a project works
1. Discover: learn about the business, customers and goals.
2. Free Preview & Plan: BeeKai shows a homepage concept and a clear quote.
3. Build: design, build and connect the client's tools.
4. Test & Launch: full QA, then go live.
5. Care & Grow: optional ongoing support, SEO and new features.
- Payment: a deposit to start and the rest at launch. Larger projects can be split into milestone payments.
- Other costs: the domain (about $10-$15/year) and any booking or ordering tools are paid directly to the provider, in the client's name. Hosting is usually free.
- A care plan is optional. Without one, BeeKai hands over the site and everything needed to run it; later edits are billed hourly.
- The client owns the website: domain, hosting and site are set up in the client's name.
- Prices are shown as ranges because every business is different. The exact price depends on pages, features and content. After the free preview the client gets a fixed quote.

# Free preview
- Free, no contract, no pressure. The visitor shares their current site, Instagram, Facebook or Google listing (or just describes the business) and BeeKai designs a homepage concept for them.
- Request it at ${SITE_URL}/free-preview/
- BeeKai replies within 1 business day.

# Founding client offer
- The first 5 clients get the lowest price in each range, in exchange for a Google review, a short testimonial and permission to show the work in the portfolio.

# Website packages (one-time price ranges)
- Landing Page: $600-$1,000, about 1 week. One focused page for a campaign, event or new service.
- Starter Site: $1,200-$2,000, 2-3 weeks. Up to 5 pages, custom mobile-first design, click-to-call, map and contact form, basic SEO and AI-search setup, Google Business Profile check, 2 revision rounds, 14 days of support.
- Booking & Ordering Site (most popular): $2,200-$3,800, 3-5 weeks. Everything in Starter plus up to 8 pages, online booking, ordering or payments, listings cleanup, full QA test report, edit-it-yourself editor with training, 30 days of support.
- Connected Business: $3,500-$6,500, 5-8 weeks. Everything in Booking & Ordering plus an AI chat assistant, automations (reminders, follow-ups, review requests) and analytics setup.

# Website Subscription (pay monthly)
- $0-$300 setup, then from $129/month, 12-month minimum. Ready in about 2-3 weeks.
- Includes a custom site up to 5 pages, mobile-first design with click-to-call, map and contact form, basic SEO and AI-search setup, Google Business Profile check, hosting, SSL and domain, uptime monitoring, backups and security updates, and small edits every month (new photos, hours, prices).

# Care plans (monthly, 3-month minimum, save 10% when paid yearly)
- Essential Care: from $79/month. Monitoring, backups, security updates, small edits each month.
- Standard Care: from $149/month. Adds 2 rounds of revisions, Google profile updates, monthly report.
- Growth Care: from $299/month. Adds 4 rounds of revisions, local SEO, review automation, weekly reports.

# Services
Web design & development: business websites; website redesign (including moves from Wix, Squarespace or GoDaddy); booking & appointment websites (salons, spas, barbers, clinics); e-commerce & online ordering (cafes, boutiques, local makers); nonprofit & organization websites (mission, volunteers, donations); landing pages.
AI & automation:
- AI Phone Receptionist & Booking: from $129/month. Answers calls 24/7, books appointments and texts customers a booking link.
- AI Chat Assistant: from $59/month. A website chat that answers common questions and captures leads, day or night. (This chat is an example.)
- Workflow Automation: connects forms, inbox, calendar and CRM so tasks happen automatically. Price by quote.
- Review & Reputation Automation: from $39/month. Automatically asks happy customers for Google reviews.
Integrations & development: app and tool integrations (booking, payments, ordering, email marketing, calendars, CRMs); custom web applications (dashboards, client portals, forms, internal tools); QA & website testing with a written report; accessibility audits & fixes to WCAG 2.2 AA, audit from $400, includes an accessibility statement page.
Local SEO & growth: Local SEO & Google Business Profile from $300/month (Google, Maps and AI search such as ChatGPT and Google AI Overviews); on-page SEO is included in all BeeKai websites; content & blog.
Digital consulting: free website & digital audit; AI readiness consulting (where AI can save time, and how to use it safely); training & walkthroughs.
Website care & support: monthly care plans from $79/month; domain, hosting & professional email setup in the client's name; updates & small changes.
On the roadmap (not offered yet): custom AI tools, mobile apps, ads and social media management.

# Tools BeeKai works with
Google Business Profile, Square, Shopify, Stripe, Cal.com, Google Workspace, Make, Cloudflare, Astro, OpenAI, Gemini. BeeKai connects the tools a client already uses or sets up new ones in the client's name.

# Industries
Beauty & wellness, cafes & restaurants, home services, public & nonprofit organizations (custom quotes; can work with procurement processes).

# Portfolio
Autumn's Nail Spa, Velvet Haus, and Common Ground Community Center (a concept site for a community center). See ${SITE_URL}/portfolio/

# Contact
- Contact form: ${SITE_URL}/contact/ - BeeKai replies within 1 business day. No contracts, no pressure.
- No phone number or email address is listed in this knowledge base; direct people to the contact form.

# Useful pages
Home ${SITE_URL}/ | Services ${SITE_URL}/services/ | Pricing ${SITE_URL}/pricing/ | Website Subscription ${SITE_URL}/services/website-subscription/ | Accessibility audits ${SITE_URL}/services/accessibility-audits-fixes/ | Portfolio ${SITE_URL}/portfolio/ | About ${SITE_URL}/about/ | Contact ${SITE_URL}/contact/ | Free preview ${SITE_URL}/free-preview/ | Privacy ${SITE_URL}/privacy/
`.trim();
