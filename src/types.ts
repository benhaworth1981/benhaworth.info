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
  location_label: string;
  nav: NavItemBlok[];
  seo_description: string;
  site_title: string;
  /**
   * "every" (default, absent = "every"): show on every full page load.
   * "session": show once per browser session (sessionStorage flag set on
   * dismissal, checked before the overlay is shown again).
   */
  splash_frequency?: "every" | "session";
  /**
   * Splash/intro overlay media (image, GIF, or video). Absent or an empty
   * filename means the feature is off — no splash renders at all.
   */
  splash_media?: StoryblokAsset;
}

/** page content type — a list of body blocks. */
export interface PageContent extends SbBlokData {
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

export interface ProjectContent extends SbBlokData {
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
