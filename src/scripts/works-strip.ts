import { gsap } from "gsap";
import { createHorizontalScroll } from "./horizontal-scroll";
import { setupScroll } from "./motion";

const DESKTOP = "(min-width: 1024px)";
const REVEAL_SELECTOR = "[data-reveal]";

const noop = () => {
  // no-op
};

/**
 * Home works strip. Desktop (≥1024px) is a full-viewport HORIZONTAL scroller:
 * vertical wheel drives smooth lerped horizontal travel, columns reveal as they
 * enter. Mobile/tablet delegates to the shared vertical Lenis scroll + reveals.
 *
 * Reduced-motion desktop falls back to native horizontal scroll (no lerp, no
 * reveal); reduced-motion mobile falls back to the native vertical list.
 *
 * Re-runs its own build when the viewport crosses the 1024px breakpoint so a
 * resize swaps cleanly between the two modes.
 */
export function setupWorksStrip(reduced: boolean): () => void {
  const strip = document.querySelector<HTMLElement>("[data-works-strip]");
  const track = strip?.querySelector<HTMLElement>("[data-works-track]");
  if (!(strip && track)) {
    return noop;
  }

  const mql = window.matchMedia(DESKTOP);
  let active: () => void = noop;

  const build = () => {
    // Mobile/tablet delegates to the shared vertical Lenis scroll, but with
    // `infinite` enabled so the works list loops endlessly like the desktop
    // strip. Only this path passes it — about/contact keep finite scrolling.
    active = mql.matches
      ? buildDesktop(strip, track, reduced)
      : setupScroll(reduced, { infinite: true });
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
  };
}

/** Desktop horizontal scroller + intersection-driven column reveals. */
function buildDesktop(
  strip: HTMLElement,
  track: HTMLElement,
  reduced: boolean
): () => void {
  if (reduced) {
    // Native horizontal scroll — no lerp, content already visible. A native
    // overflow scroller cannot loop (there is no way to wrap its scrollLeft),
    // so the reduced-motion desktop fallback stays finite/clamped by design.
    strip.style.overflowX = "auto";
    return () => {
      strip.style.overflowX = "";
    };
  }

  // loopWidth = the horizontal period = distance from the first column of copy 1
  // to the first column of copy 2 (= one copy's width including any trailing
  // gap). Measured from layout rather than assumed because column widths track
  // the 46vw clamp and the aspect-ratio image boxes; a wrong width would show a
  // visible jump at the seam. Cached and recomputed on resize / image load (see
  // below) so the per-frame scroller getter never forces a reflow.
  const columns = Array.from(
    track.querySelectorAll<HTMLElement>(".works__col")
  );
  let loopWidth = 0;
  const measureLoopWidth = () => {
    const half = columns.length / 2;
    const [first] = columns;
    const second = columns[half];
    if (first && second) {
      loopWidth = second.offsetLeft - first.offsetLeft;
    }
  };
  measureLoopWidth();

  const scrollCleanup = createHorizontalScroll(strip, track, {
    lerp: 0.1,
    loop: true,
    loopWidth: () => loopWidth,
  });

  // Column widths settle with layout, fonts and images. A ResizeObserver on the
  // track catches viewport/layout changes; image `load` handlers catch the
  // aspect-ratio boxes resolving. Both just re-measure the cached period.
  const resizeObserver = new ResizeObserver(measureLoopWidth);
  resizeObserver.observe(track);
  const images = Array.from(track.querySelectorAll<HTMLImageElement>("img"));
  const onImageLoad = () => measureLoopWidth();
  for (const img of images) {
    if (!img.complete) {
      img.addEventListener("load", onImageLoad);
    }
  }

  const reveals = Array.from(
    strip.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)
  );
  gsap.set(reveals, { opacity: 0, x: 40 });

  // IntersectionObserver reports geometry including the track's CSS transform,
  // so columns reveal as the strip travels them into view.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          gsap.to(entry.target, {
            duration: 0.9,
            ease: "power2.out",
            opacity: 1,
            overwrite: true,
            x: 0,
          });
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.01 }
  );
  for (const el of reveals) {
    observer.observe(el);
  }

  return () => {
    resizeObserver.disconnect();
    for (const img of images) {
      img.removeEventListener("load", onImageLoad);
    }
    observer.disconnect();
    scrollCleanup();
    gsap.set(reveals, { clearProps: "all" });
  };
}
