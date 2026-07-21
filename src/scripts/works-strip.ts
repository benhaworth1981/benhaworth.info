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
    active = mql.matches
      ? buildDesktop(strip, track, reduced)
      : setupScroll(reduced);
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
    // Native horizontal scroll — no lerp, content already visible.
    strip.style.overflowX = "auto";
    return () => {
      strip.style.overflowX = "";
    };
  }

  const scrollCleanup = createHorizontalScroll(strip, track, { lerp: 0.1 });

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
    observer.disconnect();
    scrollCleanup();
    gsap.set(reveals, { clearProps: "all" });
  };
}
