import type { ISbStoryData } from "@storyblok/astro";
import { fetchStories } from "./client";

/**
 * Fetch a single story by full slug. Returns null when the story is absent
 * (404) so callers can render their own not-found page. Any other non-OK
 * response throws (see ./client).
 */
export async function getStory<Content = unknown>(
  slug: string
): Promise<ISbStoryData<Content> | null> {
  const data = await fetchStories<{ story: ISbStoryData<Content> }>(
    slug,
    {},
    true
  );
  return data?.story ?? null;
}
