import { createHorizontalScroll } from "./horizontal-scroll";
import { playWhileVisible, preloadNearby } from "./video-warmup";

const DESKTOP = "(min-width: 1024px)";

const noop = () => {
  // no-op
};

/**
 * Project filmstrip. Desktop (≥1024px) is a fixed full-viewport HORIZONTAL
 * scroller: vertical wheel/drag/keyboard drives smooth lerped horizontal
 * travel (reduced-motion falls back to native horizontal scroll). Below 1024px
 * the gallery is a vertical native-scroll list in normal page flow (CSS only —
 * no transform scroller), matching the mobile works list.
 *
 * Re-runs its own build when the viewport crosses the 1024px breakpoint so a
 * resize swaps cleanly between the two modes (mirrors works-strip.ts).
 *
 * Gallery videos ship with `autoplay` for no-JS, but browsers never fire it for
 * items offscreen at load and their buffer stays cold until play(). The shared
 * warm-up observers preload each ahead of view and drive play/pause as it
 * travels in — needed in BOTH modes, so they run once outside the breakpoint
 * build. Their default rootMargins are symmetric enough to also cover the
 * vertical list, and preloading is only network so reduced-motion is unaffected.
 */
export function setupFilmstrip(reduced: boolean): () => void {
  const root = document.querySelector<HTMLElement>("[data-filmstrip]");
  const track = document.querySelector<HTMLElement>("[data-filmstrip-track]");
  if (!(root && track)) {
    return noop;
  }

  const videos = Array.from(track.querySelectorAll<HTMLVideoElement>("video"));
  const stopPreload = preloadNearby(videos);
  const stopPlayback = playWhileVisible(videos);

  const mql = window.matchMedia(DESKTOP);
  let active: () => void = noop;

  const build = () => {
    // Below 1024px there is no scroller — the vertical list is native scroll.
    active = mql.matches ? buildDesktop(root, track, reduced) : noop;
  };

  const rebuild = () => {
    active();
    build();
  };

  build();
  mql.addEventListener("change", rebuild);

  return () => {
    mql.removeEventListener("change", rebuild);
    active();
    stopPreload();
    stopPlayback();
  };
}

/** Desktop horizontal lerp scroller; reduced-motion → native overflow scroll. */
function buildDesktop(
  root: HTMLElement,
  track: HTMLElement,
  reduced: boolean
): () => void {
  if (reduced) {
    root.style.overflowX = "auto";
    return () => {
      root.style.overflowX = "";
    };
  }

  return createHorizontalScroll(root, track);
}
