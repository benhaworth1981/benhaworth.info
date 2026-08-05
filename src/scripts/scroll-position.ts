/**
 * Session-scoped scroll-position memory for the works strip (`/works`).
 *
 * The client asked to "go back to where you were on the carousel": navigating
 * strip -> project -> Back must resume the strip where it was left. Astro's view
 * transitions rebuild the page (and our scrollers) from scratch on every
 * navigation, so the position is stashed in sessionStorage — per tab, and gone
 * when the tab closes.
 *
 * Desktop (transform scroller) and mobile (Lenis vertical scroll) measure
 * position in different coordinate spaces, so they keep separate keys: a value
 * saved by one mode must never be restored into the other after a resize.
 */

/** Desktop horizontal strip: px of travel (already wrapped to one loop period). */
export const WORKS_STRIP_POS_KEY = "works-strip-pos";
/** Mobile vertical strip: Lenis scroll offset in px. */
export const WORKS_STRIP_POS_KEY_MOBILE = "works-strip-pos:mobile";

/**
 * Reads a saved position. Returns undefined when nothing is stored, the value is
 * unusable, or storage is unavailable (Safari private mode throws on access), so
 * callers simply start from the beginning.
 */
export function readScrollPos(key: string): number | undefined {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw === null) {
      return;
    }
    const value = Number.parseFloat(raw);
    return Number.isFinite(value) ? value : undefined;
  } catch {
    // Storage disabled/blocked (Safari private mode throws on access) — falling
    // through returns undefined, i.e. "no saved position".
  }
}

/** Persists a position. Silently ignores unavailable/full storage. */
export function writeScrollPos(key: string, value: number): void {
  if (!Number.isFinite(value)) {
    return;
  }
  try {
    sessionStorage.setItem(key, String(Math.round(value)));
  } catch {
    // Position memory is a nicety, not a requirement: a failed save must never
    // break navigation.
  }
}
