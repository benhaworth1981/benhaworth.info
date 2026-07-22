import { createHorizontalScroll } from "./horizontal-scroll";
import { setupScroll } from "./motion";
import { playWhileVisible, preloadNearby } from "./video-warmup";

const DESKTOP = "(min-width: 1024px)";

const noop = () => {
  // no-op
};

/**
 * Project filmstrip. Desktop (≥1024px) is a fixed full-viewport HORIZONTAL
 * scroller: vertical wheel/drag/keyboard drives smooth lerped horizontal
 * travel (reduced-motion falls back to native horizontal scroll). Below 1024px
 * the gallery is a vertical list in normal page flow (CSS only — no transform
 * scroller), matching the mobile works list. On a >2-item gallery
 * (`data-filmstrip-loop`) the mobile list loops endlessly via the shared Lenis
 * `infinite` page scroll, exactly like the mobile works strip; 1-2-item
 * galleries and reduced-motion keep native finite scroll.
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

  // A looping gallery (>2 items) drives its mobile vertical list with the shared
  // Lenis `infinite` page scroll so it wraps endlessly like the mobile works
  // strip. Finite galleries (1-2 items) and reduced-motion keep native scroll —
  // native overflow can't wrap its scroll position, and setupScroll no-ops under
  // reduced-motion anyway, so both fall through to `noop` here.
  const loops = root.hasAttribute("data-filmstrip-loop") && !reduced;
  const buildMobile = () =>
    loops ? setupScroll(reduced, { infinite: true }) : noop;

  const build = () => {
    active = mql.matches ? buildDesktop(root, track, reduced) : buildMobile();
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
    // Native horizontal scroll — no lerp, no loop. A native overflow scroller
    // cannot wrap its scrollLeft, so the reduced-motion fallback stays finite
    // (the clones are hidden by CSS in this mode).
    root.style.overflowX = "auto";
    return () => {
      root.style.overflowX = "";
    };
  }

  // With 1-2 gallery items the strip is finite/clamped (no clones rendered);
  // `data-filmstrip-loop` is only present when the gallery has >2 items and the
  // track carries two identical copies.
  if (!root.hasAttribute("data-filmstrip-loop")) {
    return createHorizontalScroll(root, track);
  }

  return buildLoop(root, track);
}

/**
 * Endless loop scroller for a >2-item filmstrip. Mirrors works-strip.ts: the
 * loop period is the distance from the first item of copy 1 to the first item
 * of copy 2 (one copy's width including its trailing gap), measured from layout
 * and recomputed on resize / image load so the per-frame getter never reflows.
 */
function buildLoop(root: HTMLElement, track: HTMLElement): () => void {
  const itemEls = Array.from(
    track.querySelectorAll<HTMLElement>(".film__item")
  );
  let loopWidth = 0;
  const measureLoopWidth = () => {
    const half = itemEls.length / 2;
    const [first] = itemEls;
    const second = itemEls[half];
    if (first && second) {
      loopWidth = second.offsetLeft - first.offsetLeft;
    }
  };
  measureLoopWidth();

  const scrollCleanup = createHorizontalScroll(root, track, {
    loop: true,
    loopWidth: () => loopWidth,
  });

  const resizeObserver = new ResizeObserver(measureLoopWidth);
  resizeObserver.observe(track);
  const images = Array.from(track.querySelectorAll<HTMLImageElement>("img"));
  const onImageLoad = () => measureLoopWidth();
  for (const img of images) {
    if (!img.complete) {
      img.addEventListener("load", onImageLoad);
    }
  }

  return () => {
    resizeObserver.disconnect();
    for (const img of images) {
      img.removeEventListener("load", onImageLoad);
    }
    scrollCleanup();
  };
}
