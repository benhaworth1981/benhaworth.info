import { gsap } from "gsap";

interface Options {
  /** Pixels moved per arrow-key press. */
  keyStep?: number;
  /** Lerp factor per frame (basora feel ≈ 0.1). */
  lerp?: number;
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

  let target = 0;
  let current = 0;
  const maxScroll = () => Math.max(0, track.scrollWidth - window.innerWidth);
  const clamp = (value: number) => Math.min(maxScroll(), Math.max(0, value));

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

  let dragging = false;
  let startX = 0;
  let startTarget = 0;
  const onPointerDown = (event: PointerEvent) => {
    dragging = true;
    startX = event.clientX;
    startTarget = target;
    root.setPointerCapture(event.pointerId);
    root.classList.add("is-dragging");
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!dragging) {
      return;
    }
    target = clamp(startTarget - (event.clientX - startX));
  };
  const onPointerUp = (event: PointerEvent) => {
    dragging = false;
    root.releasePointerCapture(event.pointerId);
    root.classList.remove("is-dragging");
  };

  const tick = () => {
    current += (target - current) * lerp;
    track.style.transform = `translate3d(${-current}px,0,0)`;
  };
  gsap.ticker.add(tick);

  root.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);
  root.addEventListener("pointerdown", onPointerDown);
  root.addEventListener("pointermove", onPointerMove);
  root.addEventListener("pointerup", onPointerUp);
  root.addEventListener("pointercancel", onPointerUp);

  return () => {
    gsap.ticker.remove(tick);
    root.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKey);
    root.removeEventListener("pointerdown", onPointerDown);
    root.removeEventListener("pointermove", onPointerMove);
    root.removeEventListener("pointerup", onPointerUp);
    root.removeEventListener("pointercancel", onPointerUp);
    track.style.transform = "";
  };
}
