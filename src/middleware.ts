// Populates Astro.locals with Storyblok Visual Editor preview payloads so
// getPayload() can serve live-edited content in the bridge. Astro requires the
// middleware entry to export `onRequest`, so re-exporting the vendor handler is
// the documented pattern here.
// biome-ignore lint/performance/noBarrelFile: Astro middleware entrypoint must re-export onRequest.
export { onRequest } from "@storyblok/astro/middleware.ts";
