# Coiffure Gillespie — Sample Website

A design preview of a website for **Coiffure Gillespie**, a classic barbershop & coiffure on Sherbrooke West in Notre-Dame-de-Grâce (NDG), Montréal.

> **This is a sample, not an official site.** It is a design preview created by **Parallex Web Studio** and is not affiliated with or endorsed by the business.

**Business:** Coiffure Gillespie · 6246 Rue Sherbrooke O, Montréal, QC H4B 1M2 · (514) 487-8808

## Features

- Single-file, static `index.html` — no build step
- **Bilingual** (English default, French toggle) across the whole page
- Fully responsive / mobile-first
- Palette and script logotype drawn from the shop's real storefront (hunter green · cream · brick · brass)
- Barber-pole stripe motif, scroll-reveal animations, hover micro-interactions
- "Sample site" rubber-stamp mark and an on-load preview notice
- Accessibility: keyboard focus states, focus-trapped modal, reduced-motion support

## Tech

- Plain HTML + CSS (Tailwind CDN + custom styles)
- Fonts: Pinyon Script, Playfair Display, Work Sans (Google Fonts)
- Imagery hotlinked from [Unsplash](https://unsplash.com)

## Run locally

```bash
node serve.mjs            # serves the project root at http://localhost:3000
```

Then open http://localhost:3000.

Optional — capture a screenshot with Playwright:

```bash
node screenshot.mjs http://localhost:3000 label
```

## Credits

Design & build: **Parallex Web Studio**. Photography via Unsplash.
