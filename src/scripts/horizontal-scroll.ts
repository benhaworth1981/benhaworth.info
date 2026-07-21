import { gsap } from "gsap";

interface Options {
  /** Pixels moved per arrow-key press. */
  keyStep?: number;
  /** Lerp factor per frame (basora feel ≈ 0.1). */
  lerp?: number;
  /**
   * Endless loop mode (basora home strip). When true the target is never
   * clamped and the applied translate wraps modulo `loopWidth`, so scrolling
   * past the last column seamlessly continues with the first in both
   * directions. The track MUST render two identical copies of the content for
   * the wrap to be seam-invisible. Defaults to false so the filmstrip keeps its
   * finite, clamped behaviour.
   */
  loop?: boolean;
  /**
   * Getter for the width of ONE content copy including its trailing gap, i.e.
   * the horizontal period. A getter (not a value) so callers can recompute it
   * on resize / image load without rebuilding the scroller. Only consulted in
   * loop mode.
   */
  loopWidth?: () => number;
}

/**
 * Wheel / trackpad / drag / arrow-key driven horizontal travel with a smooth
 * lerped GSAP ticker. Vertical wheel input is mapped to horizontal motion so a
 * normal mouse wheel scrolls the strip sideways (the basora interaction).
 *
 * Shared by the home works strip and the project filmstrip. Returns a cleanup
 * that removes every listener and clears the transform.
 */
export function createHorizontalScroll(
  root: HTMLElement,
  track: HTMLElement,
  options: Options = {}
): () => void {
  const lerp = options.lerp ?? 0.1;
  const keyStep = options.keyStep ?? 320;
  const loop = options.loop ?? false;
  const { loopWidth } = options;

  let target = 0;
  let current = 0;
  const maxScroll = () => Math.max(0, track.scrollWidth - window.innerWidth);
  // Loop mode is unbounded — the wrap happens on the applied translate, not the
  // target; a finite scroller stays clamped to its extents.
  const clamp = (value: number) =>
    loop ? value : Math.min(maxScroll(), Math.max(0, value));

  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    // Favour whichever axis the input emphasises: vertical wheel → horizontal
    // travel, but a trackpad horizontal pan is honoured directly.
    const delta =
      Math.abs(event.deltaY) > Math.abs(event.deltaX)
        ? event.deltaY
        : event.deltaX;
    target = clamp(target + delta);
  };

  const onKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") {
      target = clamp(target + keyStep);
    }
    if (event.key === "ArrowLeft") {
      target = clamp(target - keyStep);
    }
  };

  // A press only becomes a drag after DRAG_THRESHOLD px of travel. Capturing
  // the pointer on every pointerdown would retarget the eventual click to the
  // strip root (breaking link navigation), so capture is deferred until a real
  // drag starts, and the click that follows a drag is swallowed.
  const DRAG_THRESHOLD = 6;
  let pressed = false;
  let dragging = false;
  let didDrag = false;
  let startX = 0;
  let startTarget = 0;
  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) {
      return;
    }
    pressed = true;
    didDrag = false;
    startX = event.clientX;
    startTarget = target;
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!pressed) {
      return;
    }
    const dx = event.clientX - startX;
    if (!dragging && Math.abs(dx) > DRAG_THRESHOLD) {
      dragging = true;
      didDrag = true;
      root.setPointerCapture(event.pointerId);
      root.classList.add("is-dragging");
    }
    if (dragging) {
      target = clamp(startTarget - dx);
    }
  };
  const onPointerUp = (event: PointerEvent) => {
    pressed = false;
    if (!dragging) {
      return;
    }
    dragging = false;
    if (root.hasPointerCapture(event.pointerId)) {
      root.releasePointerCapture(event.pointerId);
    }
    root.classList.remove("is-dragging");
  };
  const onClick = (event: MouseEvent) => {
    // A click generated at the end of a drag must not navigate.
    if (didDrag) {
      didDrag = false;
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const tick = () => {
    current += (target - current) * lerp;

    let applied = current;
    if (loop) {
      const width = loopWidth?.() ?? 0;
      if (width > 0) {
        // Keep the running values bounded to one period while idle so they
        // never drift into float-precision territory over a long session.
        // Shifting current and target by the same multiple leaves the lerp
        // delta untouched; we skip it mid-drag so pointer maths stays valid.
        if (!dragging) {
          const shift = Math.floor(current / width) * width;
          if (shift !== 0) {
            current -= shift;
            target -= shift;
          }
        }
        // Seam-invisible wrap: with two identical copies, the window
        // [applied, applied + viewport) is always contiguous real content, and
        // position `width` shows the same pixels as position 0 (the copy
        // boundary). The double-mod keeps negative travel wrapping correctly.
        applied = ((current % width) + width) % width;
      }
    }

    track.style.transform = `translate3d(${-applied}px,0,0)`;
  };
  gsap.ticker.add(tick);

  root.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);
  root.addEventListener("pointerdown", onPointerDown);
  root.addEventListener("pointermove", onPointerMove);
  root.addEventListener("pointerup", onPointerUp);
  root.addEventListener("pointercancel", onPointerUp);
  root.addEventListener("click", onClick, { capture: true });

  return () => {
    gsap.ticker.remove(tick);
    root.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKey);
    root.removeEventListener("pointerdown", onPointerDown);
    root.removeEventListener("pointermove", onPointerMove);
    root.removeEventListener("pointerup", onPointerUp);
    root.removeEventListener("pointercancel", onPointerUp);
    root.removeEventListener("click", onClick, { capture: true });
    track.style.transform = "";
  };
}
