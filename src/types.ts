import type { ISbStoryData, SbBlokData, SbRichTextDoc } from "@storyblok/astro";

/** A Storyblok asset (image or video). */
export interface StoryblokAsset {
  alt?: string | null;
  fieldtype?: string;
  filename: string;
  id?: number | null;
  name?: string | null;
  title?: string | null;
}

/** globals/settings content type. */
export interface NavItemBlok extends SbBlokData {
  component: "navItem";
  label: string;
  link: string;
}

export interface GlobalsContent {
  component: "globals";
  /** Site-wide social card image; the last link in the og:image chain. */
  default_og_image?: StoryblokAsset;
  location_label: string;
  nav: NavItemBlok[];
  seo_description: string;
  site_title: string;
}

/**
 * Per-story SEO overrides. Every field is optional and absent on stories saved
 * before the fields existed — resolved (with the site-wide fallbacks) in
 * `src/lib/seo.ts`.
 */
export interface SeoFields {
  og_image?: StoryblokAsset;
  seo_description?: string;
  seo_title?: string;
}

/**
 * splash content type — the OPTIONAL landing page at `/` (story `splash`).
 * Absent story, or one with no usable media, means the site has no landing page
 * and `/` resolves to the works strip instead (see src/pages/index.astro).
 *
 * Either/or: any video set → video route (`mobile_video` below the mobile
 * breakpoint, `desktop_video` at/above it, each falling back to the other when
 * only one is set); otherwise `image` set → static image route.
 *
 * Storyblok sends an unset asset field as `null` or as an object with a null
 * filename, neither of which the SbBlokData index signature can express — read
 * these through `src/lib/splash.ts`, never raw.
 */
export interface SplashContent extends SbBlokData {
  component: "splash";
  desktop_video?: StoryblokAsset;
  image?: StoryblokAsset;
  mobile_video?: StoryblokAsset;
  nav_color?: "black" | "white";
}

/** page content type — a list of body blocks. */
export interface PageContent extends SbBlokData, SeoFields {
  body: SbBlokData[];
  component: "page";
}

/**
 * A CMS colour value. Storyblok sends a plain hex string for a text field and an
 * object for a colour-picker plugin (`{ color }`, some send `{ value }`); the
 * field may also be missing entirely on stories saved before it existed. A
 * literal null is tolerated at runtime too (it cannot be part of the type: the
 * SbBlokData index signature disallows it).
 * Normalized by `src/lib/theme.ts` — never read raw.
 */
export type ColorField =
  | string
  | { color?: string | null; value?: string | null };

/** project content type (stories under works/). */
export type ProjectSize = "small" | "medium" | "large" | "wide";

export interface GalleryItemBlok extends SbBlokData {
  caption: string;
  component: "galleryItem";
  media: StoryblokAsset;
}

export interface ProjectContent extends SbBlokData, SeoFields {
  /** Optional per-project page background. Absent → site default (#ffffff). */
  background_color?: ColorField;
  categories: string[];
  component: "project";
  cover: StoryblokAsset;
  /** How a video/GIF cover behaves in the works strip. Absent on older stories. */
  cover_playback?: "loop" | "hover";
  /** Optional richtext; Storyblok may send an empty doc ({content: []}) when unset. */
  credits?: SbRichTextDoc;
  description: string;
  gallery: GalleryItemBlok[];
  /** Optional "W:H" (e.g. "558:691") — crops the grid cell to this ratio. */
  grid_aspect?: string;
  /** Dedicated Project-info drawer copy; empty/undefined falls back to description. */
  info?: string;
  /**
   * One-click inverted page (black background / white text). When on it WINS
   * over background_color / text_color — see src/lib/theme.ts INVERTED_THEME.
   */
  invert?: boolean;
  size: ProjectSize;
  /** Optional per-project text colour. Absent → site default (#000000). */
  text_color?: ColorField;
  title: string;
  year: string;
}

export type ProjectStory = ISbStoryData<ProjectContent>;

/** Nestable blocks. */
export interface WorksGridBlok extends SbBlokData {
  component: "worksGrid";
  heading?: string;
}

export interface ColumnsSectionBlok extends SbBlokData {
  columns: SbBlokData[];
  component: "columnsSection";
}

export interface AboutIntroBlok extends SbBlokData {
  bio: string;
  component: "aboutIntro";
  name: string;
  show_clock: boolean;
}

export interface ServiceItemBlok extends SbBlokData {
  component: "serviceItem";
  description: string;
  title: string;
}

export interface ServicesListBlok extends SbBlokData {
  component: "servicesList";
  heading: string;
  items: ServiceItemBlok[];
}

export interface ClientsListBlok extends SbBlokData {
  clients: string;
  component: "clientsList";
  heading: string;
}

export interface ContactItemBlok extends SbBlokData {
  component: "contactItem";
  email: string;
  label: string;
}

export interface ContactListBlok extends SbBlokData {
  component: "contactList";
  heading: string;
  items: ContactItemBlok[];
}
