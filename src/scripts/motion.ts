import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const REVEAL_SELECTOR = "[data-reveal]";

interface ScrollOptions {
  /**
   * Endless vertical loop (works-page mobile only, for parity with the desktop
   * strip). Lenis `infinite` wraps the scroll position so the duplicated clone
   * set below the real list produces a continuous loop in both directions;
   * `syncTouch` is enabled alongside it because Lenis requires it for infinite
   * scrolling on touch devices. About/contact pass nothing → finite scroll.
   */
  infinite?: boolean;
  /**
   * Scroll offset (px) to jump to immediately after init — used to restore the
   * mobile works strip where the visitor left it. Applied with Lenis
   * `immediate` so there is no visible scroll animation on page load.
   */
  initial?: number;
  /**
   * Called by the cleanup with the current Lenis scroll offset so callers can
   * persist it for the next visit.
   */
  onTeardown?: (position: number) => void;
}

/**
 * Lenis smooth scroll + GSAP scroll-triggered reveals for scrolling pages.
 * Returns a cleanup that fully tears down for the next navigation.
 */
export function setupScroll(
  reduced: boolean,
  options: ScrollOptions = {}
): () => void {
  const infinite = options.infinite ?? false;
  const reveals = gsap.utils.toArray<HTMLElement>(REVEAL_SELECTOR);

  if (reduced || (reveals.length === 0 && !infinite)) {
    // Reduced-motion (or a finite page with nothing to reveal): CSS keeps
    // content visible. Native scroll can't loop, so reduced-motion mobile stays
    // finite by design (the works list hides its loop clones in this mode — see
    // works-grid CSS). An infinite page still needs Lenis to run the loop even
    // with zero reveals (the project filmstrip has none), so it does not
    // short-circuit here — the reveal setup below is a safe no-op when empty.
    return () => {
      // no-op
    };
  }

  const lenis = new Lenis({ infinite, lerp: 0.1, syncTouch: infinite });
  const onScroll = () => ScrollTrigger.update();
  lenis.on("scroll", onScroll);

  // Restore before the reveal triggers are built: scrollTo/immediate writes the
  // native scroll position synchronously, so the ScrollTrigger.refresh() below
  // evaluates against the restored offset and reveals whatever is now in view.
  // Infinite mode keeps its own wrap, so any saved value is in range.
  const initial = options.initial ?? 0;
  if (Number.isFinite(initial) && initial > 0) {
    lenis.scrollTo(initial, { force: true, immediate: true });
  }

  const raf = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  gsap.set(reveals, { opacity: 0, y: 40 });
  const triggers = ScrollTrigger.batch(REVEAL_SELECTOR, {
    onEnter: (batch) =>
      gsap.to(batch, {
        duration: 0.9,
        ease: "power2.out",
        opacity: 1,
        overwrite: true,
        stagger: 0.08,
        y: 0,
      }),
    start: "top 92%",
  });
  ScrollTrigger.refresh();

  return () => {
    options.onTeardown?.(lenis.scroll);
    for (const trigger of triggers) {
      trigger.kill();
    }
    lenis.off("scroll", onScroll);
    gsap.ticker.remove(raf);
    lenis.destroy();
    gsap.set(reveals, { clearProps: "all" });
  };
}
