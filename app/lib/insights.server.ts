import { apiFetch, fetchOptional, resolveMediaUrl } from "./api.server";
import type { Insight, InsightImage, InsightLink, PublicTeamMember } from "./types";
import { loadPublicTeam } from "./team.server";
import { insightAuthor } from "./team-attribution";
import { teamPortraitUrl } from "./media";
import { COMPANY } from "./constants";
import backlinks from "~/data/insights-backlinks-2027.json";
import legacyTitles from "~/data/legacy-insight-titles.json";

// Match only the original public headline. A new SEO title or a rewritten
// headline without an override should immediately supersede this migration.
const historicalTitles = new Map(Object.entries(legacyTitles));
function insightSeoTitle(article: Insight) {
  const original = historicalTitles.get(article.slug);
  const override = article.seoTitle?.trim();
  return original && (override || article.title) === original.title ? original.seoTitle : override;
}

export function resolveInsightImage(image?: InsightImage | null): InsightImage | undefined {
  if (!image?.url) return undefined;
  // Editorial artwork ships with the site. Keep its canonical URL in metadata and feeds.
  const url = /^\/?editorial\/\d{4}\//.test(image.url)
    ? new URL(image.url, COMPANY.url).href
    : resolveMediaUrl(image.url);
  return { ...image, url };
}

export function insightImages(article: Insight) {
  return [article.coverImage, ...article.content.map((section) => section.image)]
    .map(resolveInsightImage)
    .filter((image): image is InsightImage => !!image);
}

// Editors can cross-link scheduled stories. Until the target is public,
// show the link label as prose and leave the URL out of the serialized page.
const insightLink = /\[([^\[\]\n]+)\]\((?:https?:\/\/(?:www\.)?weblaud\.com)?\/insights\/([^/?#\s)]+)\/?(?:[?#][^\s)]*)?\)/gi;

export function publishedInsightLinks(text: string, slugs: ReadonlySet<string>) {
  return text.replace(insightLink, (link, label, slug) => slugs.has(slug) ? link : label);
}

export async function linkedInsightSlugs(sections: Insight["content"]) {
  if (!sections.some(({ text }) => /\/insights\//i.test(text))) return new Set<string>();
  const slugs = await fetchOptional<string[]>("/insights/published-slugs", [], {
    signal: AbortSignal.timeout(2000),
  });
  return new Set<string>(Array.isArray(slugs) ? slugs : []);
}

// This map is server-only. A pending headline, slug or URL never goes into
// the route data just because an editor picked it ahead of publication.
const legacyLinks: Readonly<Record<string, string[]>> = backlinks;
type PublicLink = Pick<Insight, "slug" | "title" | "relatedSlugs">;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const publicInsightIndex = (rows: PublicLink[]) =>
  new Map(rows.filter((row) => row && slugPattern.test(row.slug) && typeof row.title === "string")
    .map((row) => [row.slug, row] as const));

async function insightIndex(article: Insight) {
  if (article.campaignId || article.relatedSlugs?.length || Object.hasOwn(legacyLinks, article.slug) ||
      article.sources?.length || article.downloads?.length || article.cta) {
    const rows = await fetchOptional<PublicLink[]>("/insights/published-links", [], {
      signal: AbortSignal.timeout(2000),
    });
    if (Array.isArray(rows) && rows.length) return publicInsightIndex(rows);
  }
  const slugs = await linkedInsightSlugs(article.content);
  return publicInsightIndex([...slugs].map((slug) => ({ slug, title: "" })));
}

export function publicCredit(article: Insight, team: PublicTeamMember[]) {
  const credit = insightAuthor(article, team);
  const avatar = resolveMediaUrl(credit.avatarUrl);
  return { ...credit, avatarUrl: avatar ? teamPortraitUrl(avatar, 112) : undefined };
}

function allowedLink(link: InsightLink | undefined, index: Map<string, PublicLink>) {
  if (!link?.label?.trim() || !link.url || !/^(?:https:\/\/|\/(?![\/\\]))/i.test(link.url) ||
      /[\s\\<>]/.test(link.url)) return;
  try {
    const url = new URL(link.url, COMPANY.url);
    if (url.username || url.password) return;
    const local = ["weblaud.com", "www.weblaud.com"].includes(url.hostname);
    if (local && url.pathname.startsWith("/insights/") && url.pathname !== "/insights/") {
      const slug = url.pathname.slice(10).replace(/\/$/, "");
      if (!index.has(slug)) return;
    }
    return { label: link.label.trim(), url: local ? url.pathname + url.search + url.hash : url.href };
  } catch {
    return;
  }
}

export function publicInsight(article: Insight, team: PublicTeamMember[], index: Map<string, PublicLink>) {
  const { relatedSlugs, ...fields } = article;
  const knownLinks = Object.hasOwn(legacyLinks, article.slug) ? legacyLinks[article.slug] : [];
  const reverse = [...index.values()].filter((row) => row.relatedSlugs?.includes(article.slug)).map((row) => row.slug);
  const related = [...new Set([...(relatedSlugs ?? []), ...knownLinks, ...reverse])].flatMap((slug) => {
    const target = index.get(slug);
    return target?.title && slug !== article.slug
      ? [{ label: target.title, url: "/insights/" + slug }] : [];
  }).slice(0, article.campaignId ? 3 : 4);
  const live = new Set(index.keys());
  const resources = (links?: InsightLink[]) => (links ?? []).flatMap((link) => allowedLink(link, index) ?? []);
  return {
    ...fields,
    seoTitle: insightSeoTitle(article),
    author: publicCredit(article, team),
    coverImage: resolveInsightImage(article.coverImage),
    content: article.content.map((section) => ({
      ...section, text: publishedInsightLinks(section.text, live), image: resolveInsightImage(section.image),
    })),
    sources: resources(article.sources),
    downloads: resources(article.downloads),
    cta: allowedLink(article.cta, index),
    related,
  };
}

export async function loadInsight(slug: string) {
  const [article, team] = await Promise.all([
    apiFetch<Insight>("/insights/slug/" + encodeURIComponent(slug)),
    loadPublicTeam(),
  ]);
  return publicInsight(article, team, await insightIndex(article));
}

export function articleMarkdown(article: ReturnType<typeof publicInsight>, origin: string = COMPANY.url) {
  const absolute = (url: string) => new URL(url, origin).href;
  const inline = (text: string) => (text || "").replace(/\s+/g, " ").replace(/([\\*\[\]<>_~])/g, "\\$1");
  const link = (item: InsightLink) => "[" + inline(item.label) + "](" + absolute(item.url) + ")";
  const { author } = article;
  const byline = author.profilePath ? link({ label: author.name, url: author.profilePath }) : inline(author.name);
  const lines = [
    "# " + inline(article.title),
    "Canonical page: " + absolute("/insights/" + article.slug),
    "Author: " + byline + " (" + inline(author.role) + ")",
    ...(article.reviewer ? ["Reviewed by: " + inline(article.reviewer.name) + " (" + inline(article.reviewer.role) + ")"] : []),
    article.publishedAt && "Published: " + article.publishedAt,
    article.updatedAt && "Updated: " + article.updatedAt,
    article.summary,
    article.directAnswer,
    ...(article.keyTakeaways?.length ? ["## Key takeaways", article.keyTakeaways.map((line) => "- " + line).join("\n")] : []),
  ];
  for (const section of article.content) {
    lines.push("## " + inline(section.heading), section.text.replace(/\]\(\/(?!\/)/g, "](" + origin + "/"));
    if (section.image) lines.push("!" + link({ label: section.image.alt, url: section.image.url }));
  }
  for (const [heading, links] of [["Downloads", article.downloads], ["Sources", article.sources], ["Related articles", article.related]] as const) {
    if (links.length) lines.push("## " + heading, links.map((item) => "- " + link(item)).join("\n"));
  }
  if (article.cta) lines.push(link(article.cta));
  return lines.filter(Boolean).join("\n\n") + "\n";
}
