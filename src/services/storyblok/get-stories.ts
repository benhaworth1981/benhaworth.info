import type { ISbStoriesParams, ISbStoryData } from "@storyblok/astro";
import { useStoryblokApi } from "@storyblok/astro";
import { contentVersion } from "./version";

/** Fetch a list of stories (e.g. all projects under works/). */
export async function getStories<Content = unknown>(
  params: ISbStoriesParams = {}
): Promise<ISbStoryData<Content>[]> {
  const api = useStoryblokApi();
  const { data } = await api.get("cdn/stories", {
    per_page: 100,
    resolve_links: "url",
    version: contentVersion(),
    ...params,
  });
  return data.stories as ISbStoryData<Content>[];
}
