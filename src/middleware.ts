// Populates Astro.locals with Storyblok Visual Editor preview payloads so
// getPayload() can serve live-edited content in the bridge. Astro requires the
// middleware entry to export `onRequest`, so re-exporting the vendor handler is
// the documented pattern here.
//
// The static-export build (`pnpm build:static`) has no live request cycle and
// no live-preview integration, so it uses a pass-through instead — the vendor
// handler tree-shakes out of that build.
import { onRequest as storyblokOnRequest } from "@storyblok/astro/middleware.ts";
import { defineMiddleware } from "astro/middleware";

export const onRequest = import.meta.env.STATIC_BUILD
  ? defineMiddleware((_context, next) => next())
  : storyblokOnRequest;
