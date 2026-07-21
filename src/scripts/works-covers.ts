const noop = () => {
  // no-op
};

/**
 * Wires video-cover playback in the works strip.
 *
 * Loop covers keep the `autoplay` attribute for no-JS semantics, but playback
 * is driven here: Chrome does not start autoplay for videos offscreen at load,
 * and the strip's transformed track can put a column thousands of pixels away —
 * it would still be paused when it travels into view. An IntersectionObserver
 * (which, like the reveal observer in works-strip.ts, reports geometry
 * including the track's CSS transform) play()s each loop video as it enters
 * the viewport and pause()s it as it leaves (currentTime kept — it is a loop).
 * This covers both duplicated loop copies; hover videos are untouched by it.
 *
 * Hover mode: the strip markup is duplicated for the endless-loop clones, so
 * every `.works__link` (anchor or the non-clickable `<div>` variant) is walked
 * and ALL hover videos inside it are driven together — both copies behave
 * identically. mouseenter/focusin plays; mouseleave/focusout pauses + rewinds.
 *
 * Reduced motion: loop covers are paused and never observed/played; hover
 * covers stay static until explicit interaction. Idempotent — every listener
 * and the observer are removed by the returned cleanup, which
 * `astro:before-swap` runs before each navigation.
 */
export function setupWorksCovers(reduced: boolean): () => void {
  const strip = document.querySelector<HTMLElement>("[data-works-strip]");
  if (!strip) {
    return noop;
  }

  const offs: Array<() => void> = [];

  const loopVideos = strip.querySelectorAll<HTMLVideoElement>(
    "video[data-cover-loop]"
  );
  if (reduced) {
    for (const video of loopVideos) {
      video.autoplay = false;
      video.pause();
    }
  } else if (loopVideos.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting) {
          video.play().catch(noop);
        } else {
          video.pause();
        }
      }
    });
    for (const video of loopVideos) {
      observer.observe(video);
    }
    offs.push(() => observer.disconnect());
  }

  const links = strip.querySelectorAll<HTMLElement>(".works__link");
  for (const link of links) {
    const videos = Array.from(
      link.querySelectorAll<HTMLVideoElement>("video[data-cover-hover]")
    );
    if (videos.length === 0) {
      continue;
    }

    const play = () => {
      for (const video of videos) {
        video.play().catch(noop);
      }
    };
    const stop = () => {
      for (const video of videos) {
        video.pause();
        video.currentTime = 0;
      }
    };

    link.addEventListener("mouseenter", play);
    link.addEventListener("focusin", play);
    link.addEventListener("mouseleave", stop);
    link.addEventListener("focusout", stop);
    offs.push(() => {
      link.removeEventListener("mouseenter", play);
      link.removeEventListener("focusin", play);
      link.removeEventListener("mouseleave", stop);
      link.removeEventListener("focusout", stop);
    });
  }

  return () => {
    for (const off of offs) {
      off();
    }
  };
}
