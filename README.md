# benhaworth.info

Portfolio site for Ben Haworth — Astro 7 (SSR) on Cloudflare Workers, content from
Storyblok, motion with GSAP + Lenis. Design source: Figma (`benhaworth.info`);
interaction reference: basora.info. The full design/motion/CMS specification is in
[SPEC.md](./SPEC.md).

## Develop

```sh
pnpm install
pnpm dev          # http://localhost:4321 (astro dev runs as a daemon; `pnpm exec astro dev stop` to stop)
```

`.env` needs (see `.env.example`):

- `STORYBLOK_TOKEN` — delivery token for space 293915655803307 (EU)
- `CONTENT_VERSION` — `draft` locally. The space is on the dev plan (3 publishes/day),
  so all content currently lives as drafts; keep `draft` until the space is upgraded
  and content is published.

Do not run `pnpm build` while the dev server is running — the workerd dev worker
hangs until restarted.

## Checks

```sh
pnpm build                 # production build (Cloudflare Workers)
pnpm exec astro check      # types
pnpm exec biome check .    # lint/format (ultracite)
```

## Content model (Storyblok)

- **`project`** (content type, stories under `works/`): title, year, description
  (grid caption), info (Project-info drawer copy; empty = reuse description),
  categories, cover (image, **MP4 or GIF**), cover_playback (`loop` = always
  playing, `hover` = plays on hover; GIFs always loop), size (small/medium/large
  → grid render width), grid_aspect (`W:H` crop), gallery (`galleryItem[]`),
  credits, background_color / text_color (optional page theme), invert (boolean
  — black page, white text; overrides those two colours). Grid order = story
  order in the Works folder. A project with nothing beyond its thumbnail (single
  gallery item, no info, no credits) renders **without** a click-through link.
  See MOTION STUDY 01/02 for video demos.
- **`splash`** (content type, optional story `splash`): the landing page at `/` —
  desktop_video, mobile_video (optional, falls back to desktop_video), image.
  Videos win over the image; the whole screen links into the site. Delete the
  story (or clear its media) and `/` goes straight to the works strip at
  `/works`.
- **`page`** (content type): `body` blocks — `worksGrid` (auto-renders all
  projects) and `columnsSection` (columns of `aboutIntro` / `servicesList` /
  `clientsList` / `contactList`). Stories: `home`, `about`, `contact`.
- **`globals/settings`**: site title, SEO description, nav items, clock location label.

Component → Astro mapping lives in `astro.config.mjs`; each block renders from
`src/components/<kebab-name>/index.astro`, content types from `src/layouts/`.

## Deploy

Production is Cloudflare Workers: `pnpm deploy` (= `astro build && wrangler
deploy`). The Worker reads `STORYBLOK_TOKEN` (secret) and `CONTENT_VERSION`
(var) at **runtime**, so content mode and token rotation are dashboard changes.
Full client-account runbook: [DEPLOYMENT.md](./DEPLOYMENT.md).

_Deployed on Cloudflare Workers via Workers Builds — see [DEPLOYMENT.md](./DEPLOYMENT.md)._
