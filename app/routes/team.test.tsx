import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch, ApiError, fetchOptional } from "~/lib/api.server";
import { directoryMeta, storyMeta } from "~/lib/team-meta";
import { loadPublicTeam, loadTeamStory } from "~/lib/team.server";
import type { PublicTeamMember } from "~/lib/types";
import TheTeam from "~/components/aboutUs/theTeam";
import Directory, { headers, loader } from "./team";
import TeamStory from "./team.$slug";

vi.mock("~/lib/api.server", async (original) => ({
  ...await original<typeof import("~/lib/api.server")>(),
  apiFetch: vi.fn(),
  fetchOptional: vi.fn(),
}));

const member = (i: number, live = true): PublicTeamMember => ({
  _id: String(i), name: `Demo Person ${i}`, title: "Test role", social: {},
  isActive: true, order: i, createdAt: "2026-01-01T00:00:00Z",
  ...(live && { slug: `demo-person-${i}`, headline: `Test headline ${i}`, publicUpdatedAt: "2026-12-20" }),
});

const detail = {
  ...member(1),
  chapters: ["Origin", "Decision", "Outcome"].map((heading) => ({
    heading, text: "Synthetic <em>plain text</em>\n\nSecond paragraph.", notes: "PRIVATE",
  })),
  onYourProject: ["One", "Two", "Three"],
  storyDraft: { headline: "PRIVATE" }, photoId: "PRIVATE",
  social: { linkedin: "https://linkedin.com.invalid/test", notes: "PRIVATE" },
};

function mockStory(response: unknown = detail, team = [member(1)], articles: unknown = []) {
  vi.mocked(apiFetch).mockImplementation(async (path) => path === "/team" ? team : response);
  vi.mocked(fetchOptional).mockResolvedValue(articles);
}

afterEach(() => vi.resetAllMocks());

describe("public directory", () => {
  it.each([0, 1, 8])("renders all active members with %i live links in a single request", async (count) => {
    const roster = Array.from({ length: 8 }, (_, i) => ({
      ...member(i, i < count), storyDraft: "PRIVATE", email: "PRIVATE",
    }));
    vi.mocked(apiFetch).mockResolvedValue([...roster, { ...member(9), isActive: false }]);
    const data = await loader();
    expect(apiFetch).toHaveBeenCalledTimes(1);
    expect(apiFetch).toHaveBeenCalledWith("/team", expect.anything());
    const responseHeaders = headers({ errorHeaders: new Headers() } as Parameters<typeof headers>[0]);
    expect(responseHeaders.get("Cache-Control")).toBe("no-store");
    expect(data.team).toHaveLength(8);
    expect(JSON.stringify(data)).not.toContain("PRIVATE");
    const html = renderToStaticMarkup(
      <MemoryRouter><Directory {...({ loaderData: data } as Parameters<typeof Directory>[0])} /></MemoryRouter>,
    );
    expect(html.match(/<li[ >]/g)).toHaveLength(8);
    expect(html.match(/href="\/team\/demo-person-/g) ?? []).toHaveLength(count);
    expect(html.match(/aria-label="Read story, Demo Person /g) ?? []).toHaveLength(count);
    expect(html.indexOf("Demo Person 1")).toBeLessThan(html.indexOf("Demo Person 2"));
    const meta = JSON.stringify(directoryMeta(data.team));
    expect(meta).toContain("CollectionPage");
    expect(meta.match(/#person/g) ?? []).toHaveLength(count);
    expect(meta).not.toContain("Demo Person 9");
    expect(meta.indexOf("Demo Person 1")).toBeLessThan(meta.indexOf("Demo Person 2"));
  });

  it("keeps the directory reachable from a single About slide with no story", () => {
    const html = renderToStaticMarkup(<MemoryRouter><TheTeam teamMembers={[member(0, false)]} /></MemoryRouter>);
    expect(html).toContain('href="/team"');
    expect(html).not.toContain("Read story");
    expect(html).not.toContain("Next team member");
  });

  it("uses the same accessible story link on About and the directory", () => {
    const html = renderToStaticMarkup(<MemoryRouter><TheTeam teamMembers={[member(0)]} /></MemoryRouter>);
    expect(html).toContain('aria-label="Read story, Demo Person 0"');
    expect(html).toContain('href="/team/demo-person-0"');
  });

  it("distinguishes an empty roster, a required outage and a failed optional read", async () => {
    vi.mocked(apiFetch).mockResolvedValueOnce([]).mockResolvedValueOnce({}).mockRejectedValue(new Error("offline"));
    expect(await loader()).toEqual({ team: [] });
    expect(JSON.stringify(directoryMeta([]))).not.toContain("ItemList");
    await expect(loader()).rejects.toMatchObject({ status: 503 });
    await expect(loader()).rejects.toMatchObject({ status: 503 });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await loadPublicTeam()).toEqual([]);
    warn.mockRestore();
  });

  it("never links an incomplete or invalid published summary", async () => {
    vi.mocked(apiFetch).mockResolvedValue([{ ...member(1), headline: "" }, { ...member(2), slug: "../other" }]);
    for (const row of (await loader()).team) {
      expect(row).not.toHaveProperty("slug");
      expect(row).not.toHaveProperty("headline");
    }
  });

  it("blocks nested metadata and nonstandard social link ports from the public response", async () => {
    const privateValue = { notes: "PRIVATE" };
    for (const field of ["order", "createdAt"]) {
      vi.mocked(apiFetch).mockResolvedValueOnce([{ ...member(1), [field]: privateValue }]);
      await expect(loader()).rejects.toMatchObject({ status: 503 });
    }
    vi.mocked(apiFetch).mockResolvedValueOnce([{
      ...member(1), publicUpdatedAt: privateValue, social: { linkedin: "https://linkedin.com:9443/test" },
    }]);
    const { team } = await loader();
    expect(team[0].social.linkedin).toBeUndefined();
    expect(team[0].publicUpdatedAt).toBeUndefined();
    expect(JSON.stringify(team)).not.toContain("PRIVATE");
  });
});

describe("public story", () => {
  it("returns only the current public story, matched article cards and the next live member", async () => {
    const article = { title: "Public article", slug: "public", summary: "Summary", author: { name: detail.name }, content: "PRIVATE" };
    mockStory(detail, [member(3), member(1), member(2, false)], [
      article, { ...article, author: { name: "Another" } }, { ...article, slug: ".." },
    ]);
    const data = await loadTeamStory("demo-person-1");
    expect(data.next).toMatchObject({ slug: "demo-person-3", name: "Demo Person 3", title: "Test role" });
    expect(data.articles).toEqual([{ title: article.title, slug: article.slug, summary: article.summary }]);
    expect(JSON.stringify(data)).not.toContain("PRIVATE");
    const html = renderToStaticMarkup(
      <MemoryRouter><TeamStory {...({ loaderData: data } as Parameters<typeof TeamStory>[0])} /></MemoryRouter>,
    );
    expect(html).toContain("&lt;em&gt;plain text&lt;/em&gt;");
    expect(html).toContain('href="/team/demo-person-3"');
    expect(html).not.toContain("<figure");
    expect(html).not.toContain("LinkedIn");
    expect(html).toContain("How they help your business");
    expect(html).toContain(">One</p>");
    expect(html).not.toContain("In practice");
    expect(html.match(/Discuss your project/g)).toHaveLength(1);
    const meta = JSON.stringify(storyMeta(data.story));
    expect(meta).toContain("ProfilePage");
    expect(meta).toContain("https://weblaud.com/team/demo-person-1#person");
    expect(meta).not.toContain("PRIVATE");
  });

  it("shows the editorial sequence, optional fourth chapter, next portrait and both benefit formats", async () => {
    const articles = Array.from({ length: 4 }, (_, i) => ({
      title: `Article ${i}`, slug: `example-${i}`, summary: "Summary", author: { name: detail.name },
    }));
    mockStory({
      ...detail, chapters: [...detail.chapters, { heading: "One more detail", text: "Fourth body." }],
      onYourProject: ["Find gaps — Check each step — starting here.", "Plain example", "A plan — Name the goals."],
    }, [member(1), { ...member(2), title: "Next role", avatar: "https://example.org/next.jpg" }], articles);
    const data = await loadTeamStory("demo-person-1");
    const html = renderToStaticMarkup(
      <MemoryRouter><TeamStory {...({ loaderData: data } as Parameters<typeof TeamStory>[0])} /></MemoryRouter>,
    );
    const sections = ["Background", "Business experience", "At Weblaud", "In practice", "How they help your business", "Articles by"];
    const positions = sections.map((label) => html.indexOf(label));
    expect(positions.every((position, i) => position >= 0 && (!i || position > positions[i - 1]))).toBe(true);
    expect(html).toContain(">Find gaps</h3>");
    expect(html).toContain(">Check each step — starting here.</p>");
    expect(html).toContain(">Plain example</p>");
    expect(html).toContain("Next role");
    expect(html).toContain('src="https://example.org/next.jpg"');
    expect(html).toContain("More articles (1)");
    expect(html).toContain('href="/insights/example-3"');
  });

  it("renders optional media and safe LinkedIn without linking a lone story to itself", async () => {
    mockStory({
      ...detail, social: { linkedin: "https://www.linkedin.com/in/demo" },
      photo: "https://media.example.org/demo.jpg", photoAlt: "Sample", photoCaption: "Caption",
    });
    const data = await loadTeamStory("demo-person-1");
    expect(data.next).toBeUndefined();
    expect(data.story.photoAlt).toBe("Sample");
    expect(data.story.social.linkedin).toBe("https://www.linkedin.com/in/demo");
    const html = renderToStaticMarkup(
      <MemoryRouter><TeamStory {...({ loaderData: data } as Parameters<typeof TeamStory>[0])} /></MemoryRouter>,
    );
    expect(html).toContain('href="https://www.linkedin.com/in/demo"');
    expect(html).toContain('alt="Sample"');
    expect(html.indexOf("Caption")).toBeLessThan(html.indexOf("Business experience"));
    expect(html).not.toContain("Next story");
    expect(html).not.toContain("Articles by");
  });

  it("retains a story when optional reads fail", async () => {
    mockStory();
    vi.mocked(apiFetch).mockResolvedValueOnce(detail).mockResolvedValueOnce([]);
    expect(await loadTeamStory("demo-person-1")).toMatchObject({ story: { name: detail.name }, articles: [], next: undefined });
  });

  it("returns 404 only for invalid or unavailable stories and 503 for upstream failures", async () => {
    await expect(loadTeamStory("../private")).rejects.toMatchObject({ status: 404 });
    expect(apiFetch).not.toHaveBeenCalled();
    for (const [input, expected] of [[404, 404], [500, 503]] as const) {
      mockStory();
      vi.mocked(apiFetch).mockRejectedValueOnce(new ApiError(input, "error"));
      await expect(loadTeamStory("demo-person-1")).rejects.toMatchObject({ status: expected });
    }
    mockStory({ ...detail, isActive: false });
    await expect(loadTeamStory("demo-person-1")).rejects.toMatchObject({ status: 404 });
    mockStory({ ...detail, chapters: [] });
    await expect(loadTeamStory("demo-person-1")).rejects.toMatchObject({ status: 503 });
  });
});
