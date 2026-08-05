/**
 * Sets data-nav-dir="fwd" | "back" on <html> for each client-side navigation
 * so the view-transition CSS in global.css can pick the conveyor direction
 * (basora pattern: forward = old exits up / new rises from the bottom,
 * back = old drops down / new descends from the top).
 *
 * Direction is derived from a vertical route ranking rather than history. The
 * splash landing page (`/`) is the shallowest, so entering the site from it
 * reads as forward (the works strip rises in from the bottom); then the works
 * strip, then a project detail beneath it, then about, then contact.
 */
const rankOf = (pathname: string): number => {
  const path =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  if (path === "" || path === "/") {
    return 0;
  }
  if (path === "/works") {
    return 1;
  }
  if (path.startsWith("/works/")) {
    return 2;
  }
  if (path === "/about") {
    return 3;
  }
  if (path === "/contact") {
    return 4;
  }
  return 5;
};

let currentDir = "fwd";
let currentChrome = "same";

type NavEvent = Event & { from?: URL; to?: URL };

const PROJECT_PATH_RE = /^\/works\/.+/;
const isProject = (pathname: string) => PROJECT_PATH_RE.test(pathname);

const compute = (event: NavEvent) => {
  if (event.from && event.to) {
    currentDir =
      rankOf(event.to.pathname) < rankOf(event.from.pathname) ? "back" : "fwd";
    // The fixed chrome swaps between the site nav and the project controls —
    // the CSS sequences that swap (outgoing chrome drops first, incoming chrome
    // rises late) based on which way we're crossing the project boundary.
    const fromProject = isProject(event.from.pathname);
    const toProject = isProject(event.to.pathname);
    if (toProject && !fromProject) {
      currentChrome = "to-project";
    } else if (fromProject && !toProject) {
      currentChrome = "from-project";
    } else {
      currentChrome = "same";
    }
  }
  document.documentElement.dataset.navDir = currentDir;
  document.documentElement.dataset.vtChrome = currentChrome;
};

// before-preparation fires at click time, so the attribute is in place before
// the view transition snapshots; the swap replaces <html> attributes with the
// incoming document's, so before-swap and after-swap re-apply it.
document.addEventListener("astro:before-preparation", compute);
document.addEventListener("astro:before-swap", compute);
document.addEventListener("astro:after-swap", () => {
  document.documentElement.dataset.navDir = currentDir;
  document.documentElement.dataset.vtChrome = currentChrome;
});
