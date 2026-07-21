const noop = () => {
  // no-op
};

/** Guard so each element is upgraded exactly once, even across observer churn. */
const WARMED_FLAG = "data-warmed";

/**
 * Look-ahead buffer warming for offscreen `<video>`s in a horizontal strip.
 *
 * Cover/gallery videos ship with `preload="metadata"`, so their buffer is cold
 * until play() — which the client feels as videos "needing a refresh to load".
 * An IntersectionObserver with a generous symmetric horizontal rootMargin
 * upgrades each video (preload="auto" + load()) once, just before its column
 * scrolls into view from either direction, then unobserves it. IO geometry
 * includes the track's CSS transform, so this works inside lerped strips.
 *
 * load() is skipped for videos that are already playing (a reset would blank
 * them); playing already warms the buffer. Returns an observer cleanup.
 */
export function preloadNearby(
  videos: readonly HTMLVideoElement[],
  rootMargin = "0px 2000px 0px 2000px"
): () => void {
  if (videos.length === 0) {
    return noop;
  }
  const observer = new IntersectionObserver(
    (entries, self) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          continue;
        }
        const video = entry.target as HTMLVideoElement;
        self.unobserve(video);
        if (video.hasAttribute(WARMED_FLAG)) {
          continue;
        }
        video.setAttribute(WARMED_FLAG, "");
        video.preload = "auto";
        if (video.paused) {
          video.load();
        }
      }
    },
    { rootMargin }
  );
  for (const video of videos) {
    if (!video.hasAttribute(WARMED_FLAG)) {
      observer.observe(video);
    }
  }
  return () => observer.disconnect();
}

/**
 * IO-driven play/pause for autoplaying strip videos: browsers never start
 * `autoplay` for videos offscreen at load, so playback is driven here — play()
 * as a video comes within the (small) look-ahead margin, pause() as it leaves
 * (currentTime kept — these are loops). Returns an observer cleanup.
 */
export function playWhileVisible(
  videos: readonly HTMLVideoElement[],
  rootMargin = "0px 400px 0px 400px"
): () => void {
  if (videos.length === 0) {
    return noop;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting) {
          video.play().catch(noop);
        } else {
          video.pause();
        }
      }
    },
    { rootMargin }
  );
  for (const video of videos) {
    observer.observe(video);
  }
  return () => observer.disconnect();
}
