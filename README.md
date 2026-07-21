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

- **`project`** (content type, stories under `works/`): title, year, description,
  categories, cover, size (small/medium/large → grid render width), gallery
  (`galleryItem[]`), credits. Grid order = story order in the Works folder.
- **`page`** (content type): `body` blocks — `worksGrid` (auto-renders all
  projects) and `columnsSection` (columns of `aboutIntro` / `servicesList` /
  `clientsList` / `contactList`). Stories: `home`, `about`, `contact`.
- **`globals/settings`**: site title, SEO description, nav items, clock location label.

Component → Astro mapping lives in `astro.config.mjs`; each block renders from
`src/components/<kebab-name>/index.astro`, content types from `src/layouts/`.

## Deploy (not yet wired)

`wrangler.jsonc` is configured for Cloudflare Workers (unified
`@astrojs/cloudflare/entrypoints/server` entrypoint). When ready:
`pnpm build && pnpm exec wrangler deploy`, with `STORYBLOK_TOKEN` and
`CONTENT_VERSION=published` set via `wrangler secret` / vars — and rotate the
delivery token first.
