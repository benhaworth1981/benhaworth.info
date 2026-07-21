// @ts-check
import cloudflare from "@astrojs/cloudflare";
import { storyblok } from "@storyblok/astro";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { loadEnv } from "vite";

const { STORYBLOK_TOKEN, SITE_URL } = loadEnv(
  process.env.NODE_ENV ?? "development",
  process.cwd(),
  "",
);

// https://astro.build/config
export default defineConfig({
  site: SITE_URL || "https://benhaworth.info",
  output: "server",
  adapter: cloudflare({
    imageService: "cloudflare",
    platformProxy: {
      enabled: true,
      configPath: "wrangler.jsonc",
    },
  }),
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover",
  },
  integrations: [
    storyblok({
      accessToken: STORYBLOK_TOKEN,
      livePreview: true,
      bridge: {
        resolveLinks: "url",
      },
      components: {
        // Content type blocks
        page: "layouts/page",
        project: "layouts/project",
        // Nestable blocks
        worksGrid: "components/works-grid/index",
        columnsSection: "components/columns-section/index",
        aboutIntro: "components/about-intro/index",
        servicesList: "components/services-list/index",
        clientsList: "components/clients-list/index",
        contactList: "components/contact-list/index",
      },
      enableFallbackComponent: true,
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
