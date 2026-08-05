const noop = () => {
  // no-op
};

const SESSION_KEY = "splash-dismissed";
const FADE_MS = 500;

/**
 * Splash overlay is server-rendered into every page by base.astro (globals are
 * fetched there), so a client-side view transition swap re-renders it just
 * like the first load would. This module-scope flag is the only thing that
 * tells the two apart: it starts false, flips true the first time
 * `setupSplash` runs, and every subsequent run (i.e. every navigation after
 * the first) instantly strips whatever splash markup the swap brought in —
 * no fade, it must never re-show mid-session. The flag survives navigations
 * because ES module top-level state is created once per module instance and
 * `astro:page-load` only ever re-invokes the exported function, never
 * re-imports the module.
 */
let hasBooted = false;

/** Removes the overlay with no transition and restores page scroll. */
function removeInstantly(splash: HTMLElement) {
  splash.remove();
  document.documentElement.style.overflow = "";
}

/**
 * Wires the CMS-controlled splash/intro overlay (globals.splash_media): a
 * full-bleed looping image/GIF/video that blocks the page until dismissed.
 *
 * - "every" (default) frequency shows it on every full load; "session" shows
 *   it once per browser session via a sessionStorage flag set on dismissal.
 * - Reduced motion always skips it immediately (the media only ever
 *   autoplays/loops — there is nothing accessible to show).
 * - Dismiss fires on any click/tap on the overlay, or Enter/Space/Escape. The
 *   overlay is a native <button>, so Enter/Space already dispatch a `click`
 *   event on their own — only Escape needs an explicit keydown listener.
 *   Dismissal fades out over ~0.5s then removes from the DOM and restores
 *   scrolling.
 * - Page scroll is locked (documentElement overflow: hidden) only while the
 *   overlay is up, cleared on dismissal or instant removal.
 */
export function setupSplash(reduced: boolean): () => void {
  const splash = document.querySelector<HTMLElement>("[data-splash]");
  if (!splash) {
    hasBooted = true;
    return noop;
  }

  if (hasBooted) {
    removeInstantly(splash);
    return noop;
  }
  hasBooted = true;

  const frequency =
    splash.dataset.splashFrequency === "session" ? "session" : "every";
  const alreadySeenThisSession =
    frequency === "session" && sessionStorage.getItem(SESSION_KEY) === "1";

  if (reduced || alreadySeenThisSession) {
    removeInstantly(splash);
    return noop;
  }

  document.documentElement.style.overflow = "hidden";
  splash.focus();

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) {
      return;
    }
    dismissed = true;
    sessionStorage.setItem(SESSION_KEY, "1");
    document.documentElement.style.overflow = "";
    splash.classList.add("is-dismissing");
    window.setTimeout(() => splash.remove(), FADE_MS);
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      dismiss();
    }
  };

  splash.addEventListener("click", dismiss);
  splash.addEventListener("keydown", onKeydown);

  return () => {
    splash.removeEventListener("click", dismiss);
    splash.removeEventListener("keydown", onKeydown);
  };
}
