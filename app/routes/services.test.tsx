import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, RouterContextProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { fetchOptional } from "~/lib/api.server";
import { getProduct } from "~/data/products";
import ProductDetail from "./products.$slug";
import Services, { loader } from "./services";
import { loader as loadSitemap } from "./sitemap.xml";

vi.mock("~/lib/api.server", async (importOriginal) => ({
  ...await importOriginal<typeof import("~/lib/api.server")>(),
  fetchOptional: vi.fn(),
}));

async function renderServices() {
  const loaderData = await loader();
  const props = { loaderData } as Parameters<typeof Services>[0];

  return renderToStaticMarkup(
    <MemoryRouter initialEntries={["/services"]}>
      <Services {...props} />
    </MemoryRouter>,
  );
}

describe("public services copy", () => {
  it("replaces old seeded claims and keeps other CMS edits", async () => {
    vi.mocked(fetchOptional).mockResolvedValueOnce([
      {
        _id: "realtime",
        title: "Real-Time Infrastructure & Streaming",
        description: "Self-hosted voice, video, and messaging infrastructure on your own cloud — eliminating expensive per-minute SaaS vendor billing.",
        features: [
          "Automated DevOps, CI/CD, backups & 99.9% uptime",
          "Custom editor addition",
        ],
      },
    ]);

    const html = await renderServices();
    expect(html).toContain(
      "Add voice, video, messaging, or live updates to your app. Plan hosting around your traffic and operating costs.",
    );
    expect(html).toContain("Deployment, monitoring, and recovery planning");
    expect(html).toContain("Custom editor addition");
    expect(html).not.toContain("99.9% uptime");
  });

  it("renders the homepage's service destinations even without CMS cards", async () => {
    vi.mocked(fetchOptional).mockResolvedValueOnce([]);
    const html = await renderServices();

    expect(html).toContain('<article id="workflow-automation"');
    expect(html).toContain('<article id="ai-receptionists"');
    expect(html).toContain('<article id="web-and-mobile"');
    expect(html).toContain('href="/solutions/ai-workflow-automation"');
    expect(html).toContain('href="/solutions/ai-voice-receptionists"');
    expect(html).toContain('href="/solutions/cybersecurity"');
    expect(html).toContain('href="/products/laudline"');
  });

  it("lists the dedicated service pages in the sitemap even without CMS data", async () => {
    vi.mocked(fetchOptional).mockResolvedValueOnce([]).mockResolvedValueOnce([]).mockResolvedValueOnce([]);

    const url = new URL("https://weblaud.com/sitemap.xml");
    const response = await loadSitemap({
      request: new Request(url),
      url,
      pattern: "/sitemap.xml",
      params: {},
      context: new RouterContextProvider(),
    });
    const sitemap = await response.text();

    expect(sitemap).toContain("<loc>https://weblaud.com/solutions/ai-workflow-automation</loc>");
    expect(sitemap).toContain("<loc>https://weblaud.com/solutions/ai-voice-receptionists</loc>");
    expect(sitemap).toContain("<loc>https://weblaud.com/solutions/cybersecurity</loc>");
    expect(sitemap).not.toContain("/services#");
  });

  it.each([
    ["laudline", "/solutions/ai-voice-receptionists"],
    ["laudeai", "/solutions/ai-workflow-automation"],
  ])("links from %s back to its dedicated service", (slug, path) => {
    const product = getProduct(slug);
    expect(product).toBeDefined();
    if (!product) return;

    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={[`/products/${slug}`]}>
        <ProductDetail loaderData={{ product, articles: [] }} />
      </MemoryRouter>,
    );

    expect(html).toContain(`href="${path}"`);
    expect(html).not.toContain('href="/solutions/ai-integration"');
  });
});
