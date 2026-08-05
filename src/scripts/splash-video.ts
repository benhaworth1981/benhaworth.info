const DESKTOP = "(min-width: 768px)";

const noop = () => {
  // no-op
};

/**
 * Splash landing page (src/layouts/splash.astro) server-renders BOTH the
 * desktop and mobile videos — the right one is in the markup on arrival with no
 * client-side src swap, and a no-JS visitor still gets a playing loop. CSS shows
 * exactly one of them; this pauses the hidden one so it stops buffering a file
 * nobody can see, and keeps the pair in sync when the viewport crosses the
 * mobile breakpoint.
 *
 * No-ops on every other page, and on a single-video splash (which renders one
 * unclassed <video> and no data-splash-video attributes at all).
 */
export function setupSplashVideo(): () => void {
  const videos = Array.from(
    document.querySelectorAll<HTMLVideoElement>("[data-splash-video]")
  );
  if (videos.length < 2) {
    return noop;
  }

  const mql = window.matchMedia(DESKTOP);

  const apply = () => {
    for (const video of videos) {
      const isVisible =
        (video.dataset.splashVideo === "desktop") === mql.matches;
      if (isVisible) {
        // Autoplay can be refused (low-power mode, policy); the poster frame
        // stays up, which is an acceptable degradation for a decorative loop.
        video.play().catch(noop);
      } else {
        video.pause();
      }
    }
  };

  apply();
  mql.addEventListener("change", apply);

  return () => {
    mql.removeEventListener("change", apply);
  };
}
