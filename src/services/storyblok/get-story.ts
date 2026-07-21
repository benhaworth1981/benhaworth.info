import type { ISbStoryData } from "@storyblok/astro";
import { useStoryblokApi } from "@storyblok/astro";
import { contentVersion } from "./version";

/**
 * Fetch a single story by full slug. Returns null when the story is absent
 * (404) so callers can render their own not-found page.
 */
export async function getStory<Content = unknown>(
  slug: string
): Promise<ISbStoryData<Content> | null> {
  const api = useStoryblokApi();
  try {
    const { data } = await api.get(`cdn/stories/${slug}`, {
      resolve_links: "url",
      version: contentVersion(),
    });
    return (data.story as ISbStoryData<Content>) ?? null;
  } catch {
    return null;
  }
}
