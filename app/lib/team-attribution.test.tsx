import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch, fetchOptional } from "./api.server";
import { insightAuthor, matchTeamMember } from "./team-attribution";
import { loadPublicTeam } from "./team.server";
import type { Insight, PublicTeamMember } from "./types";
import InsightsHub, { headers as hubHeaders, loader as loadHub } from "~/routes/insights";
import ArticleDetail, { headers, loader, meta } from "~/routes/insights.$slug";

vi.mock("~/lib/team.server", () => ({ loadPublicTeam: vi.fn(async () => []) }));
vi.mock("~/lib/api.server", async (importOriginal) => ({
  ...await importOriginal<typeof import("~/lib/api.server")>(),
  apiFetch: vi.fn(),
  fetchOptional: vi.fn(),
}));

const member: PublicTeamMember = {
  _id: "member", name: "Kazi Md. Arif Ishtique", title: "Test role", isActive: true,
  slug: "test-writer", headline: "Test opening", social: {}, order: 1, createdAt: "",
};
const article: Insight = {
  _id: "article", slug: "first", title: "Test article", summary: "An example.", category: "Engineering",
  author: { name: "Kazi Arif Ishtique", role: "Old role" }, readTime: "2 min", publishedAt: "2026-12-02",
  directAnswer: "Test answer", keyTakeaways: [], content: [], isActive: true, createdAt: "", updatedAt: "",
};

afterEach(() => vi.resetAllMocks());

describe("team credit matching", () => {
  it("accepts casing, whitespace and the approved alias, without matching partial or ambiguous names", () => {
    expect(matchTeamMember("  KAZI  arif\tIshtique  ", [member])).toBe(member);
    expect(matchTeamMember("Kazi Md. Arif Ishtique", [{ ...member, name: article.author.name }])?._id).toBe(member._id);
    expect(matchTeamMember("Kazi", [member])).toBeUndefined();
    expect(matchTeamMember(member.name, [member, { ...member, _id: "other", name: article.author.name }])).toBeUndefined();
    expect(matchTeamMember(member.name, [{ ...member, isActive: false }])).toBeUndefined();
    expect(matchTeamMember("Weblaud LLC", [{ ...member, name: "Weblaud LLC" }])).toBeUndefined();
  });

  it("refreshes roles without requiring a story and preserves the original credit during an outage", () => {
    expect(insightAuthor(article, [{ ...member, slug: undefined, headline: undefined }]))
      .toEqual({ name: member.name, role: member.title, profilePath: undefined });
    expect(insightAuthor(article, [])).toEqual({ ...article.author, profilePath: undefined });
  });
});

describe("article bylines", () => {
  it("links the featured and grid bylines with a single roster fetch", async () => {
    vi.mocked(loadPublicTeam).mockResolvedValue([member]);
    vi.mocked(fetchOptional).mockResolvedValue([article, { ...article, _id: "second", slug: "second" }]);
    const loaderData = await loadHub();
    const props = { loaderData } as Parameters<typeof InsightsHub>[0];
    const html = renderToStaticMarkup(<MemoryRouter><InsightsHub {...props} /></MemoryRouter>);
    expect(html.match(/href="\/team\/test-writer"/g)).toHaveLength(2);
    expect(loadPublicTeam).toHaveBeenCalledOnce();
    expect(hubHeaders()["Cache-Control"]).toBe("private, no-store");
    expect(JSON.stringify(loaderData)).not.toContain("Test opening");
  });

  it("links both article credits and references the same person in structured data", async () => {
    vi.mocked(loadPublicTeam).mockResolvedValue([member]);
    vi.mocked(apiFetch).mockResolvedValue(article);
    const loaderData = await loader({ params: { slug: article.slug } } as Parameters<typeof loader>[0]);
    const props = { loaderData } as Parameters<typeof ArticleDetail>[0];
    const html = renderToStaticMarkup(<MemoryRouter><ArticleDetail {...props} /></MemoryRouter>);
    expect(html.match(/href="\/team\/test-writer"/g)).toHaveLength(2);
    expect(html).toContain("Test role");
    expect(html).not.toContain("Old role");
    const entries = meta({ data: loaderData } as Parameters<typeof meta>[0]);
    expect(entries).toContainEqual({
      "script:ld+json": expect.objectContaining({
        author: expect.objectContaining({
          "@type": "Person", "@id": "https://weblaud.com/team/test-writer#person",
          url: "https://weblaud.com/team/test-writer", name: member.name, jobTitle: member.title,
        }),
      }),
    });
    expect(headers()["Cache-Control"]).toBe("private, no-store");
  });

  it("keeps company credits as an organization even with a matching roster name", async () => {
    vi.mocked(loadPublicTeam).mockResolvedValue([{ ...member, name: "Weblaud LLC" }]);
    vi.mocked(apiFetch).mockResolvedValue({ ...article, author: { name: "Weblaud LLC", role: "Editorial team" } });
    const data = await loader({ params: { slug: article.slug } } as Parameters<typeof loader>[0]);
    const entries = meta({ data } as Parameters<typeof meta>[0]);
    expect(entries).toContainEqual({
      "script:ld+json": expect.objectContaining({ author: expect.objectContaining({ "@type": "Organization" }) }),
    });
    expect(JSON.stringify(entries)).not.toContain("/team/");
  });
});
