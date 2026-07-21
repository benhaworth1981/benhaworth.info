import { setupClock } from "./clock";
import { setupFilmstrip } from "./filmstrip";
import { setupScroll } from "./motion";
import { setupProjectInfo } from "./project-info";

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

  if (isProjectPage) {
    cleanups.push(setupFilmstrip(reduced));
    cleanups.push(setupProjectInfo());
  } else {
    cleanups.push(setupScroll(reduced));
  }

  cleanups.push(setupClock());
};

// astro:page-load fires on first load and after every view transition.
document.addEventListener("astro:page-load", setup);
document.addEventListener("astro:before-swap", teardown);
