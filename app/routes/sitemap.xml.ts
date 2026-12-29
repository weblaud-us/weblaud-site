import type { LoaderFunctionArgs } from "react-router";
import { publicSiteOrigin } from "~/lib/site-origin.server";
import { fetchOptional } from "~/lib/api.server";
import { loadPublicTeam } from "~/lib/team.server";
import { profilePath } from "~/lib/team-attribution";
import type { Career, Insight } from "~/lib/types";
import { isPublishedProject, type BackendProject } from "~/lib/adapters/project.server";
import { allLandingPages } from "~/data/landing";
import { PRODUCTS_PATH, PRODUCTS_UPDATED_AT, productPath, products } from "~/data/products";
import { insightImages } from "~/lib/insights.server";
import { WHITE_LABEL_PATH } from "~/lib/constants";
import { landingUpdatedAt } from "~/lib/landing-schema";
import { cachedText, TEXT_CACHE_TTL_MS } from "~/lib/text-cache.server";
import { ANSWERS_PATH, ANSWERS_UPDATED_AT, answerPath, answers } from "~/data/answers";

function articleISODate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
    };
    return entities[character];
  });
}

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const baseUrl = publicSiteOrigin(request.url);
  const sitemap = await cachedText(`${baseUrl}:sitemap.xml`, TEXT_CACHE_TTL_MS, () => buildSitemap(baseUrl));

  return new Response(sitemap, {
    status: 200,
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "no-store",
    },
  });
};

async function buildSitemap(baseUrl: string) {
  const [projects, insights, careers, team] = await Promise.all([
    fetchOptional<BackendProject[]>("/projects", []),
    fetchOptional<Insight[]>("/insights", []),
    fetchOptional<Career[]>("/careers", []),
    loadPublicTeam(),
  ]);

  // Fallback lastmod for pages without their own date. Update when static
  // content changes significantly.
  const defaultLastmod = "2026-08-06";

  const insightsLastmod = insights.map((article) =>
    articleISODate(article.updatedAt) || articleISODate(article.publishedAt)
  ).filter(Boolean).sort().at(-1) ?? null;

  const staticPages = [
    { path: "", priority: "1.0", changefreq: "weekly", lastmod: "2026-12-27" },
    { path: "/aboutus", priority: "0.8", changefreq: "monthly", lastmod: "2026-12-11" },
    // No authoritative timestamp for removals or changes to roster order.
    { path: "/team", priority: "0.8", changefreq: "weekly", lastmod: null },
    { path: "/services", priority: "0.9", changefreq: "weekly", lastmod: "2026-12-27" },
    { path: WHITE_LABEL_PATH, priority: "0.8", changefreq: "monthly", lastmod: "2026-12-11" },
    { path: "/projects", priority: "0.8", changefreq: "weekly", lastmod: "2026-12-11" },
    { path: PRODUCTS_PATH, priority: "0.8", changefreq: "monthly", lastmod: PRODUCTS_UPDATED_AT },
    { path: "/calculator", priority: "0.9", changefreq: "weekly", lastmod: "2026-12-11" },
    { path: "/audit", priority: "0.9", changefreq: "monthly" },
    { path: "/insights", priority: "0.9", changefreq: "weekly", lastmod: insightsLastmod },
    { path: "/career", priority: "0.7", changefreq: "weekly" },
    { path: "/contact", priority: "0.7", changefreq: "yearly", lastmod: "2026-12-27" },
    { path: "/privacy-policy", priority: "0.3", changefreq: "yearly" },
    { path: "/terms-of-service", priority: "0.3", changefreq: "yearly" },
  ];

  const teamPages = team.flatMap((member) => {
    const path = profilePath(member);
    return path ? [{
      path,
      priority: "0.7",
      changefreq: "monthly",
      lastmod: articleISODate(member.publicUpdatedAt ?? "") || null,
    }] : [];
  });

  const projectPages = projects.filter(isPublishedProject).map((project) => ({
    path: `/projects/${project.slug}`,
    priority: "0.7",
    changefreq: "monthly",
  }));

  const productPages = products.map((product) => ({
    path: productPath(product.slug),
    priority: "0.8",
    changefreq: "monthly",
    lastmod: product.updatedAt,
  }));

  const insightPages = insights.map((article) => ({
    path: `/insights/${article.slug}`,
    priority: "0.8",
    changefreq: "weekly",
    lastmod: articleISODate(article.updatedAt) || articleISODate(article.publishedAt) || defaultLastmod,
    images: [...new Set(insightImages(article).map((image) => image.url))],
  }));

  const careerPages = careers.map((job) => ({
    path: `/career/${job.slug}`,
    priority: "0.7",
    changefreq: "weekly",
  }));

  // Intent landing pages (/vs/*, /solutions/*, hub, cost, segment) from the
  // catalog. The head-term hub gets top priority; the rest are high-value too.
  const landingPages = allLandingPages.map((page) => ({
    path: page.path,
    priority: page.path === "/best-software-agency" ? "0.9" : "0.8",
    changefreq: "weekly",
    lastmod: landingUpdatedAt(page),
  }));

  // Buyer answers: every entry in app/data/answers is listed automatically.
  const answerPages = [
    { path: ANSWERS_PATH, priority: "0.8", changefreq: "weekly", lastmod: ANSWERS_UPDATED_AT },
    ...answers.map((answer) => ({
      path: answerPath(answer.slug),
      priority: "0.8",
      changefreq: "monthly",
      lastmod: answer.updatedAt,
    })),
  ];

  const pages: Array<{
    path: string;
    priority: string;
    changefreq: string;
    lastmod?: string | null;
    images?: string[];
  }> = [
    ...staticPages,
    ...teamPages,
    ...landingPages,
    ...answerPages,
    ...projectPages,
    ...productPages,
    ...insightPages,
    ...careerPages,
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  ${pages
    .map((page) => {
      const { path, priority, changefreq, lastmod = defaultLastmod, images = [] } = page;
      return `
  <url>
    <loc>${escapeXml(`${baseUrl}${path}`)}</loc>${lastmod ? `
    <lastmod>${lastmod}</lastmod>` : ""}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>${images.map((image) => `
    <image:image><image:loc>${escapeXml(image)}</image:loc></image:image>`).join("")}
  </url>`;
    })
    .join("")}
</urlset>
`;
  return sitemap;
}

