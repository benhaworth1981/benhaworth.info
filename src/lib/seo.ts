import { isGif, isVideo, ogCrop } from "@/lib/image";
import type { GlobalsContent, StoryblokAsset } from "@/types";

/** og:type — projects are articles, everything else is a plain website page. */
export type OgType = "article" | "website";

/** The site-wide defaults every page falls back to (globals/settings). */
export type SeoGlobals = Pick<
  GlobalsContent,
  "default_og_image" | "seo_description" | "site_title"
>;

export interface SeoInput {
  /** Absolute canonical URL for the current request. */
  canonical: string;
  /** Body copy fallback for the description (a project's info/description). */
  fallbackDescription?: string;
  globals: SeoGlobals;
  /** Per-story `og_image`. */
  ogImage?: StoryblokAsset | null;
  /**
   * Second-choice social image — a project's `cover`. Used only when it is a
   * still image; video/GIF covers fall through to the site default.
   */
  ogImageFallback?: StoryblokAsset | null;
  ogType?: OgType;
  /** Per-story `seo_description`. */
  seoDescription?: string;
  /** Per-story `seo_title` — replaces the computed title verbatim. */
  seoTitle?: string;
  /** Page title fed to the `{title} — {site_title}` template; absent on `/`. */
  title?: string;
}

export interface ResolvedSeo {
  canonical: string;
  description?: string;
  /** Absolute, 1200×630 smart-cropped social image; absent when none resolves. */
  ogImage?: string;
  ogImageAlt?: string;
  ogType: OgType;
  title: string;
  twitterCard: "summary" | "summary_large_image";
}

const WHITESPACE_RE = /\s+/g;

/** Collapse CMS copy (which may be multi-line) into a single meta-tag line. */
function metaText(value?: string | null): string | undefined {
  const text = value?.replace(WHITESPACE_RE, " ").trim();
  return text ? text : undefined;
}

/**
 * Storyblok sends an unset asset field as `null` or as an object whose filename
 * is null/empty — neither is a usable URL.
 */
function isSetAsset(asset?: StoryblokAsset | null): asset is StoryblokAsset {
  return Boolean(asset?.filename);
}

/** Still images only: a video or GIF cover cannot serve as a social card. */
function isStillImage(asset?: StoryblokAsset | null): asset is StoryblokAsset {
  return isSetAsset(asset) && !(isVideo(asset) || isGif(asset));
}

/** og_image → project cover (stills only) → globals default → none. */
function pickOgAsset(input: SeoInput): StoryblokAsset | null {
  if (isSetAsset(input.ogImage)) {
    return input.ogImage;
  }
  if (isStillImage(input.ogImageFallback)) {
    return input.ogImageFallback;
  }
  if (isSetAsset(input.globals.default_og_image)) {
    return input.globals.default_og_image;
  }
  return null;
}

/**
 * Resolve every SEO value for a page from its story fields plus the site
 * globals. Pure — no Astro globals, no fetching — so the fallback chains are
 * readable and directly testable:
 *
 * - title: `seo_title` → `{title} — {site_title}` → `site_title`
 * - description: `seo_description` → project info/description → globals
 * - og:image: `og_image` → project `cover` (stills only) → `default_og_image`
 */
export function resolveSeo(input: SeoInput): ResolvedSeo {
  const { site_title } = input.globals;
  const computedTitle = input.title
    ? `${input.title} — ${site_title}`
    : site_title;
  const title = metaText(input.seoTitle) ?? computedTitle;

  const description =
    metaText(input.seoDescription) ??
    metaText(input.fallbackDescription) ??
    metaText(input.globals.seo_description);

  const asset = pickOgAsset(input);
  const ogImage = asset ? ogCrop(asset.filename) : undefined;

  return {
    canonical: input.canonical,
    description,
    ogImage,
    ogImageAlt: ogImage ? (metaText(asset?.alt) ?? title) : undefined,
    ogType: input.ogType ?? "website",
    title,
    twitterCard: ogImage ? "summary_large_image" : "summary",
  };
}
