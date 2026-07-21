import type { ISbStoriesParams, ISbStoryData } from "@storyblok/astro";
import { fetchStories } from "./client";

/** Fetch a list of stories (e.g. all projects under works/). */
export async function getStories<Content = unknown>(
  params: ISbStoriesParams = {}
): Promise<ISbStoryData<Content>[]> {
  const query: Record<string, string | number | boolean> = { per_page: 100 };
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      query[key] = value as string | number | boolean;
    }
  }
  const data = await fetchStories<{ stories: ISbStoryData<Content>[] }>(
    "",
    query
  );
  return data?.stories ?? [];
}
