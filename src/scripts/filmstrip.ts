import { createHorizontalScroll } from "./horizontal-scroll";

/**
 * Horizontal wheel/drag/keyboard scroll for the project filmstrip. Reuses the
 * shared lerp loop; reduced-motion falls back to native horizontal scroll.
 */
export function setupFilmstrip(reduced: boolean): () => void {
  const root = document.querySelector<HTMLElement>("[data-filmstrip]");
  const track = document.querySelector<HTMLElement>("[data-filmstrip-track]");
  if (!(root && track)) {
    return () => {
      // no-op
    };
  }

  if (reduced) {
    root.style.overflowX = "auto";
    return () => {
      root.style.overflowX = "";
    };
  }

  return createHorizontalScroll(root, track);
}
