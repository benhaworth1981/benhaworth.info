import { createHorizontalScroll } from "./horizontal-scroll";
import { playWhileVisible, preloadNearby } from "./video-warmup";

/**
 * Horizontal wheel/drag/keyboard scroll for the project filmstrip. Reuses the
 * shared lerp loop; reduced-motion falls back to native horizontal scroll.
 *
 * Gallery videos have the same offscreen problem as the works-strip covers:
 * `autoplay` never fires for items far down the track and their buffer is
 * cold when reached. The shared warm-up observers preload them ahead of view
 * and drive play/pause as they travel in/out. The markup keeps `autoplay` for
 * no-JS; playback rules are unchanged (gallery videos always loop muted), so
 * both run under reduced motion too — preloading is only network.
 */
export function setupFilmstrip(reduced: boolean): () => void {
  const root = document.querySelector<HTMLElement>("[data-filmstrip]");
  const track = document.querySelector<HTMLElement>("[data-filmstrip-track]");
  if (!(root && track)) {
    return () => {
      // no-op
    };
  }

  const videos = Array.from(track.querySelectorAll<HTMLVideoElement>("video"));
  const stopPreload = preloadNearby(videos);
  const stopPlayback = playWhileVisible(videos);

  if (reduced) {
    root.style.overflowX = "auto";
    return () => {
      stopPreload();
      stopPlayback();
      root.style.overflowX = "";
    };
  }

  const stopScroll = createHorizontalScroll(root, track);
  return () => {
    stopPreload();
    stopPlayback();
    stopScroll();
  };
}
