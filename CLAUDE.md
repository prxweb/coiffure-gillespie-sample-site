# CLAUDE.md — Frontend Website Rules

## Mode
At the start of a session, state which mode you're building in — this changes a few rules below:
- **Template Mode** — building/updating a reusable base template (no real client yet)
- **Prospect Sample Mode** — building a personalized cold-outreach demo for a specific real business
- **Client Mode** — final paid build for a signed client (default: follow base rules as-is, full QA rigor)

If no mode is stated, assume **Client Mode**.

## Always Do First
- **Invoke the `frontend-design` skill** (frontend-design@claude-plugins-official) before design work that **creates or changes a design system** — Template Mode builds, brand-new layouts, new sections, restyles. **Skip it** for **QA Scope** text-tier edits (copy swaps, typos, color values) **and for Prospect Sample Mode reskins of an approved template** — there the design is already set; you're swapping tokens, assets, and copy. When designing from scratch and in doubt, invoke it. (The skill is a major share of token spend — invoke it only when its design judgment is actually being used.)

## Session & Token Discipline
*Prospect economics depend on token cost. The repo and memory carry state between sessions — use them instead of one giant conversation.*

- **One session per job.** A build or reskin gets its own conversation and ends when delivered. Small follow-up edits go in a **fresh session** — a two-line edit inside a 150k-token build session re-pays the entire context every turn.
- If small edits arrive late in an already-long session, do them, then recommend batching further tweaks into a new session.
- **Batch small edits** — one prompt with a numbered list beats many single-change prompts.
- **Assertions before screenshots** (see QA Scope): `qa.mjs` output is text and nearly free; every screenshot read costs ~1–1.5k tokens *and stays in context for the rest of the session*. Never re-read files or images already in context.
- **Use the standing tools below** instead of writing one-off scripts.

## Standing Tools
*(project root; `npm install` once for the sharp dependency)*

- `node serve.mjs` — static server. **Auto-picks the first free port** (from 3000 up), prints it, and writes it to `.devport`. Pass an explicit port only if you need one: `node serve.mjs 3009`.
- `node screenshot.mjs [label]` — screenshots. **Reads `.devport` automatically** (no url needed); pass a full `http://…` url only to override. Env flags in **Screenshot Workflow**. Auto-disables smooth scrolling and force-reveals `.reveal` elements so full-page/scrolled captures are deterministic.
- `node qa.mjs` — assertion-first QA harness, text PASS/FAIL/SKIP: JS/console errors, broken images, horizontal overflow (6 viewports EN + mobile FR), language-toggle coverage (`[data-fr]` attr style or `[data-i18n]` dict style, with EN round-trip), disclaimer-modal fit (portrait + short landscape), hamburger menu at top/scrolled in both orientations (scrollable-menu aware), lightbox open + arrow-hover stability. **Portable:** widgets are feature-detected from the `SEL` candidate lists at the top of the file — a check whose widget isn't on the page reports `[SKIP]`; for a new template, extend a candidate list rather than forking the file. **Reads `.devport` automatically.**
- `node prep-assets.mjs <cmd>` — asset pipeline: `photos` (web-optimize a folder), `hero` (wide cover crop), `menu` (trim scan/border edges → `menu-N.jpg`), `logo-colors` (sample brand colors), `logo-duotone` (background knockout + two-layer recolor; pass an explicit bg hex when an ink layer is close to the background).

## Reference Images
- If a reference image is provided: match layout, spacing, typography, and color exactly. Swap in placeholder content (images via `https://placehold.co/`, generic copy). Do not improve or add to the design.
- If no reference image: design from scratch with high craft (see guardrails below).
- **Template Mode always uses the "no reference image" branch** — you are setting the design, not matching one, unless a moodboard is explicitly provided.
- Screenshot your output, compare against the reference, fix mismatches, re-screenshot — until no visible differences remain or the user says stop. Rounds per mode: see **QA Scope**.

## Images
- Use the Unsplash API to automatically find and insert relevant images.
- API Access Key: loaded from environment variable `UNSPLASH_ACCESS_KEY`
- Base URL: `https://api.unsplash.com/photos/random?query=KEYWORD&client_id=$UNSPLASH_ACCESS_KEY` (substitute the env value — never hardcode a key here)
- Always search with industry-relevant keywords (e.g. "plumbing", "hair salon", "restaurant Montreal")
- Hotlinking Unsplash URLs directly in the HTML is permitted and preferred (no need to download)
- Use high quality, locally relevant feeling photos where possible
- Hero images should be wide/landscape format
- Gallery images should be consistent in aspect ratio

## Local Server
- **Always serve on localhost** — never screenshot a `file:///` URL.
- `node` is not on PATH in the tool shells. Prepend it first — PowerShell: `$env:Path = "C:\Program Files\nodejs;$env:Path"` — or call `C:\Program Files\nodejs\node.exe` by full path.
- **Ports are automatic — no project ever needs a port chosen or typed.** `node serve.mjs` (no arg) binds the first free port from 3000 up and writes it to `.devport`; `screenshot.mjs` and `qa.mjs` read `.devport`, so they target *this* project's server with no url argument. serve.mjs deletes `.devport` on exit. (Currently live elsewhere: 3001 = Coiffure Gillespie — the auto-finder simply skips whatever is busy.)
- Start the dev server in the background: `node serve.mjs` (`serve.mjs` lives in the project root; still accepts an explicit port arg / `PORT` env if ever needed).
- If the port is already listening, do not start a second instance — but **verify it's serving *this* project** (load the page and check the brand/title) before QA-ing screenshots. Screenshotting another project's server is a silent failure.

## Screenshot Workflow
- Playwright: only `@playwright/mcp` is installed globally (no bundled Chromium). `screenshot.mjs` resolves it and falls back to system Edge — the `launch failed {}` line it prints first is expected, not an error.
- **Always screenshot from localhost:** `node screenshot.mjs [label]` (`screenshot.mjs` lives in the project root — use it as-is; it reads `.devport`, so no port needed. Pass a full `http://…` url only to override).
- Screenshots save to `./temporary screenshots/screenshot-N[-label].png` (auto-incremented, never overwritten). After shooting, read the PNG with the Read tool — Claude can see and analyze the image directly.
- Env flags: `VIEW_W`/`VIEW_H` set the viewport; `FR=1` switches the page to French; `FULLPAGE=0` captures the viewport only (use for **QA Scope** component checks); `PRECLICK="sel1,sel2"` clicks selectors before the shot; `SCROLLY=px` scrolls; `CLICK=sel` clicks after scrolling.
- Gotcha: `FR=1` works by clicking the nav language toggle, which is blocked while the disclaimer modal is open — switch via the modal's own toggle instead: `PRECLICK="[data-setlang=fr]"`.
- When comparing, be specific: "heading is 32px but reference shows ~24px", "card gap is 16px but should be 24px". Check: spacing/padding, font size/weight/line-height, colors (exact hex), alignment, border-radius, shadows, image sizing.
- Which viewports, languages, and comparison rounds a pass requires is policy, not mechanics — see **QA Scope** and **Responsive & Mobile QA**.

## Output Defaults
- Single `index.html` file, all styles inline, unless user says otherwise
- Tailwind CSS via CDN: `<script src="https://cdn.tailwindcss.com"></script>`
- Placeholder images: `https://placehold.co/WIDTHxHEIGHT`
- Mobile-first responsive (see **Responsive & Mobile QA** below)

## QA Scope — Match Effort to the Change
*The full sweep is for builds and layout work; small edits get scoped QA. This never loosens the mobile bar for new builds.*

- **Assertion-first:** before any screenshot pass, run `node qa.mjs` and fix failures. Screenshots are then only for **aesthetic judgment** — standard set: desktop full (EN), mobile portrait full (EN + FR), landscape hero. Screenshot an individual component only when qa.mjs flags it or a visual change genuinely needs eyes.
- **Text-only, no reflow** (same-length copy swap, color value, typo) → no screenshots required — and no qa.mjs run either.
- **Edit that changes height / reflows** (added lines, new element, longer copy) → screenshot **only the affected component** at mobile portrait + landscape (both languages if the text differs). This replaces the ≥3-viewport rule for these edits — no full-page sweeps, no desktop pixel rounds. Short landscape is where added height clips overlays.
- **Structural/layout change or new build** → full **Responsive & Mobile QA** checklist, no shortcuts.
- **Mode rigor (desktop comparison rounds):** Client Mode = 2+ rounds against the reference; Prospect Sample Mode = one solid desktop pass (outreach volume beats pixel-perfection). The mobile checklist stays mandatory in every mode — portrait + landscape, both languages.
- Make the edit first, then QA — announce the QA pass so the user can skip it.

## Responsive & Mobile QA
*Mobile-first isn't just a layout default — the mobile build gets equal (or first) QA weight. A polished desktop routinely hides broken mobile, so a build is not "done" until mobile is verified.*

- **Check the narrow viewport first, then widen to desktop** — not the reverse. Assume every layout decision must survive a 390px-wide screen.
- **Review at ≥3 viewports every QA pass, in both languages:** desktop (~1440w), mobile portrait (~390×844), mobile landscape (~844×390). French UI text runs ~20–30% longer than English — test it, it's where overflow shows up. `qa.mjs` covers the mechanical checks (overflow, FR coverage, menu-after-scroll, modal fit) as text — the screenshot set is for visual judgment, not re-verifying what qa.mjs already proved.
- **Mobile pitfalls checklist — verify each before calling a build done:**
  1. **Logo / brand text stays on one line** (`white-space:nowrap`); nav-bar height stays sensible and nothing in the nav wraps to a second row.
  2. **Hamburger menu opens *and shows every item* — test it at the top (hero) AND after scrolling down.** A `position:fixed` menu overlay silently breaks if an ancestor (e.g. the scrolled nav) has `transform`, `filter`, or `backdrop-filter` — that turns the ancestor into the fixed element's containing block. Keep the overlay out of such an ancestor, or drop the filter at mobile widths.
  3. **No awkward wrapping:** addresses, postal codes, phone numbers, and button labels each stay on their intended line. Add `white-space:nowrap` (and give buttons room) wherever a break looks broken — check the longer French strings specifically.
  4. **Fixed / sticky headers never overlap hero or section content** — especially in short **landscape** viewports. Bottom-anchored hero text is the classic offender; clear the nav with top padding or top-alignment at short heights.
  5. **No horizontal scroll and no clipped content;** tap targets ≥ ~44px; respect safe-area insets.
  6. **Deliberate layout parity between languages** — if EN and FR differ in line count (e.g. a headline that wraps in one but not the other), decide it on purpose rather than letting it drift.
- Do not report a build as finished until the checklist passes in **both orientations and both languages**.

## Brand Assets
- Always check the `brand_assets/` folder (if present) before designing. It may contain logos, color guides, style guides, or images.
- If assets exist there, use them. Do not use placeholders where real assets are available.
- If a logo is present, use it. If a color palette is defined, use those exact values — do not invent brand colors.
- **Never modify a provided logo file unless explicitly asked.** Reference the supplied file directly — no knockout, recolour, crop, trim, or downscale, and no derived variants. Before assuming a logo needs processing, *check* it (alpha coverage, dimensions, ink bounding box) — a flattened image-viewer preview is not evidence of an opaque background. If a logo sizes or sits badly, fix it in **CSS** (e.g. negative margins to discount transparent canvas padding), and if it genuinely looks unusable as-is, show the result and ask — that call is the user's, not yours.
- **Prospect Sample Mode: this is not optional.** Before building, populate `brand_assets/client-info.md` with the real business name, phone, address, and hours (from lead-gen data). Use these exactly — don't paraphrase, guess, or invent details. Personalized branding is the entire point of the outreach hook.
- **Template Mode: this folder should be empty/absent.** Templates carry no real brand data — see placeholder conventions below.

## Template Mode — Additional Rules
*(applies when building or editing a reusable base template)*

- **Use literal bracketed placeholders, never invented specifics.** Use `[BUSINESS_NAME]`, `[TAGLINE]`, `[PHONE]`, `[ADDRESS]`, `[HOURS]` in copy and contact sections. Never invent a specific fictional business name, backstory, or address — this makes find-and-replace reliable and makes it obvious if something wasn't swapped before a client-facing build goes out.
- **All themeable values live in one `:root` CSS variable block**, clearly commented, at the top of the stylesheet — colors, fonts, spacing tokens. Nothing themeable should be hardcoded inline elsewhere. This is what makes reskinning fast later.
- **No specific narrative content.** Do not write a specific "About Us" story, named testimonials, or specific pricing. Keep it structurally generic: "Our story goes here — 2-3 sentences on founding, mission, and what makes us different." Prevents one client's details from bleeding into the next clone.
- Structural/functional differences (e.g. online ordering vs. reservation widget) should be built as optional, clearly-marked toggleable sections — not forked into a separate template.

## Prospect Sample Mode — Additional Rules
*(applies when building a personalized cold-outreach demo for a specific real business)*

- Populate real business info from `brand_assets/client-info.md` (see Brand Assets above) before writing any copy.
- **Never invent named customer testimonials, reviews, or star ratings.** Use a placeholder like "What our clients say — coming soon," or omit the section entirely. A prospect noticing a fake review with a fake name attributed to them is a bad look.
- Add a small, subtle footer note: "Design preview by Parallex Web Studio" — this is not a live, authorized site for the business, and the note protects against any implied claim otherwise (and is free advertising if forwarded).
- **Show a "sample site" disclaimer pop-up (modal) on load — required.** It appears on top of everything, on every visit, before the visitor browses. This is the *primary* disclaimer; the footer note above is the persistent, secondary one.
  - **Bilingual — English default + French — with a small EN/FR toggle inside the modal itself.** The nav language toggle sits behind the overlay, so the modal needs its own switch that flips both the notice and the rest of the page.
  - **Closeable four ways:** a clear dismiss button, an "×", the `Esc` key, and a click on the dimmed backdrop. Make it accessible: `role="dialog"` + `aria-modal`, move focus into the modal and trap it, restore focus and unlock body scroll on close, and respect reduced-motion. Render it visible by default so the disclaimer still shows even if JS fails.
  - **The copy must explicitly state, in both languages:** (1) that this is a **design preview / sample**, not the real thing; (2) the **actual business name** (in bold); (3) that it was **created by Parallex Web Studio** (in bold); (4) that it is **not the business's official / live website**; and (5) that it is **not affiliated with or endorsed by the business**. Keep it to a short heading + 1–2 plain sentences + a dismiss button (e.g. "View the preview" / "Voir l'aperçu"). Never overclaim or imply the business commissioned it. Include at the bottom "Make your site a reality. Write to us at contact@parallexweb.com, or visit us at parallexweb.com."
  - Example EN copy: *"You're viewing a sample — This is a design preview of a website for [BUSINESS_NAME], created by Parallex Web Studio. It's not the business's official site, and it isn't affiliated with or endorsed by [BUSINESS_NAME]."* Provide the equivalent French.
- Optionally reinforce with a small, angled "Sample Site" / "Aperçu" stamp in a hero corner (`pointer-events` off, follows the language toggle) — visible but not blocking the design.
- Vary imagery across prospects in the same category/area (see Images above).

## Anti-Generic Guardrails
- **Colors:** Never use default Tailwind palette (indigo-500, blue-600, etc.). Pick a custom brand color and derive from it.
- **Shadows:** Never use flat `shadow-md`. Use layered, color-tinted shadows with low opacity.
- **Typography:** Never use the same font for headings and body. Pair a display/serif with a clean sans. Apply tight tracking (`-0.03em`) on large headings, generous line-height (`1.7`) on body.
- **Gradients:** Layer multiple radial gradients. Add grain/texture via SVG noise filter for depth.
- **Animations:** Only animate `transform` and `opacity`. Never `transition-all`. Use spring-style easing.
- **Interactive states:** Every clickable element needs hover, focus-visible, and active states. No exceptions.
- **Images:** Add a gradient overlay (`bg-gradient-to-t from-black/60`) and a color treatment layer with `mix-blend-multiply`.
- **Spacing:** Use intentional, consistent spacing tokens — not random Tailwind steps.
- **Depth:** Surfaces should have a layering system (base → elevated → floating), not all sit at the same z-plane.

## Hard Rules
- Do not add sections, features, or content not in the reference
- Do not "improve" a reference design — match it
- Do not stop after a single desktop screenshot pass **on builds/layout work** — small edits follow **QA Scope**; the reduced-QA exception (Prospect Sample Mode) still requires the mobile checklist (portrait + landscape, both languages)
- The website needs to have two available languages, English and French, unless otherwise specified. Make English the default language.
