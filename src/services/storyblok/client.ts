import { STORYBLOK_TOKEN } from "astro:env/server";
import { contentVersion } from "./version";

/**
 * EU-region Storyblok Content Delivery API v2. We talk to it with plain `fetch`
 * rather than `useStoryblokApi()` / storyblok-js-client on purpose: that client
 * keeps a module-scope request throttle whose in-flight counter is decremented
 * from a `setTimeout`. On Cloudflare Workers (workerd) timers scheduled inside a
 * request are frozen once that request ends, so the counter never falls back to
 * zero, climbs to the rate limit and then queues every later call forever —
 * hanging the dev worker and poisoning long-lived production isolates.
 *
 * Plain fetch has no module-level mutable state and no timers, so it is safe.
 */
const CDN_STORIES = "https://api.storyblok.com/v2/cdn/stories";

function token(): string {
  // Resolved at request time on Cloudflare (Worker env var / secret), at build
  // time in the static export. astro:env already validates presence, but the
  // guard keeps the failure message actionable if the schema ever loosens.
  const value = STORYBLOK_TOKEN;
  if (!value) {
    throw new Error(
      "STORYBLOK_TOKEN is not set — cannot reach the Storyblok delivery API."
    );
  }
  return value;
}

/** Build the fully-qualified CDN URL for a (possibly empty) story path. */
function storiesUrl(
  path: string,
  params: Record<string, string | number | boolean>
): string {
  const query = new URLSearchParams({
    resolve_links: "url",
    token: token(),
    version: contentVersion(),
  });
  for (const [key, value] of Object.entries(params)) {
    query.set(key, String(value));
  }
  const suffix = path ? `/${path}` : "";
  return `${CDN_STORIES}${suffix}?${query.toString()}`;
}

/**
 * GET a Storyblok CDN endpoint and return the parsed JSON body. Throws a clear
 * error on any non-OK response (including 429 rate-limit) — no retry loops, no
 * timers. `notFoundOk` maps a 404 to `null` for single-story lookups.
 */
export async function fetchStories<T>(
  path: string,
  params: Record<string, string | number | boolean>,
  notFoundOk = false
): Promise<T | null> {
  const url = storiesUrl(path, params);
  const res = await fetch(url);

  if (notFoundOk && res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw new Error(
      `Storyblok request failed (${res.status} ${res.statusText}) for ${path || "cdn/stories"}`
    );
  }
  return (await res.json()) as T;
}
