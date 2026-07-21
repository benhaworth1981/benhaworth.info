import type { GlobalsContent } from "@/types";
import { getStory } from "./get-story";

const FALLBACK: GlobalsContent = {
  component: "globals",
  location_label: "LONDON",
  nav: [],
  seo_description: "Ben Haworth — London-based brand designer.",
  site_title: "Ben Haworth",
};

/** Site-wide settings (nav, SEO defaults, location label for the clock). */
export async function getGlobals(): Promise<GlobalsContent> {
  const story = await getStory<GlobalsContent>("globals/settings");
  return story?.content ?? FALLBACK;
}
