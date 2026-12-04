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
  # {name} is replaced with the Name field when the form is sent
  emailSubject: "New free preview request from {name}"
  submitButton:
    # Refer to sharedButton in src/sections.schema.ts for all options.
    enable: true
    label: "Get My Free Preview"
  inputs:
    - label: "Name"
      placeholder: "Your name"
      name: "name" # The name this field arrives under
      required: true
      autocomplete: "name" # Lets browsers and assistive tools fill it in (WCAG 1.3.5)
    - label: "Email"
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
    # Optional. Field names (name:) stay the same so Netlify submissions keep their columns
    - label: "Website or social link (optional)"
      placeholder: "Website or @handle"
      name: "links"
    # The form adds the * to required labels itself
    - label: "Tell us about your business"
      tag: "textarea"
      rows: "3"
      placeholder: "What do you do, who are your customers, and what should your new site help with?"
      name: "message"
      required: true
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
