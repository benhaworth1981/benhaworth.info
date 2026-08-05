import { CONTENT_VERSION } from "astro:env/server";

/**
 * Draft in dev, published in prod — overridable via the CONTENT_VERSION env
 * var. As an astro:env secret this resolves from the Worker's env at request
 * time on Cloudflare (so flipping it in the dashboard needs no rebuild) and
 * from .env at build time in the static export.
 */
export function contentVersion(): "draft" | "published" {
  if (CONTENT_VERSION) {
    return CONTENT_VERSION;
  }
  return import.meta.env.PROD ? "published" : "draft";
}
