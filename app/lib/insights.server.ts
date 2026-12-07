import { resolveMediaUrl } from "./api.server";
import type { Insight, InsightImage } from "./types";

export function resolveInsightImage(image?: InsightImage | null): InsightImage | undefined {
  if (!image?.url) return undefined;
  return { ...image, url: resolveMediaUrl(image.url) };
}

export function insightImages(article: Insight) {
  return [article.coverImage, ...article.content.map((section) => section.image)]
    .map(resolveInsightImage)
    .filter((image): image is InsightImage => !!image);
}
