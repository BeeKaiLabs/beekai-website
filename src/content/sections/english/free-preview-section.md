---
# Free preview section (Free Preview page and homepage). The general contact form is contact-section.md.
# Email, phone and service area come from `settings.contactInfo` in src/config/config.toml
enable: true
eyebrow: "Bee our guest · Sneak peek on us"
# The <br> is hidden by default. Only the Free Preview page shows it, from lg (1024px+), for two lines on desktop
# (see titleClass in src/layouts/components/sections/ContactSection.astro). The homepage wraps naturally.
title: 'Get a free preview<br class="hidden"> of your new website'
# **...** makes the first sentence bold (<strong>); <br> starts "Send us your site" on a new line
description: "**No website yet, or need a refresh? We've got you.**<br>Send us your site, Instagram, Facebook, or Google listing, or just tell us about your business. We'll buzz around in the lab and design a homepage concept just for you."
note: "We reply within 1 business day."
secondaryNote: "No contracts, no pressure.<br>Just a sneak peek at what's possible." # <br> starts a new line

# Check config.toml for the form provider settings
form:
  formName: "free-preview" # Netlify form name: submissions arrive separately from "contact"
  # {business} and {name} are replaced with what was typed in those fields when the form is sent
  emailSubject: "New free preview request: {business} ({name})"
  submitButton:
    # Refer to sharedButton in src/sections.schema.ts for all options.
    enable: true
    label: "Get My Free Preview"
  # `name:` is the field name the submission arrives under (Netlify shows it in the email and the Forms tab).
  # Keep names unchanged once live, so earlier submissions keep the same columns.
  # The form adds the * to required labels itself.
  inputs:
    - label: "Your name"
      placeholder: "First and last name"
      name: "name"
      required: true
      autocomplete: "name" # Lets browsers and assistive tools fill it in (WCAG 1.3.5)
      halfWidth: true
    - label: "Business or organization name"
      placeholder: "Business name"
      name: "business"
      required: true
      autocomplete: "organization"
      halfWidth: true
    - label: "Best email"
      placeholder: "you@example.com"
      name: "email"
      required: true
      autocomplete: "email"
      type: "email"
      halfWidth: true
    # Optional, any format (no validation), so it never blocks sending
    - label: "Phone (optional)"
      placeholder: "(XXX) XXX-XXXX"
      name: "phone"
      type: "tel"
      autocomplete: "tel"
      halfWidth: true
    # Native dropdown. The first four match the industries in src/content/data/industries.yml
    - label: "Type of business"
      tag: "select"
      placeholder: "Choose one"
      name: "business_type"
      required: true
      halfWidth: true
      options:
        - "Beauty & wellness"
        - "Café or restaurant"
        - "Trades & repair services"
        - "Public or nonprofit organization"
        - "Retail or shop"
        - "Professional services"
        - "Other"
    - label: "Website or social link (optional)"
      placeholder: "Website, @handle, or leave blank"
      name: "links"
      halfWidth: true
    # Checkboxes, any number. Ticked options arrive as one comma-separated field
    - label: "What should your new website help with?"
      tag: "checkboxes"
      name: "goals"
      hint: "Choose any that apply"
      options:
        - "Get more calls and inquiries"
        - "Let customers book online"
        - "Sell or take orders online"
        - "Show up on Google and Maps"
        - "Answer common questions automatically"
        - "Look more professional"
        - "Accept donations or volunteers"
        - "Not sure yet, help me decide"
    - label: "Tell us about your business"
      tag: "textarea"
      rows: "3"
      placeholder: "What do you offer, who are your customers, and are there any websites you like?"
      name: "message"
      required: true
    - label: "When would you like to get started?"
      tag: "select"
      placeholder: "Choose one"
      name: "timeline"
      options:
        - "As soon as possible"
        - "In the next 1–3 months"
        - "Just exploring"
    - note: success # info | warning | success | deprecated | hint
      parentClass: "hidden text-sm message success"
      content: Thanks! We got your details and will get back to you within 1 business day.
    - note: deprecated
      parentClass: "hidden text-sm message error"
      content: Something went wrong. Please try again in a few minutes.

  # Panel that replaces the form after a successful submission
  thankYou:
    title: "Thank you!"
    text: "Your message was sent successfully. We'll review your details and get back to you within 1 business day."
    linksText: "We'll take a look at your current site and social pages to prepare your free preview." # Only when a website/social link was shared
    nextTitle: "What happens next"
    nextSteps:
      - "We review your business and current website."
      - "We reach out to discuss what you need."
      - "You get a free homepage concept, with no commitment."
    primaryButton:
      enable: true
      label: "View Our Work"
      url: "/portfolio/"
    secondaryButton:
      enable: true
      label: "Back to Home"
      url: "/"
    resetLabel: "Send another message"
---
