import "./nav-direction";
import { setupClock } from "./clock";
import { setupFilmstrip } from "./filmstrip";
import { setupScroll } from "./motion";
import { setupProjectInfo } from "./project-info";
import { setupSplashVideo } from "./splash-video";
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

  // Splash landing page (`/`): pauses whichever of the two breakpoint videos is
  // hidden. No-ops everywhere else.
  cleanups.push(setupSplashVideo());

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
