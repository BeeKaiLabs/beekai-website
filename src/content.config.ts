import { defineCollection } from "astro:content";
import config from ".astro/config.generated.json";
import { button, ctaSectionSchema, sectionsSchema } from "./sections.schema";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

const portfolioFolder = config.settings.portfolioFolder || "portfolio";
const blogFolder = config.settings.blogFolder || "blog";

// Universal Page Schema
export const page = z.object({
  title: z.string(),
  author: z.string().optional(),
  categories: z.array(z.string()).default(["others"]).optional(),
  tags: z.array(z.string()).default(["others"]).optional(),
  date: z.date().optional(), // example date format 2022-01-01 or 2022-01-01T00:00:00+00:00 (Year-Month-Day Hour:Minute:Second+Timezone)
  description: z.string().optional(),
  image: z.string().optional(),
  draft: z.boolean().optional(),
  button: button.optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  robots: z.string().optional(),
  excludeFromSitemap: z.boolean().optional(),
  excludeFromCollection: z.boolean().optional(),
  customSlug: z.string().optional(),
  canonical: z.string().optional(),
  keywords: z.array(z.string()).optional(),
  disableTagline: z.boolean().optional(),
  customPage: z.boolean().optional(), // true: the page has its own route file in src/pages
  ...sectionsSchema,
});

// Pages collection schema
const pagesCollection = defineCollection({
  loader: glob({ base: "./src/content/pages", pattern: "**/*.{md,mdx}" }),
  schema: page,
});

// Data file helper: one YAML file per data set in src/content/data
const dataFile = (name: string) => file(`./src/content/data/${name}.yml`);

// Service groups
const serviceGroupsCollection = defineCollection({
  loader: dataFile("service-groups"),
  schema: z.object({
    order: z.number(),
    title: z.string(),
    fullTitle: z.string(),
    contactCta: ctaSectionSchema,
    summary: z.string(),
    headline: z.string(),
    intro: z.string(),
    icon: z.string(), // Lucide line icon (nav, footer, /services and fallback)
    illustration: z.string().optional(), // Illustrated SVG in src/assets/images/services, used on the homepage cards
  }),
});

// Services
const servicesCollection = defineCollection({
  loader: dataFile("services"),
  schema: z.object({
    order: z.number(),
    group: z.string(), // id of a service group
    title: z.string(),
    summary: z.string(),
    cardText: z.string().optional(), // Card text on /services (defaults to summary)
    badge: z.string().optional(),
    priceNote: z.string().optional(),
    showCard: z.boolean().default(true),
    inMenu: z.boolean().default(false), // Also listed in the header dropdown and footer
    metaTitle: z.string(),
    metaDescription: z.string(),
    intro: z.string(),
    includesTitle: z.string().optional(),
    includes: z
      .array(
        z.union([
          z.string(),
          z.object({ text: z.string(), highlight: z.boolean().optional() }),
        ]),
      )
      .default([]),
    whoFor: z.string().optional(),
    price: z.array(z.string()).default([]),
    sections: z
      .array(
        z.object({
          placement: z.enum(["afterIntro", "afterIncludes", "afterPrice"]),
          type: z.enum(["callout", "note", "cards"]),
          title: z.string(),
          text: z.string().optional(),
          note: z.string().optional(), // Line under the cards
          items: z
            .array(
              z.object({
                title: z.string(),
                text: z.string(),
                label: z.string().optional(), // Small label above the title (e.g. "SEO" or a price)
                badge: z.string().optional(),
                highlight: z.boolean().optional(),
              }),
            )
            .default([]),
        }),
      )
      .default([]),
    faq: z
      .array(z.object({ question: z.string(), answer: z.string() }))
      .default([]),
    example: z.string().optional(), // Portfolio project id
    related: z.array(z.string()).default([]),
  }),
});

// Industries
const industriesCollection = defineCollection({
  loader: dataFile("industries"),
  schema: z.object({
    order: z.number(),
    title: z.string(),
    headline: z.string().optional(),
    metaTitle: page.shape.metaTitle,
    metaDescription: page.shape.metaDescription,
    audience: z.string(),
    icon: z.string(), // Lucide line icon, used when there is no illustration
    illustration: z.string().optional(), // Illustrated SVG in src/assets/images/industries
    benefit: z.string(),
    problems: z.array(z.string()),
    solutions: z.array(
      z.object({
        text: z.string(),
        link: z.string().optional(), // Service page, linked on the industry page only
      }),
    ),
  }),
});

// Portfolio categories
const portfolioCategoriesCollection = defineCollection({
  loader: dataFile("portfolio-categories"),
  schema: z.object({
    order: z.number(),
    title: z.string(),
  }),
});

// Process steps
const processCollection = defineCollection({
  loader: dataFile("process"),
  schema: z.object({
    order: z.number(),
    title: z.string(),
    description: z.string(),
    proposal: z
      .object({ title: z.string(), description: z.string() })
      .optional(),
  }),
});

// "Why work with us" items
const whyUsCollection = defineCollection({
  loader: dataFile("why-us"),
  schema: z.object({
    order: z.number(),
    title: z.string(),
    description: z.string(),
    icon: z.string(), // Lucide line icon, used when there is no illustration
    illustration: z.string().optional(), // Illustrated SVG in src/assets/images/why-us
  }),
});

// Pricing blocks
const pricingCollection = defineCollection({
  loader: dataFile("pricing"),
  schema: z.object({
    order: z.number(),
    title: z.string(),
    note: z.string().optional(),
    button: button.optional(),
    layout: z.enum(["cards", "wide", "table"]).default("cards"),
    columns: z.array(z.string()).optional(), // Table header labels
    items: z.array(
      z.object({
        name: z.string(),
        price: z.string().optional(),
        timeline: z.string().optional(),
        badge: z.string().optional(), // Also highlights the card
        description: z.string().optional(),
        includesLead: z.string().optional(),
        includes: z.array(z.string()).optional(),
        setup: z.string().optional(), // Three-column tables
        monthly: z.string().optional(),
        priceNote: z.string().optional(),
        link: z.object({ label: z.string().optional(), url: z.string() }).optional(),
        values: z.tuple([z.string(), z.string()]).optional(), // Side-by-side comparison
      }),
    ),
  }),
});

// Tools shown in the homepage trust strip
const toolsCollection = defineCollection({
  loader: dataFile("tools"),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    logo: z.string().optional(), // SVG in src/assets/images/logos
    color: z.string().optional(), // Brand color on hover
  }),
});

// Homepage stats (hidden by default)
const statsCollection = defineCollection({
  loader: dataFile("stats"),
  schema: z.object({
    order: z.number(),
    value: z.string(),
    label: z.string(),
  }),
});

// Portfolio Collection
const portfolioCollection = defineCollection({
  // Load Markdown and MDX files in the `src/content/portfolio/` directory.
  loader: glob({
    base: `./src/content/${portfolioFolder}`,
    pattern: "**/*.{md,mdx}",
  }),
  schema: page.extend({
    client: z.string(),
    location: z.string().optional(),
    weight: z.number().optional(), // Display order
    categories: z.array(z.string()).min(1), // ids from portfolio-categories.yml
    industry: z.string().optional(), // id from industries.yml
    services: z.array(z.string()).default([]), // ids from services.yml
    summary: z.string(),
    cardSummary: z.string().optional(), // Shorter description for the project cards. Default: summary
    challenge: z.string(),
    solution: z.string(),
    results: z.string(),
    liveUrl: z.url().optional(),
    coverImage: z.string().optional(), // Desktop screenshot
    mobileImage: z.string().optional(), // Mobile screenshot
    cover: z.string().optional(), // Photo cover for cards, e.g. "/work/<project>/cover.png" (in src/assets). Falls back to the screenshots.
    coverPosition: z.string().optional(), // Which part of the cover stays visible when cropped (CSS object-position), e.g. "80% center"
    coverAlt: z.string().optional(), // Alt text for the cover. Default: "<title> website shown on a laptop and phone"
    icon: z.string().optional(), // Lucide icon shown when there is no screenshot
    gallery: z.array(z.string()).default([]),
    status: z.enum(["Live", "Concept", "In progress"]),
    featured: z.boolean().default(false),
  }),
});

// Blog Collection
const blogCollection = defineCollection({
  loader: glob({
    base: `./src/content/${blogFolder}`,
    pattern: "**/*.{md,mdx}",
  }),
  schema: page.extend({
    description: z.string(),
    date: z.date(),
    author: z.string(),
    tags: z.array(z.string()).default([]),
    coverImage: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

// Export collections
export const collections = {
  [portfolioFolder]: portfolioCollection,
  portfolio: portfolioCollection,
  [blogFolder]: blogCollection,
  blog: blogCollection,

  serviceGroups: serviceGroupsCollection,
  services: servicesCollection,
  industries: industriesCollection,
  portfolioCategories: portfolioCategoriesCollection,
  process: processCollection,
  whyUs: whyUsCollection,
  pricing: pricingCollection,
  tools: toolsCollection,
  stats: statsCollection,

  pages: pagesCollection,
  sections: defineCollection({
    loader: glob({ base: "./src/content/sections", pattern: "**/*.{md,mdx}" }),
  }),
  homepage: defineCollection({
    loader: glob({ base: "./src/content/homepage", pattern: "**/*.{md,mdx}" }),
  }),
};
