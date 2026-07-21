import { gsap } from "gsap";

const LERP = 0.1;
const KEY_STEP = 320;

/**
 * Horizontal wheel/drag/keyboard scroll for the project filmstrip. A GSAP
 * ticker smooths the translate; reduced-motion falls back to native scroll.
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

  let target = 0;
  let current = 0;
  const maxScroll = () => Math.max(0, track.scrollWidth - window.innerWidth);
  const clamp = (value: number) => Math.min(maxScroll(), Math.max(0, value));

  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    const delta =
      Math.abs(event.deltaY) > Math.abs(event.deltaX)
        ? event.deltaY
        : event.deltaX;
    target = clamp(target + delta);
  };

  const onKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") {
      target = clamp(target + KEY_STEP);
    }
    if (event.key === "ArrowLeft") {
      target = clamp(target - KEY_STEP);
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
    current += (target - current) * LERP;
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
