// @ts-check
import cloudflare from "@astrojs/cloudflare";
import { storyblok } from "@storyblok/astro";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, envField } from "astro/config";
import { loadEnv } from "vite";

const { STORYBLOK_TOKEN, SITE_URL, STATIC_BUILD } = loadEnv(
  process.env.NODE_ENV ?? "development",
  process.cwd(),
  ""
);

// Static-export mode (`pnpm build:static`) bakes the current CMS content into a
// fully static dist/ for drag-and-drop hosting. It drops the Cloudflare adapter
// and switches Astro to prerender everything. The default (SSR / Workers) build
// is left byte-for-byte unchanged.
const isStatic = Boolean(STATIC_BUILD);

// https://astro.build/config
export default defineConfig({
  // Omit the Cloudflare adapter entirely in static mode.
  ...(isStatic
    ? {}
    : {
        adapter: cloudflare({
          // @astrojs/cloudflare v14 reads the wrangler config directly (the old
          // `platformProxy` option was removed); configPath points at it.
          configPath: "wrangler.jsonc",
          imageService: "cloudflare",
        }),
      }),
  // The data layer reads these at RUNTIME (astro:env secrets resolve from the
  // Worker's env vars/secrets on Cloudflare, from .env / .dev.vars locally), so
  // the deployed site picks up dashboard changes — e.g. flipping CONTENT_VERSION
  // to "published" or rotating the token — without a rebuild. In the static
  // export they are read once at build time instead.
  env: {
    schema: {
      CONTENT_VERSION: envField.enum({
        access: "secret",
        context: "server",
        optional: true,
        values: ["draft", "published"],
      }),
      STORYBLOK_TOKEN: envField.string({
        access: "secret",
        context: "server",
      }),
    },
  },
  integrations: [
    storyblok({
      accessToken: STORYBLOK_TOKEN,
      bridge: {
        resolveLinks: "url",
      },
      components: {
        aboutIntro: "components/about-intro/index",
        clientsList: "components/clients-list/index",
        columnsSection: "components/columns-section/index",
        contactList: "components/contact-list/index",
        // Content type blocks
        page: "layouts/page",
        project: "layouts/project",
        servicesList: "components/services-list/index",
        splash: "layouts/splash",
        // Nestable blocks
        worksGrid: "components/works-grid/index",
      },
      enableFallbackComponent: true,
      // Live preview relies on the SSR middleware injecting per-request preview
      // payloads into locals; there is no request cycle in a static build, so
      // keep it to the SSR path only.
      livePreview: !isStatic,
    }),
  ],
  output: isStatic ? "static" : "server",
  prefetch: {
    defaultStrategy: "hover",
    prefetchAll: true,
  },
  site: SITE_URL || "https://benhaworth.info",
  vite: {
    // Expose the flag to app/middleware code as a compile-time constant so the
    // static-only branches (getStaticPaths, live-preview guards) tree-shake out
    // of the SSR build and vice-versa.
    define: {
      "import.meta.env.STATIC_BUILD": JSON.stringify(isStatic),
    },
    plugins: [tailwindcss()],
  },
});
