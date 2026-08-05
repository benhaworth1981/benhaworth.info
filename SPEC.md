# benhaworth.info — Build Specification

Portfolio site for Ben Haworth, London-based brand designer. Design source: Figma
(`benhaworth.info`, file `tYopw3TKsvKfON9BtyUrOx`). Interaction/motion reference:
https://basora.info (studied 2026-07-21).

## Stack

- Astro 7 (SSR, `output: "server"`), `@astrojs/cloudflare` v14 → **Cloudflare Workers**
  (wrangler.jsonc, unified entrypoint `@astrojs/cloudflare/entrypoints/server`).
- Storyblok CMS via `@storyblok/astro` v10, EU region, space id `293915655803307`
  ("Ben Haworth"). Delivery token in `.env` (`STORYBLOK_TOKEN`), draft content in dev.
- Tailwind CSS v4 (via `@tailwindcss/vite`, CSS-first config in `src/styles/global.css`).
- GSAP + Lenis for motion. No React — plain Astro components + vanilla TS.
- pnpm. Biome + ultracite for lint/format (`pnpm exec biome check --write .`).
- Path alias `@/*` → `src/*`.

## Design language

- White `#ffffff` background everywhere. Text: black `#000000` (titles/nav) and
  `#3d3d3d` (descriptions). No other chrome — imagery carries all colour.
- Type: system SF Pro stack — `font-family: -apple-system, BlinkMacSystemFont,
  "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif`. Body/captions:
  **12px / 16px line-height, font-weight 500** (Figma "SF Pro Medium" 510).
  Titles are UPPERCASE-as-typed in content (do not force text-transform).
- Caption block pattern (used everywhere in the grid):
  - Line 1 (black): `TITLE — YEAR` (em-dash between, e.g. `DE MAMIEL — 2020-24`)
  - Lines 2–4 (#3d3d3d): short description, wraps naturally at ~260px width.
- Navigation: single centered row, 12px, black: `About   Works   Contact`
  (wide word-spacing ~4ch gaps). **Fixed to bottom center of viewport** (basora
  pattern; the Figma repeats it per scroll-screen to indicate persistence).
  Active page link is greyed out (`#b0b0b0`, not clickable feel — basora
  `nomad__active-link`). Links have a subtle opacity hover transition.

## Pages

### 1. Works strip (`/works`, story `home`) — HORIZONTAL scroll on desktop

Canonical URL is `/works`. `/` is the OPTIONAL splash landing page (§1a) and
redirects here (302) when no splash story is set.

Figma frames give the per-column composition (caption block + image sizes):
37:2710 (desktop), 2024:154 (mobile). Motion reference: basora.info/works and
Sam's screen recording (studied frame-by-frame 2026-07-21) — the works page is
a full-viewport HORIZONTAL scroller, not a vertical grid.

Desktop (≥768px):
- One viewport-height strip, no vertical scroll. Each project is a full-height
  column ~660px wide (basora uses 750px at 1280 — roughly half the viewport;
  ~46vw capped 560–720px works).
- Column anatomy (matches Figma cells): caption block (title — year, black;
  description #3d3d3d) at a fixed top line (~25px from top, left-aligned within
  the column, max-width ~280px); image vertically centered in the remaining
  space below, sized per `size` + cropped per `grid_aspect` (W:H) with
  object-fit cover. Varying image widths within the column create the rhythm.
- Vertical wheel/trackpad input drives horizontal travel with smooth lerp
  (~0.1, basora feel), plus native horizontal pan, drag, and arrow keys.
  No scrollbar chrome.
- The strip LOOPS endlessly in both directions (basora): the column set is
  rendered twice (second copy aria-hidden, tabindex=-1 on its links) and the
  scroller wraps the translate position modulo one set-width — never clamps,
  no visible seam. (Project-page filmstrips stay finite.)
- Columns fade/slide in (opacity 0→1, x +40→0) as they enter the viewport.
- Whole column (caption + image) links to `/works/<slug>`. Hover: subtle.
- Fixed bottom-center nav unchanged.
- Project order = story order (De Mamiel, Nike Vomero 17, TNF x Yinka Ilori, …).

Mobile (<768px): vertical single column exactly per Figma mobile frame
2024:154 — caption above image, ~16px margins, Lenis vertical smooth scroll,
reveal on enter. 768px is THE mobile/desktop switch, shared by the works strip
and the project filmstrip (CSS media queries + the matchMedia constants in
`src/scripts/works-strip.ts` / `filmstrip.ts` — keep them in step).

Page transition (from video): navigating works ↔ project slides vertically —
the incoming page rises from the bottom (~0.5s power2 curve) while the outgoing
sits beneath; other routes cross-fade. Implement with Astro view-transition CSS
(named animations), falling back to cross-fade where unsupported.

### 1a. Splash landing (`/`, OPTIONAL story `splash`) — basora root pattern

Renders only when the `splash` story exists and carries usable media; otherwise
`/` redirects to `/works` (302 in SSR; the static export renders the works strip
inline, since there is no server to redirect). Either/or media: any video set →
full-screen `mobile_video` (<768px) / `desktop_video` (≥768px), autoplay muted
loop playsinline, each falling back to the other when only one is uploaded;
otherwise `image` → full-bleed still. Media is `object-fit: cover`, white
letterbox, and the WHOLE area is a link to `/works` (click anywhere to enter,
with the usual conveyor transition). The bottom site-nav stays visible so
visitors can also jump straight to About/Works/Contact.

### 2. Project detail (`/works/[slug]`, `project` content type)

No Figma frame — follow basora's works detail pattern exactly, restyled to our type:
- Horizontal filmstrip: media items (images/videos) in a single row, vertically
  centered, ~70vh tall, generous white gaps (~90px). Wheel/drag scrolls
  horizontally (Lenis horizontal or GSAP-wrapped translate; must also work with
  trackpad horizontal pan and keyboard arrows).
- Each item has a small caption below-left: line 1 = item caption, line 2 =
  `<n> - <total>` in #3d3d3d.
- `Back` link fixed top-center (12px) → returns to the works strip (`/works`).
- `Project info` fixed bottom-center → toggles a white overlay panel with the
  caption block (title — year, description) and optional credits richtext;
  close via same button ("Close") or Esc. Fade 0.3s.
- Videos: muted, autoplay, loop, playsinline.

### 3. About (`/about`, story `about`)

Figma frame 2024:198 (1620×887).

- 4 equal text columns across the top (25px top margin, ~310px cols, starts at
  x=25/374/731/1090 of 1620): stacks to 1 col mobile / 2 cols tablet.
- Column 1: `MARCH 8 LONDON 12:42:56` — **live clock**: uppercase current date
  (`MARCH 8`), static location word from CMS (`LONDON`), ticking `HH:MM:SS`
  (24h, updates 1/s). Below: `BEN HAWORTH` heading (black) + bio paragraph
  (#3d3d3d in mock uses black-ish; match Figma: bio is black 12/16).
- Column 2: `SERVICES` heading, then service items: uppercase sub-heading
  (STRATEGY, SMART IDEAS ACROSS ALL MEDIA, BRAND IDENTITY, CREATIVE DIRECTION)
  each with a paragraph, blank line between items.
- Column 3: `PAST CLIENTS` heading + one client per line.
- Column 4: `CONTACT` heading, then label/email pairs (GENERAL INQUIRIES /
  hello@benhaworth.info, NEW PROJECTS / business@benhaworth.info) as mailto links.
- Headings and body all 12/16 medium; headings black, ~16px gap below heading
  group. Column content top-aligned.
- Bottom-center fixed nav as everywhere.
- Motion: columns fade/rise in on load with tiny stagger (0.06s), clock ticks.

### 4. Contact (`/contact`, story `contact`)

Minimal page reusing the `contactList` block centered-left layout (single column
of the About contact content, same position as About col 1). Same nav. (The mock
has no dedicated contact frame — keep it a trivially simple page.)

### Page transitions

Astro `<ClientRouter />` view transitions with a plain cross-fade (~0.25s,
white background never flashes dark). Lenis must be re-initialized after
`astro:page-load`; GSAP reveal animations re-run on navigation. All motion code
lives in `src/scripts/` and is idempotent per page load.

## Storyblok schema (already created in the space — do not rename)

Content types (root):
- `page` — `body` (blocks). Stories: `home`, `about`, `contact`.
- `project` — fields: `title` (text, uppercase as-typed), `year` (text, e.g.
  "2020-24"), `description` (textarea, the 3-line caption copy), `categories`
  (options: Brand Identity, Campaign, Creative Direction, Digital, Editorial,
  Event, Packaging, Strategy), `cover` (asset image/video — the grid media),
  `size` (option: small | medium | large | wide — grid render size),
  `gallery` (blocks of `galleryItem`), `credits` (richtext, optional),
  `background_color` / `text_color` (optional page theme), `invert` (boolean —
  black page / white text; WINS over the two colour fields when on).
  Stories live under `works/` folder, slug = kebab title.
- `splash` — OPTIONAL story `splash` (§1a): `desktop_video` (asset),
  `mobile_video` (asset, optional — falls back to `desktop_video`), `image`
  (asset). Videos win over the image; no usable media = no landing page.
- `globals` — story `globals/settings`: `nav` (blocks of `navItem {label, link}`),
  `site_title`, `seo_description`, `location_label` ("LONDON").

Nestable blocks:
- `worksGrid` — `heading` (optional, unused in design). Renders ALL published
  `project` stories (fetch `starts_with: "works/"`, `sort_by: "position:asc"`).
- `columnsSection` — `columns` (blocks; accepts the four column blocks below).
- `aboutIntro` — `name` (text), `bio` (textarea), `show_clock` (boolean).
- `servicesList` — `heading` (text), `items` (blocks of `serviceItem {title, description}`).
- `clientsList` — `heading` (text), `clients` (textarea, one per line).
- `contactList` — `heading` (text), `items` (blocks of `contactItem {label, email}`).
- `galleryItem` — `media` (asset image/video), `caption` (text).
- `navItem`, `serviceItem`, `contactItem` as above.

Astro component registration (see astro.config.mjs) maps these to
`src/layouts/…` and `src/components/<kebab>/index.astro`.

## Data layer conventions (mirror symbe project)

`src/services/storyblok/`: `get-story.ts`, `get-stories.ts`, `get-globals.ts` —
thin typed wrappers around `useStoryblokApi()`, `version` from
`import.meta.env.CONTENT_VERSION` (default draft in dev, published in prod).
Live preview: catch-all route checks `getLiveStory(Astro)` first. Catch-all
`src/pages/[...slug].astro` resolves any story and renders
`<StoryblokComponent blok={story.content} />`; `index.astro` can simply re-export
the catch-all behaviour for `home`.

## Quality bar

- `pnpm build` green, `pnpm exec biome check .` clean, `pnpm astro check` clean.
- Faithful to Figma at 1440–2100px desktop, 768 tablet, 390 mobile.
- Motion smooth at 60fps; no CLS on image load (reserve aspect-ratio boxes).
- Reduced-motion: respect `prefers-reduced-motion` (skip reveals/smooth scroll).
- Semantic HTML, alt text from CMS, lang=en, sensible titles/meta per page.
