import type { StoryblokAsset } from "@/types";

/** Storyblok asset filenames embed intrinsic dimensions: /f/<space>/1698x1698/<hash>/name.jpg */
const DIMENSIONS_RE = /\/(\d+)x(\d+)\//;
const VIDEO_RE = /\.(mp4|webm|mov)$/i;

export interface Dimensions {
  height: number;
  width: number;
}

/** Parse the intrinsic pixel dimensions embedded in a Storyblok asset URL. */
export function parseDimensions(filename: string): Dimensions | null {
  const match = filename.match(DIMENSIONS_RE);
  if (!match) {
    return null;
  }
  return { height: Number(match[2]), width: Number(match[1]) };
}

/** aspect-ratio value (width / height) for CSS boxes; falls back to 1 (square). */
export function aspectRatio(filename: string): number {
  const dims = parseDimensions(filename);
  if (!dims || dims.height === 0) {
    return 1;
  }
  return dims.width / dims.height;
}

/** Build a resized image URL via the Storyblok image service (width-constrained). */
export function resized(filename: string, width: number): string {
  return `${filename}/m/${width}x0`;
}

/** Social cards want a fixed 1.91:1 frame — Storyblok's smart crop picks it. */
const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

/** Build the 1200×630 smart-cropped social-card URL for an asset filename. */
export function ogCrop(filename: string): string {
  return `${filename}/m/${OG_WIDTH}x${OG_HEIGHT}/smart`;
}

const SRCSET_WIDTHS = [400, 800, 1200] as const;

/** A width-descriptor srcset string across our standard breakpoints. */
export function srcset(filename: string): string {
  return SRCSET_WIDTHS.map((w) => `${resized(filename, w)} ${w}w`).join(", ");
}

/** True when the asset is a video (used by galleries that may hold either). */
export function isVideo(asset: StoryblokAsset): boolean {
  return VIDEO_RE.test(asset.filename ?? "");
}

const GIF_RE = /\.gif$/i;

/** True when the asset is an animated GIF (rendered raw, never image-service transformed). */
export function isGif(asset: StoryblokAsset): boolean {
  return GIF_RE.test(asset.filename ?? "");
}
