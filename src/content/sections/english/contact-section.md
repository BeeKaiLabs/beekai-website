---
# Contact section (Contact page): general contact form.
# The free preview request form is free-preview-section.md (Free Preview page and homepage).
# Email, phone and service area come from `settings.contactInfo` in src/config/config.toml
enable: true
eyebrow: "Get in touch"
title: "Let's build something that works for you."
description: "Questions about websites, AI tools, automation or consulting? Send us a message and we'll get back to you."
note: "We reply within 1 business day."
secondaryNote: "No contracts, no pressure. Just a friendly conversation."

# Check config.toml for the form provider settings
form:
  formName: "contact" # Netlify form name: submissions arrive separately from "free-preview"
  # {name} is replaced with the Name field when the form is sent
  emailSubject: "New message from {name}"
  submitButton:
    # Refer to sharedButton in src/sections.schema.ts for all options.
    enable: true
    label: "Send Message"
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
    - label: "Phone"
      placeholder: "(XXX) XXX-XXXX"
      name: "phone"
      type: "tel"
      autocomplete: "tel"
      halfWidth: true
    - label: "Which service are you interested in? (optional)"
      name: "service" # Populated from services.yml and preselected by ?service=<id>
      tag: "select"
      placeholder: "Choose a service or leave blank"
    - label: "Message"
      tag: "textarea"
      rows: "4"
      placeholder: "How can we help?"
      name: "message"
      required: true
    - note: success # info | warning | success | deprecated | hint
      parentClass: "hidden text-sm message success"
      content: Thanks! We got your message and will get back to you within 1 business day.
    - note: deprecated
      parentClass: "hidden text-sm message error"
      content: Something went wrong. Please try again in a few minutes.

  # Panel that replaces the form after a successful submission
  thankYou:
    title: "Thank you!"
    text: "Your message was sent successfully. We'll get back to you within 1 business day."
    nextTitle: "What happens next"
    nextSteps:
      - "We read your message."
      - "We reply with answers or a few questions about your needs."
      - "If it's a fit, we suggest next steps, with no commitment."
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
