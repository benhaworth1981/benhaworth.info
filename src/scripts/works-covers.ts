import { playWhileVisible, preloadNearby } from "./video-warmup";

const noop = () => {
  // no-op
};

/**
 * Wires video-cover playback in the works strip.
 *
 * Preload: every cover video (loop AND hover, both clone copies) is buffer-
 * warmed by a look-ahead observer (see video-warmup.ts) with a wide symmetric
 * horizontal margin, so the media is ready just before its column scrolls in
 * from either direction. Preloading runs under reduced motion too — it is
 * only network, playback rules below are unaffected.
 *
 * Loop covers keep the `autoplay` attribute for no-JS semantics, but playback
 * is driven by a second observer: Chrome does not start autoplay for videos
 * offscreen at load, and the strip's transformed track can put a column
 * thousands of pixels away — it would still be paused when it travels into
 * view. play() fires just ahead of visibility (small margin), pause() on exit
 * (currentTime kept — it is a loop). Hover videos are untouched by it.
 *
 * Hover mode: the strip markup is duplicated for the endless-loop clones, so
 * every `.works__link` (anchor or the non-clickable `<div>` variant) is walked
 * and ALL hover videos inside it are driven together — both copies behave
 * identically. mouseenter/focusin plays; mouseleave/focusout pauses + rewinds.
 *
 * Reduced motion: loop covers are paused and never observed/played; hover
 * covers stay static until explicit interaction. Idempotent — every listener
 * and observer is removed by the returned cleanup, which `astro:before-swap`
 * runs before each navigation.
 */
export function setupWorksCovers(reduced: boolean): () => void {
  const strip = document.querySelector<HTMLElement>("[data-works-strip]");
  if (!strip) {
    return noop;
  }

  const offs: Array<() => void> = [];

  const allCoverVideos = Array.from(
    strip.querySelectorAll<HTMLVideoElement>(
      "video[data-cover-loop], video[data-cover-hover]"
    )
  );
  offs.push(preloadNearby(allCoverVideos));

  const loopVideos = Array.from(
    strip.querySelectorAll<HTMLVideoElement>("video[data-cover-loop]")
  );
  if (reduced) {
    for (const video of loopVideos) {
      video.autoplay = false;
      video.pause();
    }
  } else {
    offs.push(playWhileVisible(loopVideos));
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
