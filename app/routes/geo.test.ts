import { RouterContextProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchOptional } from "~/lib/api.server";
import { BOOKING_URL, COMPANY_ENTITY_STATEMENT } from "~/lib/constants";
import { buildLandingMeta } from "~/lib/landing-schema";
import { buildSiteJsonLd } from "~/lib/site-schema";
import { cachedText, clearTextCache } from "~/lib/text-cache.server";
import { getSolutionPage, softwareDevelopmentCostPage } from "~/data/landing";
import { answers, answerCard, priceRows, serviceRangeForPath } from "~/data/answers";
import { loader as loadRobots } from "./robots.txt";
import { loader as loadSitemap } from "./sitemap.xml";
import { loader as loadLlms } from "./llms.txt";
import { loader as loadLlmsFull } from "./llms-full.txt";

vi.mock("~/lib/api.server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("~/lib/api.server")>()),
  fetchOptional: vi.fn(),
}));

function args(path: string) {
  const url = new URL(`https://weblaud.com${path}`);
  return { request: new Request(url), url, pattern: path, params: {}, context: new RouterContextProvider() };
}

/** Every backend read returns its fallback (as during an outage). */
function backendEmpty() {
  vi.mocked(fetchOptional).mockImplementation(async (_path, fallback) => fallback);
}

type JsonLd = Record<string, unknown>;
const ldEntries = (meta: Array<Record<string, unknown>>) =>
  meta.filter((entry) => "script:ld+json" in entry).map((entry) => entry["script:ld+json"] as JsonLd);

afterEach(() => {
  vi.mocked(fetchOptional).mockReset();
});

describe("robots.txt", () => {
  it("explicitly allows the AI crawlers and points to the sitemap and llms files", async () => {
    const response = await loadRobots(args("/robots.txt"));
    const body = await response.text();
    expect(response.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    for (const bot of ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Google-Extended", "GrokBot"]) {
      expect(body).toMatch(new RegExp(`User-agent: ${bot}\\nAllow: /\\n`));
    }
    expect(body).toContain("Sitemap: https://weblaud.com/sitemap.xml");
    expect(body).toContain("https://weblaud.com/llms.txt");
    expect(body).not.toMatch(/Disallow: \/\s*$/m);
  });
});

describe("sitemap.xml", () => {
  it("lists /answers and every answer, with landing pages dated by their own updatedAt", async () => {
    backendEmpty();
    const xml = await (await loadSitemap(args("/sitemap.xml"))).text();
    expect(xml).toContain("<loc>https://weblaud.com/answers</loc>");
    for (const answer of answers) {
      expect(xml).toContain(`<loc>https://weblaud.com/answers/${answer.slug}</loc>\n    <lastmod>${answer.updatedAt}</lastmod>`);
    }
    expect(xml).toContain("<loc>https://weblaud.com/solutions/ai-voice-receptionists</loc>\n    <lastmod>2026-12-12</lastmod>");
    expect(xml).toContain("<loc>https://weblaud.com/vs/freelancers</loc>\n    <lastmod>2026-12-11</lastmod>");
  });
});

describe("llms.txt", () => {
  it("leads with the entity statement, the three core offerings and every buyer answer", async () => {
    backendEmpty();
    const response = await loadLlms(args("/llms.txt"));
    const body = await response.text();
    expect(response.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
    expect(body.startsWith(`# Weblaud LLC\n> ${COMPANY_ENTITY_STATEMENT}\n`)).toBe(true);
    expect(body).toContain("## Core offerings");
    expect(body).toContain("- [AI Voice Receptionists](https://weblaud.com/solutions/ai-voice-receptionists): ");
    expect(body).toContain("- [Custom Web Engineering](https://weblaud.com/services): ");
    expect(body).toContain("- [AI Workflow Automation](https://weblaud.com/solutions/ai-workflow-automation): ");
    expect(body).toContain("- [Buyer answers](https://weblaud.com/answers): ");
    for (const answer of answers) {
      const card = answerCard(answer);
      expect(body).toContain(`[${card.question}](https://weblaud.com${card.path}): For: ${card.persona}. Price: ${card.price}.`);
      expect(body).toContain(`Markdown: https://weblaud.com${card.path}.md`);
    }
    expect(body).toContain(BOOKING_URL);
    expect(body.indexOf("## Core offerings")).toBeLessThan(body.indexOf("## Company Overview"));
  });

  it("includes every answer's full text in llms-full.txt", async () => {
    backendEmpty();
    const body = await (await loadLlmsFull(args("/llms-full.txt"))).text();
    expect(body).toContain("SECTION 5: BUYER ANSWERS");
    for (const answer of answers) {
      expect(body).toContain(`# ${answer.headline}`);
      expect(body).toContain(`Canonical page: https://weblaud.com/answers/${answer.slug}`);
    }
  });
});

describe("structured data", () => {
  it("declares one Organization and WebSite with the entity statement and the core offerings", () => {
    const graph = buildSiteJsonLd()["@graph"] as JsonLd[];
    const org = graph.find((node) => node["@type"] === "Organization")!;
    const site = graph.find((node) => node["@type"] === "WebSite")!;
    expect(org["@id"]).toBe("https://weblaud.com/#organization");
    expect(String(org.description)).toContain(COMPANY_ENTITY_STATEMENT);
    const offers = (org.hasOfferCatalog as { itemListElement: { itemOffered: { name: string } }[] }).itemListElement;
    expect(offers.map((offer) => offer.itemOffered.name)).toEqual([
      "AI Voice Receptionists",
      "Custom Web Engineering",
      "AI Workflow Automation",
    ]);
    expect(site).toMatchObject({ "@id": "https://weblaud.com/#website", name: "Weblaud", publisher: { "@id": org["@id"] } });
  });

  it("publishes cybersecurity as a service without an estimated price", () => {
    const page = getSolutionPage("cybersecurity")!;
    const meta = buildLandingMeta(page, { serviceRange: serviceRangeForPath(page.path) });
    const url = "https://weblaud.com/solutions/cybersecurity";
    expect(meta).toContainEqual({ tagName: "link", rel: "canonical", href: url });
    const service = ldEntries(meta).find((entry) => entry["@type"] === "Service");
    expect(service).toMatchObject({ name: "Cybersecurity", url });
    expect(service).not.toHaveProperty("offers");
    expect(priceRows().some((row) => row.path === page.path)).toBe(false);
  });

  it("adds a Service offer with the visible price range to service pages, and dates every landing page", () => {
    const page = getSolutionPage("ai-voice-receptionists")!;
    const meta = buildLandingMeta(page, { serviceRange: serviceRangeForPath(page.path) });
    const service = ldEntries(meta).find((node) => node["@type"] === "Service")!;
    expect(service.offers).toMatchObject({
      priceSpecification: { minPrice: 8000, maxPrice: 10000, priceCurrency: "USD" },
    });
    const article = ldEntries(meta).find((node) => node["@type"] === "Article")!;
    expect(article.dateModified).toBe("2026-12-12");
    expect(meta).toContainEqual({
      tagName: "link",
      rel: "alternate",
      type: "text/markdown",
      href: "https://weblaud.com/solutions/ai-voice-receptionists.md",
    });
  });

  it("publishes the pricing guide's table as an OfferCatalog with the same numbers", () => {
    const rows = priceRows();
    const meta = buildLandingMeta(softwareDevelopmentCostPage, { priceRows: rows });
    const catalog = ldEntries(meta).find((node) => node["@type"] === "OfferCatalog") as {
      itemListElement: { name: string; priceSpecification?: { minPrice: number; maxPrice: number } }[];
    };
    expect(catalog.itemListElement.map((offer) => offer.name)).toEqual(rows.map((row) => row.release));
    const receptionist = catalog.itemListElement.find((offer) => offer.name === "A custom AI receptionist")!;
    expect(receptionist.priceSpecification).toMatchObject({ minPrice: 8000, maxPrice: 10000 });
  });
});

describe("text cache", () => {
  afterEach(() => clearTextCache());

  it("serves the cached text within the TTL and rebuilds after a failure", async () => {
    const build = vi.fn().mockResolvedValueOnce("first").mockResolvedValueOnce("second");
    expect(await cachedText("k", 60_000, build)).toBe("first");
    expect(await cachedText("k", 60_000, build)).toBe("first");
    expect(build).toHaveBeenCalledTimes(1);

    const failing = vi.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValueOnce("recovered");
    await expect(cachedText("f", 60_000, failing)).rejects.toThrow("down");
    expect(await cachedText("f", 60_000, failing)).toBe("recovered");
  });

  it("bypasses the cache when the TTL is zero", async () => {
    const build = vi.fn().mockResolvedValue("fresh");
    await cachedText("z", 0, build);
    await cachedText("z", 0, build);
    expect(build).toHaveBeenCalledTimes(2);
  });
});
