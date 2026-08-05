import type { SplashContent, StoryblokAsset } from "@/types";

/**
 * An asset field counts as "set" only when Storyblok sent a non-empty filename:
 * an unset asset arrives either as `null` or as an object whose filename is null
 * or "". Returns null for anything unusable so callers can treat the field as
 * absent.
 */
function usableAsset(asset?: StoryblokAsset | null): StoryblokAsset | null {
  return asset?.filename ? asset : null;
}

/**
 * What the splash landing page should render. Exactly one route is populated:
 * the video pair, or the still image.
 */
export interface SplashMedia {
  /** Video route: shown at/above the mobile breakpoint. */
  desktopVideo: StoryblokAsset | null;
  /** Image route: the full-bleed still. */
  image: StoryblokAsset | null;
  /** Video route: shown below the mobile breakpoint. */
  mobileVideo: StoryblokAsset | null;
}

/**
 * Resolves the splash story's either/or media choice.
 *
 * - Any video set wins over the image (video route). A missing `mobile_video`
 *   falls back to `desktop_video` and vice versa, so authors only have to
 *   upload one file for a single-video splash.
 * - Otherwise the image, if set (image route).
 * - `null` means the splash has nothing to show — the signal for `/` to fall
 *   through to the works strip as though the story did not exist at all.
 */
export function splashMedia(
  content?: SplashContent | null
): SplashMedia | null {
  if (!content) {
    return null;
  }
  const desktopVideo = usableAsset(content.desktop_video);
  const mobileVideo = usableAsset(content.mobile_video);
  if (desktopVideo || mobileVideo) {
    return {
      desktopVideo: desktopVideo ?? mobileVideo,
      image: null,
      mobileVideo: mobileVideo ?? desktopVideo,
    };
  }
  const image = usableAsset(content.image);
  return image ? { desktopVideo: null, image, mobileVideo: null } : null;
}
