// @ts-check
import cloudflare from "@astrojs/cloudflare";
import { storyblok } from "@storyblok/astro";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { loadEnv } from "vite";

const { STORYBLOK_TOKEN, SITE_URL } = loadEnv(
  process.env.NODE_ENV ?? "development",
  process.cwd(),
  ""
);

// https://astro.build/config
export default defineConfig({
  adapter: cloudflare({
    // @astrojs/cloudflare v14 reads the wrangler config directly (the old
    // `platformProxy` option was removed); configPath points at it.
    configPath: "wrangler.jsonc",
    imageService: "cloudflare",
  }),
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
        // Nestable blocks
        worksGrid: "components/works-grid/index",
      },
      enableFallbackComponent: true,
      livePreview: true,
    }),
  ],
  output: "server",
  prefetch: {
    defaultStrategy: "hover",
    prefetchAll: true,
  },
  site: SITE_URL || "https://benhaworth.info",
  vite: {
    plugins: [tailwindcss()],
  },
});
