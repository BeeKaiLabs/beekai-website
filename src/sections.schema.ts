import { z } from "astro/zod";

export const sharedButton = z
  .object({
    enable: z.boolean().optional(),
    tag: z.enum(["a", "button"]).optional(),
    url: z.string().optional(),
    label: z.string(),
    class: z.string().optional(),
    rel: z.string().optional(),
    icon: z.string().optional(),
    target: z.string().optional(),
    hoverEffect: z
      .enum(["text-flip", "creative-fill", "magnetic", "magnetic-text-flip"])
      .optional(),
    variant: z.enum(["fill", "outline", "text", "circle"]).optional(),
  })
  .loose();

export const sharedButtonTag = sharedButton.refine(
  (data) => data.tag !== "a" || !!data.url,
  {
    message: "`url` is required when `tag` is 'a'",
    path: ["url"],
  },
);

export const AppearanceEnum = z.enum(["dark", "light"]);
export const button = sharedButtonTag;

export const videoConfigSchema = z.object({
  src: z.string(),
  type: z.string().optional(),
  provider: z.enum(["youtube", "vimeo", "html5"]).optional(),
  poster: z.string().optional(),
  autoplay: z.boolean().optional(),
  id: z.string().optional(),
});

export const inputFieldSchema = z.object({
  label: z.string().optional(),
  placeholder: z.string().optional(),
  required: z.boolean().optional(),
  halfWidth: z.boolean().optional(),
  defaultValue: z.string().optional(),
  name: z.string().optional(),
  selected: z.boolean().optional(),
  value: z.boolean().optional(),
  checked: z.boolean().optional(),
  type: z.enum(["text", "email", "tel", "radio", "checkbox"]).optional(),
  autocomplete: z.string().optional(), // Browser autofill hint, e.g. "tel"
  id: z.string().optional(),
  // textarea | select (native dropdown) | checkboxes (group of checkboxes in a fieldset)
  tag: z.enum(["textarea", "select", "checkboxes"]).optional(),
  options: z.array(z.string()).optional(), // Choices for tag "select" and "checkboxes"
  hint: z.string().optional(), // Short help after the question, e.g. "Choose any that apply"
  rows: z.string().optional(),
  group: z.string().optional(),
  groupLabel: z.string().optional(),
  items: z
    .array(
      z.object({
        label: z.string(),
        name: z.string().optional(),
        id: z.string().optional(),
        value: z.string().optional(),
        required: z.boolean().optional(),
        groupLabel: z.string().optional(),
        group: z.string().optional(),
        type: z.enum(["radio", "checkbox"]).optional(),
        halfWidth: z.boolean().optional(),
        defaultValue: z.string().optional(),
        checked: z.boolean().optional(),
      }),
    )
    .optional(),
  dropdown: z
    .object({
      type: z.enum(["select", "search"]).optional(),
      search: z
        .object({
          placeholder: z.string().optional(),
        })
        .optional(),
      items: z.array(
        z.object({
          label: z.string(),
          selected: z.literal(true),
          value: z.string(),
        }),
      ),
    })
    .optional(),
  content: z.string().optional(),
  note: z.enum(["info", "warning", "success", "deprecated", "hint"]).optional(),
  parentClass: z.string().optional(),
});

// ================================================================================
// SECTIONS SCHEMA
// ================================================================================

export const contactFormSchema = z.object({
  action: z.string().optional(),
  formName: z.string().optional(), // Netlify form name (default "contact"); each name is a separate form in Netlify
  emailSubject: z.string().optional(),
  note: z.string().optional(),
  submitButton: z.object({
    label: z.string(),
  }),
  inputs: z.array(inputFieldSchema),
  // Panel that replaces the form after a successful submission
  thankYou: z
    .object({
      title: z.string(),
      text: z.string(),
      linksText: z.string().optional(), // Shown only when the website/social field was filled in
      nextTitle: z.string().optional(),
      nextSteps: z.array(z.string()).optional(),
      primaryButton: sharedButton.optional(),
      secondaryButton: sharedButton.optional(),
      resetLabel: z.string().optional(),
    })
    .optional(),
});

// Fields shared by most sections
export const baseSectionSchema = z
  .object({
    enable: z.boolean(),
    eyebrow: z.string(), // Small label above the title. A section with an eyebrow has no accent underline.
    title: z.string(),
    description: z.string(),
    button: sharedButton,
  })
  .partial();

export const bannerAgencySectionSchema = baseSectionSchema
  .extend({
    titleSize: z.enum(["display-1", "display-2", "display-3"]).optional(),
    image: z.string().optional(),
    secondaryButton: sharedButton.optional(),
    note: z.string().optional(),
    mockup: z
      .object({
        url: z.string(),
        siteName: z.string(),
        siteNav: z.array(z.string()),
        sitePhone: z.string(),
        siteCallButton: z.string(),
        siteHeadline: z.string(),
        siteSubtitle: z.string(),
        siteButton: z.string(),
        siteRating: z.string(),
        siteServices: z.array(z.object({ name: z.string(), detail: z.string() })),
        chatLabel: z.string(),
        chatText: z.string(),
        notificationTitle: z.string(),
        notificationText: z.string(),
      })
      .partial()
      .optional(),
  })
  .optional();

export const toolsSectionSchema = baseSectionSchema.optional();

export const whyUsSectionSchema = baseSectionSchema
  .extend({
    limit: z.number().int().optional(),
    founder: z
      .object({
        enable: z.boolean(),
        name: z.string(),
        role: z.string(),
        text: z.string(),
        image: z.string(), // Single photo (kept for backward compatibility)
        images: z.array(z.string()), // Several avatars, shown side by side and slightly overlapping
      })
      .partial()
      .optional(),
  })
  .optional();

export const industryDetailsSectionSchema = baseSectionSchema
  .extend({
    blockLinkLabel: z.string().optional(),
    solutionsLimit: z.number().int().optional(), // Show only the first few bullets per industry
    appearance: AppearanceEnum.optional(), // "dark" for a dark band (homepage), default light
  })
  .optional();

export const servicesSectionSchema = baseSectionSchema
  .extend({
    cardLinkLabel: z.string().optional(),
    featuredGroup: z.string().optional(),
    featuredMore: z.string().optional(), // Line after the listed services on the large card
  })
  .optional();

export const statsSectionSchema = baseSectionSchema.optional();

export const portfolioSectionSchema = baseSectionSchema
  .extend({
    allLabel: z.string().optional(),
    options: z
      .object({
        featuredOnly: z.boolean(),
        limit: z.union([z.number().int(), z.literal(false)]),
        grouped: z.boolean(),
        highlightFirst: z.boolean(),
      })
      .partial()
      .optional(),
  })
  .optional();

export const testimonialsSectionSchema = baseSectionSchema
  .extend({
    list: z
      .array(
        z.object({
          quote: z.string(),
          name: z.string(),
          business: z.string().optional(),
          image: z.string().optional(), // Photo in src/assets/images
        }),
      )
      .optional(),
  })
  .optional();

export const processSectionSchema = baseSectionSchema
  .extend({ appearance: AppearanceEnum.optional() })
  .optional();

export const contactSectionSchema = baseSectionSchema
  .extend({
    note: z.string().optional(),
    secondaryNote: z.string().optional(), // Second reassurance line under the note
    form: contactFormSchema.optional(),
  })
  .optional();

export const ctaSectionSchema = baseSectionSchema
  .extend({ note: z.string().optional() }) // Small reassurance line under the button
  .optional();

const faqSchema = z.array(z.object({ question: z.string(), answer: z.string() }));

export const pricingSectionSchema = baseSectionSchema
  .extend({
    callout: z.string().optional(), // Highlighted box above the first block
    publicSector: z
      .object({
        title: z.string().optional(),
        text: z.string(),
        button: sharedButton.optional(),
      })
      .optional(),
    faq: faqSchema.optional(),
  })
  .optional();

export const serviceGroupsSectionSchema = baseSectionSchema
  .extend({
    jumpMenuLabel: z.string().optional(),
    learnMoreLabel: z.string().optional(),
    // Featured banner above the group tabs
    featured: z
      .object({
        label: z.string().optional(),
        title: z.string(),
        text: z.string(),
        price: z.string().optional(),
        buttons: z.array(sharedButton).default([]),
      })
      .optional(),
    roadmap: z.string().optional(), // Line after the service groups
    faq: faqSchema.optional(),
  })
  .optional();

export const aboutSectionSchema = baseSectionSchema
  .extend({
    mission: z
      .object({
        title: z.string(),
        description: z.string(),
        tagline: z.string(),
      })
      .partial()
      .optional(),
  })
  .optional();

export const storySectionSchema = baseSectionSchema
  .extend({
    // Honeycomb visual: the name parts and the name they combine into
    nameParts: z
      .array(z.object({ label: z.string(), note: z.string().optional() }))
      .optional(),
    nameResult: z.string().optional(),
  })
  .optional();

export const valuesSectionSchema = baseSectionSchema
  .extend({
    list: z
      .array(
        z.object({
          icon: z.string().optional(),
          title: z.string(),
          description: z.string().optional(),
        }),
      )
      .optional(),
  })
  .optional();

export const teamSectionSchema = baseSectionSchema
  .extend({
    focusLabel: z.string().optional(),
    list: z
      .array(
        z.object({
          name: z.string(),
          role: z.string().optional(),
          bio: z.string().optional(),
          focus: z.string().optional(),
          image: z.string().optional(),
        }),
      )
      .optional(),
  })
  .optional();

export const faqSectionSchema = baseSectionSchema.optional();

export const sectionsSchema = {
  bannerAgencySection: bannerAgencySectionSchema,
  toolsSection: toolsSectionSchema,
  whyUsSection: whyUsSectionSchema,
  industryDetailsSection: industryDetailsSectionSchema,
  servicesSection: servicesSectionSchema,
  statsSection: statsSectionSchema,
  portfolioSection: portfolioSectionSchema,
  testimonialsSection: testimonialsSectionSchema,
  processSection: processSectionSchema,
  contactSection: contactSectionSchema,
  ctaSection: ctaSectionSchema,
  pricingSection: pricingSectionSchema,
  serviceGroupsSection: serviceGroupsSectionSchema,
  aboutSection: aboutSectionSchema,
  storySection: storySectionSchema,
  valuesSection: valuesSectionSchema,
  teamSection: teamSectionSchema,
  faqSection: faqSectionSchema,
};
