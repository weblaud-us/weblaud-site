import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch, fetchOptional } from "~/lib/api.server";
import { articleMarkdown, publishedInsightLinks, publicCredit } from "~/lib/insights.server";
import type { Insight, PublicTeamMember } from "~/lib/types";
import legacyTitles from "~/data/legacy-insight-titles.json";
import ArticleDetail, { loader, meta } from "~/routes/insights.$slug";
import { InsightBody } from "./InsightBody";

vi.mock("~/lib/team.server", () => ({ loadPublicTeam: async () => [] }));
vi.mock("~/lib/api.server", async (original) => ({
  ...await original<typeof import("~/lib/api.server")>(),
  apiFetch: vi.fn(),
  fetchOptional: vi.fn(),
}));

afterEach(() => vi.resetAllMocks());

function body(text: string) {
  return renderToStaticMarkup(<MemoryRouter><InsightBody heading="Pricing" text={text} /></MemoryRouter>);
}

describe("article sections", () => {
  it("renders an accessible, locally scrollable table with inline formatting", () => {
    const html = body([
      "Compare plans.",
      "| Plan | Detail |",
      "| :--- | ---: |",
      "| **Pilot** | [Scope](/scope) \\| launch |",
      "| Ongoing | |",
      "After the table.",
    ].join("\r\n"));
    expect(html).toContain('role="region" aria-label="Pricing" tabindex="0"');
    expect(html).toContain("overflow-x-auto");
    expect(html).toContain('<th scope="col"');
    expect(html).toContain('<th scope="row"');
    expect(html).toContain("<strong>Pilot</strong>");
    expect(html).toContain('href="/scope"');
    expect(html).toContain("</a> | launch");
    expect(html).toContain("<td></td>");
    expect(html).toContain("After the table.");
  });

  it("keeps prose, lists and FAQ answers in server-rendered HTML", () => {
    const html = body("First line\nNext line\n\n- One\n- Two\n\n1. Start\n2. Finish\n\n**When?** Today.\n- **How?** [Ask us](/contact)");
    expect(html).toContain("First line\nNext line");
    expect(html).toContain("<ul ");
    expect(html).toContain('<ol start="1"');
    expect(html).toContain(">When?</dt><dd>Today.</dd>");
    expect(html).toContain(">How?</dt><dd>");
    expect(html).toContain('href="/contact"');
  });

  it("leaves malformed tables readable, escapes HTML and rejects unsafe links", () => {
    const html = body("| H | I |\n| --- |\n| a | b |\n\n<script>test</script>\n[bad](javascript:alert) [other](//example.org) [external](https://example.org)");
    expect(html).not.toContain("<table");
    expect(html).toContain("| a | b |");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain('href="//');
    expect(html).toContain('href="https://example.org"');
  });
});

const article: Insight = {
  _id: "one", slug: "white-label", title: "White-label development", category: "Operations",
  author: { name: "Weblaud LLC", role: "Editorial team" }, summary: "Details", directAnswer: "Yes.",
  publishedAt: "2026-12-01", createdAt: "", updatedAt: "", isActive: true, readTime: "4 min",
  keyTakeaways: [], content: [],
};

async function detail(input: Insight) {
  vi.mocked(apiFetch).mockResolvedValue(input);
  const loaderData = await loader({ params: { slug: input.slug } } as Parameters<typeof loader>[0]);
  const props = { loaderData } as Parameters<typeof ArticleDetail>[0];
  const html = renderToStaticMarkup(<MemoryRouter><ArticleDetail {...props} /></MemoryRouter>);
  return { loaderData, html, titles: meta({ data: loaderData } as Parameters<typeof meta>[0]) };
}

describe("scheduled article links", () => {
  it("omits pending targets from loader data and enables links once published", async () => {
    const section = { heading: "Pricing", text: "[Costs](/insights/costs#section-2) and [scope](/scope)." };
    const input = { ...article, content: [section, section, section, section, section] };
    vi.mocked(fetchOptional).mockResolvedValueOnce([]).mockResolvedValueOnce(["costs"]);
    const before = await detail(input);
    expect(fetchOptional).toHaveBeenCalledWith("/insights/published-slugs", [], { signal: expect.any(AbortSignal) });
    expect(fetchOptional).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(before.loaderData)).not.toContain("/insights/costs");
    expect(before.html).toContain("Costs and ");
    expect(before.html).toContain('href="/scope"');
    expect(before.html).toContain('href="#section-5"');
    expect(before.html).toContain('id="section-5"');
    expect(before.html).toContain('href="/white-label-development#project-brief"');
    expect(before.html).not.toContain("Run free audit");
    expect(before.titles).toContainEqual({ title: article.title });
    const after = await detail(input);
    expect(after.html).toContain('href="/insights/costs#section-2"');
  });

  it("preserves explicit SEO titles and skips extra requests and short tables of contents", async () => {
    const { html, titles } = await detail({ ...article, title: "Web performance", seoTitle: "Speed",
      content: [{ heading: "Latency", text: "[Try it](/audit)" }] });
    expect(fetchOptional).not.toHaveBeenCalled();
    expect(html).not.toContain("On this page");
    expect(html).toContain("Run free audit");
    expect(titles).toContainEqual({ title: "Speed" });
  });

  it("filters absolute first-party URLs and leaves other sites untouched", () => {
    const text = "[A](https://www.weblaud.com/insights/a/?src=1) [B](https://example.org/insights/b)";
    expect(publishedInsightLinks(text, new Set())).toBe("A [B](https://example.org/insights/b)");
  });
});

describe("legacy article metadata", () => {
  it("shortens the 21 historical title tags and social titles without changing headlines or URLs", async () => {
    const entries = Object.entries(legacyTitles);
    expect(entries).toHaveLength(21);
    expect(new Set(entries.map(([, item]) => item.seoTitle)).size).toBe(entries.length);
    vi.mocked(fetchOptional).mockResolvedValue([]);
    for (const [slug, { title, seoTitle }] of entries) {
      const { html, titles } = await detail({ ...article, slug, title });
      const canonical = "https://weblaud.com/insights/" + slug;
      expect(title.length).toBeGreaterThan(60);
      expect(seoTitle.length).toBeLessThanOrEqual(60);
      expect(seoTitle).not.toMatch(/Weblaud Engineering Journal|\d+%|50k|in half|\d+[- ](?:week|minute)/i);
      expect(titles).toContainEqual({ title: seoTitle });
      expect(titles).toContainEqual({ property: "og:title", content: seoTitle });
      expect(titles).toContainEqual({ name: "twitter:title", content: seoTitle });
      expect(titles).toContainEqual({ property: "og:url", content: canonical });
      expect(titles).toContainEqual({ tagName: "link", rel: "canonical", href: canonical });
      expect(html).toContain(">" + title.replaceAll("&", "&amp;") + "</h1>");
    }
  });

  it("only replaces an exact legacy title and respects future edits", async () => {
    const [slug, { title, seoTitle }] = Object.entries(legacyTitles)[0];
    const input = { ...article, title, slug };
    vi.mocked(fetchOptional).mockResolvedValue([]);
    expect((await detail({ ...input, seoTitle: title })).titles).toContainEqual({ title: seoTitle });
    const replacement = "A new editorial headline";
    expect((await detail({ ...input, title: replacement })).titles).toContainEqual({ title: replacement });
    expect((await detail({ ...input, seoTitle: replacement })).titles).toContainEqual({ title: replacement });
    expect((await detail({ ...input, slug: "another-article" })).titles).toContainEqual({ title });
  });
});

describe("editorial releases", () => {
  it("uses the selected active member's current identity and never transfers a credit to a namesake", () => {
    const linked = { ...article, author: { teamMemberId: "abc", name: "Old name", role: "Developer" } };
    const member = { _id: "abc", isActive: true, name: "New name", title: "Engineer",
      avatar: "https://cdn.example.org/current.jpg" } as PublicTeamMember;
    expect(publicCredit(linked, [member])).toMatchObject({ name: "New name", role: "Engineer", avatarUrl: member.avatar });
    expect(publicCredit(linked, [{ ...member, _id: "def", name: "Old name" }, { ...member, isActive: false }]))
      .toEqual({ name: "Old name", role: "Developer" });
  });

  it("supplies active links to older pages without exposing queued stories", async () => {
    vi.mocked(fetchOptional).mockResolvedValue([{ slug: "ai-voice-agent-development-cost", title: "Voice agent costs" }]);
    const page = await detail({ ...article, slug: "ai-receptionist-roi" });
    expect(page.html).toContain('href="/insights/ai-voice-agent-development-cost"');
    expect(JSON.stringify(page.loaderData)).not.toContain("white-label-ai-receptionist-for-agencies");
  });

  it("shows up to three unique live recommendations for campaign articles, keeping editorial order", async () => {
    vi.mocked(fetchOptional).mockResolvedValue(["one", "two", "three", "four"].map((slug) => ({
      slug, title: slug, relatedSlugs: [article.slug],
    })));
    const input = { ...article, relatedSlugs: ["pending", "four", "two", "four"] };
    const campaign = await detail({ ...input, campaignId: "2027" });
    expect(campaign.loaderData.article.related.map(({ label }) => label)).toEqual(["four", "two", "one"]);
    const legacy = await detail(input);
    expect(legacy.loaderData.article.related).toHaveLength(4);
  });

  it("keeps citations, publication dates, downloads and author credit consistent between formats", async () => {
    vi.mocked(fetchOptional).mockResolvedValue([{ slug: "live", title: "Public article" }]);
    const { html, loaderData, titles } = await detail({ ...article, campaignId: "2027", articleNumber: 12,
      updatedAt: "2026-12-03T17:00:00Z",
      reviewer: { name: "Test Reviewer", role: "Editor" },
      coverImage: { url: "https://weblaud.com/editorial/2027/12/cover.webp", width: 1280, height: 720, alt: "A checklist" },
      content: [{ heading: "Prepare", text: "Choose a person.", image: {
        url: "/editorial/2027/12/diagram.webp", width: 1280, height: 720, alt: "Who prepares what",
      } }],
      relatedSlugs: ["live", "draft"],
      sources: [{ label: "Authority", url: "https://example.com/reference" }, { label: "Unverified", url: "javascript:bad" }],
      downloads: [{ label: "Template", url: "https://weblaud.com/editorial/2027/12/template.pdf" }],
      cta: { label: "Get a review", url: "/solutions/cybersecurity" },
    });
    const md = articleMarkdown(loaderData.article);
    for (const text of [html, md]) {
      for (const label of ["Test Reviewer", "Public article", "Authority", "Get a review", "Template"]) expect(text).toContain(label);
      expect(text).not.toContain("Unverified");
      expect(text).not.toContain("draft");
    }
    expect(html).toContain("Updated December 3, 2026");
    expect(html).toContain('href="/editorial/2027/12/template.pdf"');
    expect(html).toContain('src="/editorial/2027/12/cover.webp"');
    expect(html).toContain('src="/editorial/2027/12/diagram.webp"');
    expect(JSON.stringify(titles)).toContain("https://weblaud.com/editorial/2027/12/diagram.webp");
    expect(JSON.stringify(titles)).toContain("cover-4x3.webp");
    expect(JSON.stringify(titles)).toContain("cover-square.webp");
    expect(JSON.stringify(titles)).toContain("2026-12-03T17:00:00.000Z");
    expect(JSON.stringify(titles)).toContain("reviewedBy");
  });
});
