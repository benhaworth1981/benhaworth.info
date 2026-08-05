import "./nav-direction";
import { setupClock } from "./clock";
import { setupFilmstrip } from "./filmstrip";
import { setupScroll } from "./motion";
import { setupProjectInfo } from "./project-info";
import { setupSplash } from "./splash";
import { setupWorksCovers } from "./works-covers";
import { setupWorksStrip } from "./works-strip";

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let cleanups: Array<() => void> = [];

const teardown = () => {
  for (const cleanup of cleanups) {
    cleanup();
  }
  cleanups = [];
};

const setup = () => {
  teardown();
  const reduced = prefersReducedMotion();
  const isProjectPage = document.querySelector("[data-filmstrip]") !== null;
  const isWorksStrip = document.querySelector("[data-works-strip]") !== null;

  // Splash runs on every page-load event regardless of page type — it strips
  // its own instant-removal logic for non-first loads (see splash.ts).
  cleanups.push(setupSplash(reduced));

  if (isProjectPage) {
    cleanups.push(setupFilmstrip(reduced));
    cleanups.push(setupProjectInfo());
  } else if (isWorksStrip) {
    cleanups.push(setupWorksStrip(reduced));
    cleanups.push(setupWorksCovers(reduced));
  } else {
    cleanups.push(setupScroll(reduced));
  }

  cleanups.push(setupClock());
};

// astro:page-load fires on first load and after every view transition.
document.addEventListener("astro:page-load", setup);
document.addEventListener("astro:before-swap", teardown);
