import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const REVEAL_SELECTOR = "[data-reveal]";

/**
 * Lenis smooth scroll + GSAP scroll-triggered reveals for scrolling pages.
 * Returns a cleanup that fully tears down for the next navigation.
 */
export function setupScroll(reduced: boolean): () => void {
  const reveals = gsap.utils.toArray<HTMLElement>(REVEAL_SELECTOR);

  if (reduced || reveals.length === 0) {
    // Reduced-motion (or nothing to reveal): CSS keeps content visible.
    return () => {
      // no-op
    };
  }

  const lenis = new Lenis({ lerp: 0.1 });
  const onScroll = () => ScrollTrigger.update();
  lenis.on("scroll", onScroll);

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
    for (const trigger of triggers) {
      trigger.kill();
    }
    lenis.off("scroll", onScroll);
    gsap.ticker.remove(raf);
    lenis.destroy();
    gsap.set(reveals, { clearProps: "all" });
  };
}
