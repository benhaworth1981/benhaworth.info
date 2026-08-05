# Deploying benhaworth.info to Cloudflare Workers

The site is an Astro SSR app on the `@astrojs/cloudflare` adapter, following the
[official Workers guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/).
`astro build` emits `dist/client` (static assets) + `dist/server` (the Worker)
plus a fully-resolved deploy config, so **`pnpm deploy` is the whole deployment**
(`astro build && wrangler deploy` — wrangler picks up the generated config via
`.wrangler/deploy/config.json` automatically).

## One-time setup on the client's Cloudflare account

1. **Prerequisites**: Node 22+, pnpm (`corepack enable` — the repo pins
   `pnpm@10.29.3`), and `pnpm install` in the repo.
2. **Log in**: `npx wrangler login` (opens the browser — log in with the
   client's Cloudflare account).
3. **Build-time env**: copy `.env.example` to `.env` and set `STORYBLOK_TOKEN`
   (astro:env validates it at build; the *deployed* site reads the runtime
   values below, but the build needs one for the Storyblok integration).
4. **Runtime secret**: `npx wrangler secret put STORYBLOK_TOKEN` and paste the
   Storyblok delivery token. Rotate the token in Storyblok first if the old one
   was shared during development — Settings → Access tokens.
5. **Deploy**: `pnpm deploy`. First deploy creates the `benhaworth-info` worker
   (plus an auto-provisioned `SESSION` KV namespace from Astro's sessions
   support — unused today, harmless) and prints the `*.workers.dev` URL.
6. **Custom domain**: Dashboard → Workers & Pages → benhaworth-info → Settings →
   Domains & Routes → add `benhaworth.info` (and `www` if wanted). The
   `benhaworth.info` zone must be on the same account.

## Runtime configuration (no rebuild needed)

The data layer reads env **per request** on the Worker (astro:env secrets):

- `STORYBLOK_TOKEN` — the delivery token, stored as a Worker **secret** (step 4).
- `CONTENT_VERSION` — `draft` | `published`, a plain var in `wrangler.jsonc`
  (`published` by default for deploys). Change it in Dashboard → Settings →
  Variables to flip the site between draft and published content instantly.

⚠️ Content state: the Storyblok space is currently on the dev plan with all
stories in **draft** (publishing is capped at 3/day). A `published` deploy shows
an empty site until the space is upgraded and the stories are published. Either
publish the content first, or set `CONTENT_VERSION=draft` on the worker until
then.

## Local prod-like preview

`pnpm preview:worker` builds and serves the real Worker in workerd locally.
Runtime env comes from `.dev.vars` (copy `.dev.vars.example`). Note: don't run
it while `pnpm dev` is also mid-request; they're independent processes but
share the `dist/` folder with `pnpm build`.

## CI alternative: Workers Builds

Instead of deploying from a laptop, connect the GitHub repo in Dashboard →
Workers & Pages → benhaworth-info → Settings → Build: build command
`pnpm build`, deploy command `npx wrangler deploy`, and add `STORYBLOK_TOKEN`
as a build environment variable (plus the runtime secret from step 4). Every
push to `main` then deploys automatically.

## Gotchas

- `wrangler.jsonc`'s `compatibility_date` must not exceed what the pinned
  wrangler/workerd supports (currently 2026-07-21); bump both together.
- The `/guide/` sub-path (client CMS guide + PDF) ships from `public/guide` and
  deploys with the site automatically.
- The static-export mode (`pnpm build:static`) is only for throwaway previews;
  production is the SSR Worker described here.
