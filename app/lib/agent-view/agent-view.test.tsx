import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import NavBar from "~/components/ui/navBar";
import Footer from "~/components/ui/footer";
import AnswersIndex, { loader as loadAnswersIndex } from "~/routes/answers";
import AnswerRoute, { loader as loadAnswer } from "~/routes/answers.$slug";
import SolutionSlugPage, { loader as loadSolution } from "~/routes/solutions.$slug";
import VsSlugPage, { loader as loadVs } from "~/routes/vs.$slug";
import BestSoftwareAgencyPage from "~/routes/best-software-agency";
import SoftwareDevelopmentCostPage, { loader as loadCost } from "~/routes/software-development-cost";
import ForStartupsPage from "~/routes/for-startups";
import ProductDetail, { loader as loadProduct } from "~/routes/products.$slug";
import type { AgentDoc } from "./doc";
import { renderLiteHtml, renderMarkdown } from "./doc";
import { agentDocForPath, agentDocPaths, hasAgentDoc } from "./docs.server";
import { agentViewMiddleware } from "./middleware.server";
import { aiAgentName, chooseAgentView, markdownPreferred, mirrorView } from "./negotiate";

vi.mock("~/lib/team.server", () => ({
  loadPublicTeam: async () => [{
    _id: "reviewer", name: "Sakib Al Jaber", title: "Test reviewer", isActive: true,
    slug: "test-reviewer", headline: "Test story",
  }],
}));

vi.mock("~/lib/api.server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("~/lib/api.server")>()),
  fetchOptional: vi.fn(async (path: string, fallback: unknown) => path === "/insights"
    ? [{ slug: "booking", title: "Booking guide", summary: "Booking details.", relatedProduct: "laudline" }]
    : fallback),
}));

const UA = {
  chrome: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0 Safari/537.36",
  googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  bingbot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0 Safari/537.36",
  applebot: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)",
  gptbot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.2; +https://openai.com/gptbot",
  oaiSearch: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot",
  chatgptUser: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
  claudebot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
  claudeUser: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-User/1.0; +Claude-User@anthropic.com)",
  perplexity: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
};

describe("content negotiation", () => {
  it.each([
    ["text/markdown", true],
    ["text/markdown, text/html, */*", true],
    ["text/markdown;q=0.9, */*;q=0.8", true],
    ["text/x-markdown", true],
    ["text/html, text/markdown;q=0.9", false],
    ["*/*, text/markdown;q=0.1", false],
    ["text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", false],
    ["*/*", false],
    ["text/*", false],
    ["text/markdown;q=0", false],
    [null, false],
  ])("Accept %s -> markdown %s", (accept, expected) => {
    expect(markdownPreferred(accept)).toBe(expected);
  });

  it.each([
    [UA.chrome, null],
    [UA.googlebot, null],
    [UA.bingbot, null],
    [UA.applebot, null],
    [UA.gptbot, "GPTBot"],
    [UA.oaiSearch, "OAI-SearchBot"],
    [UA.chatgptUser, "ChatGPT-User"],
    [UA.claudebot, "ClaudeBot"],
    [UA.claudeUser, "Claude-User"],
    [UA.perplexity, "PerplexityBot"],
    ["NotGPTBotX/1.0", null],
  ])("user agent %s -> %s", (ua, expected) => {
    expect(aiAgentName(ua)).toBe(expected);
  });

  const request = (overrides: Partial<Parameters<typeof chooseAgentView>[0]>) => ({
    pathname: "/answers",
    host: "weblaud.com",
    accept: "text/html",
    userAgent: UA.chrome,
    agentViewHeader: null,
    ...overrides,
  });

  it("serves search engines and browsers the normal page", () => {
    for (const userAgent of [UA.chrome, UA.googlebot, UA.bingbot, UA.applebot]) {
      expect(chooseAgentView(request({ userAgent })).view).toBeNull();
    }
  });

  it("picks Markdown for .md URLs, Accept, AI agents and the Worker header", () => {
    expect(chooseAgentView(request({ pathname: "/answers.md" }))).toEqual({ path: "/answers", view: "markdown", reason: "suffix" });
    expect(chooseAgentView(request({ accept: "text/markdown" })).reason).toBe("accept");
    expect(chooseAgentView(request({ userAgent: UA.gptbot })).reason).toBe("user-agent");
    expect(chooseAgentView(request({ userAgent: UA.gptbot, userAgentNegotiation: false })).view).toBeNull();
    expect(chooseAgentView(request({ agentViewHeader: "lite" }))).toMatchObject({ view: "lite", reason: "header" });
  });

  it("gives browsers readable HTML on the mirror host and everyone else Markdown", () => {
    expect(chooseAgentView(request({ host: "agents.weblaud.com" }))).toMatchObject({ view: "lite", reason: "host" });
    expect(mirrorView("*/*")).toBe("markdown");
    expect(mirrorView("text/markdown, text/html")).toBe("markdown");
    expect(mirrorView("text/html,*/*;q=0.8")).toBe("lite");
  });
});

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

const HTML_PAGE = "<!DOCTYPE html><html><body><h1>Human page</h1></body></html>";

async function run(path: string, init: RequestInit & { headers?: Record<string, string> } = {}) {
  const next = vi.fn(async () => new Response(HTML_PAGE, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }));
  const request = new Request(`https://weblaud.com${path}`, init);
  const response = (await agentViewMiddleware(
    { request, params: {}, context: {} } as unknown as Parameters<typeof agentViewMiddleware>[0],
    next,
  )) as Response;
  return { response, next, body: request.method === "HEAD" ? "" : await response.text() };
}

describe("agent view middleware", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("serves Markdown at the .md URL with a canonical link, without rendering the page", async () => {
    const { response, next, body } = await run("/answers/fixed-fee-saas-mvp.md");
    expect(next).not.toHaveBeenCalled();
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
    expect(response.headers.get("Link")).toBe('<https://weblaud.com/answers/fixed-fee-saas-mvp>; rel="canonical"');
    expect(response.headers.get("X-Agent-View")).toBe("markdown");
    expect(body).toContain("# Yes, Weblaud builds SaaS MVPs with accounts and billing for a fixed fee. Here is how.");
    expect(body).toContain("canonical: https://weblaud.com/answers/fixed-fee-saas-mvp");
  });

  it("negotiates Markdown on the page URL and varies the cache on Accept and User-Agent", async () => {
    const { response, next } = await run("/answers/fixed-fee-saas-mvp", { headers: { Accept: "text/markdown" } });
    expect(next).not.toHaveBeenCalled();
    expect(response.headers.get("Content-Type")).toContain("text/markdown");
    expect(response.headers.get("Vary")).toBe("Accept, User-Agent, X-Agent-View");
    expect(response.headers.get("Cache-Control")).toContain("no-store");
  });

  it("gives AI crawlers Markdown and logs the visit", async () => {
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    const { response } = await run("/solutions/ai-voice-receptionists", { headers: { "User-Agent": UA.gptbot } });
    expect(response.headers.get("X-Agent-View")).toBe("markdown");
    expect(JSON.parse(String(log.mock.calls[0][0]))).toEqual({
      event: "crawler_request",
      bot: "GPTBot",
      ai: true,
      path: "/solutions/ai-voice-receptionists",
      view: "markdown",
      status: 200,
    });
  });

  it("gives Googlebot the normal page, advertises the Markdown view and logs it", async () => {
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    const { response, next, body } = await run("/answers", { headers: { "User-Agent": UA.googlebot } });
    expect(next).toHaveBeenCalledOnce();
    expect(body).toBe(HTML_PAGE);
    expect(response.headers.get("Link")).toBe('<https://weblaud.com/answers.md>; rel="alternate"; type="text/markdown"');
    expect(response.headers.get("Vary")).toBe("Accept, User-Agent, X-Agent-View");
    expect(response.headers.get("Cache-Control")).toContain("no-store");
    expect(JSON.parse(String(log.mock.calls[0][0]))).toMatchObject({ bot: "Googlebot", ai: false, view: "html" });
  });

  it("serves HTML by user agent when AGENT_VIEW_UA=off", async () => {
    vi.stubEnv("AGENT_VIEW_UA", "off");
    const { response, next } = await run("/answers", { headers: { "User-Agent": UA.gptbot } });
    expect(next).toHaveBeenCalledOnce();
    expect(response.headers.get("Vary")).toBe("Accept, User-Agent, X-Agent-View");
  });

  it("serves zero-JS HTML for the lite view, keeping only JSON-LD scripts", async () => {
    const { response, body } = await run("/answers/automate-invoice-intake", { headers: { "X-Agent-View": "lite" } });
    expect(response.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
    expect(body).toContain('<link rel="canonical" href="https://weblaud.com/answers/automate-invoice-intake">');
    const scripts = body.match(/<script\b[^>]*>/g) ?? [];
    expect(scripts.length).toBeGreaterThan(0);
    for (const tag of scripts) expect(tag).toBe('<script type="application/ld+json">');
    expect(body).not.toMatch(/\son[a-z]+=/i);
  });

  it("falls back to the page for paths without an agent view and 404s unknown .md URLs", async () => {
    const services = await run("/services", { headers: { Accept: "text/markdown" } });
    expect(services.next).toHaveBeenCalledOnce();
    expect(services.response.headers.get("Link")).toBeNull();

    const missing = await run("/answers/not-a-real-answer.md");
    expect(missing.response.status).toBe(404);
    expect(missing.next).not.toHaveBeenCalled();
  });

  it("leaves data requests, POSTs and HEAD bodies alone", async () => {
    expect((await run("/answers.data", { headers: { Accept: "text/markdown" } })).next).toHaveBeenCalledOnce();
    expect((await run("/answers", { method: "POST", headers: { Accept: "text/markdown" } })).next).toHaveBeenCalledOnce();
    const head = await run("/answers.md", { method: "HEAD" });
    expect(head.response.status).toBe(200);
    expect(head.response.body).toBeNull();
  });

  it.each(["/_next/static/readme.md", "/assets/readme.md", "/main.js", "/app.css", "/hero.WEBP", "/logo.svg"])(
    "bypasses %s before bot negotiation or logging", async (path) => {
      const log = vi.spyOn(console, "info");
      const { next, response } = await run(path, { headers: { Accept: "text/markdown", "User-Agent": UA.gptbot } });
      expect(next).toHaveBeenCalledOnce();
      expect(log).not.toHaveBeenCalled();
      expect(response.headers.has("X-Agent-View")).toBe(false);
    },
  );
});

// ---------------------------------------------------------------------------
// Parity: every fact in an agent view is on the human page
// ---------------------------------------------------------------------------

function decodeEntities(text: string) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

/** Visible text with all whitespace removed, so layout spacing can't cause false failures. */
const squash = (text: string) => text.replace(/\s+/g, "");

function pageText(html: string) {
  const text = html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, "");
  return squash(decodeEntities(text));
}

function docTexts(doc: AgentDoc): string[] {
  const texts = [doc.heading, ...(doc.eyebrow ? [doc.eyebrow] : [])];
  for (const block of doc.blocks) {
    switch (block.type) {
      case "heading":
      case "paragraph":
        texts.push(block.text);
        break;
      case "byline":
        texts.push(block.prefix + block.name + block.suffix);
        break;
      case "list":
        texts.push(...block.items);
        break;
      case "facts":
        for (const item of block.items) texts.push(item.label, item.value, ...(item.note ? [item.note] : []));
        break;
      case "cards":
        for (const item of block.items) texts.push(item.title, item.body);
        break;
      case "table":
        texts.push(...block.columns, ...block.rows.flat());
        break;
      case "faqs":
        for (const item of block.items) texts.push(item.question, item.answer);
        break;
      case "links":
        for (const link of block.items) texts.push(link.label, ...(link.description ? [link.description] : []));
        break;
      case "answers":
        for (const item of block.items) {
          texts.push(item.question, `For: ${item.persona}.`, ...(item.price ? [item.price] : []), ...(item.turnaround ? [item.turnaround] : []));
        }
        break;
    }
  }
  return texts;
}

const loaderArgs = (params: Record<string, string>) => ({ params }) as never;

async function renderHumanPage(path: string): Promise<string> {
  let element: ReactElement;
  const [, first, second] = path.split("/");
  if (first === "answers" && !second) {
    element = <AnswersIndex loaderData={loadAnswersIndex()} />;
  } else if (first === "answers") {
    element = <AnswerRoute loaderData={await loadAnswer(loaderArgs({ slug: second }))} />;
  } else if (first === "solutions") {
    const loaderData = await loadSolution(loaderArgs({ slug: second }));
    element = <SolutionSlugPage loaderData={loaderData} />;
  } else if (first === "vs") {
    const loaderData = await loadVs(loaderArgs({ slug: second }));
    element = <VsSlugPage {...({ loaderData } as Parameters<typeof VsSlugPage>[0])} />;
  } else if (path === "/best-software-agency") {
    element = <BestSoftwareAgencyPage />;
  } else if (path === "/software-development-cost") {
    element = <SoftwareDevelopmentCostPage loaderData={loadCost()} />;
  } else if (path === "/for-startups") {
    element = <ForStartupsPage />;
  } else if (first === "products") {
    element = <ProductDetail loaderData={await loadProduct(loaderArgs({ slug: second }))} />;
  } else {
    throw new Error(`No human page renderer for ${path}`);
  }
  const router = createMemoryRouter([{
    id: "root",
    path: "*",
    element: <><NavBar /><main>{element}</main><Footer contactInfo={null} /></>,
  }], { initialEntries: [path] });
  return renderToStaticMarkup(<RouterProvider router={router} />);
}

describe("agent views match their human pages", () => {
  const paths = agentDocPaths();

  it("covers the answers, the landing catalog and the products", () => {
    expect(paths).toContain("/answers");
    expect(paths).toContain("/answers/dental-ai-receptionist-cliniko");
    expect(paths).toContain("/solutions/ai-workflow-automation");
    expect(paths).toContain("/solutions/cybersecurity");
    expect(paths).toContain("/solutions/digital-partner");
    expect(paths).toContain("/software-development-cost");
    expect(paths).toContain("/products/laudline");
    for (const path of paths) expect(hasAgentDoc(path)).toBe(true);
    expect(hasAgentDoc("/")).toBe(false);
    expect(hasAgentDoc("/services")).toBe(false);
  });

  it("offers a security quote and a call without steering clients to the free website audit or calculator", async () => {
    const html = await renderHumanPage("/solutions/cybersecurity");
    const main = html.match(/<main>([\s\S]*?)<\/main>/)?.[1] ?? "";
    expect(main).toContain('href="/contact?service=cybersecurity#project-details"');
    expect(main).toContain('href="/solutions/cybersecurity#service-options"');
    expect(main).toContain('id="service-options"');
    expect(main).toContain("One-time security review");
    expect(main).toContain("Monthly security support");
    expect(main).toContain("Book a call");
    expect(main).not.toMatch(/href="\/(audit|calculator)"/);
  });

  it("offers a defined partnership assessment, call and written inquiry without project estimates", async () => {
    const html = await renderHumanPage("/solutions/digital-partner");
    const main = html.match(/<main>([\s\S]*?)<\/main>/)?.[1] ?? "";
    expect(main.match(/<h1\b/g)).toHaveLength(1);
    for (const phrase of ["Your external digital department", "Dental practice demo", "paid assessment", "Your first 90 days", "Essential", "Growth", "Strategic", "monthly report", "quote in taka"]) {
      expect(main).toContain(phrase);
    }
    expect(main).toContain('href="/contact?service=digital-partner#project-details"');
    expect(main).toContain('href="/products/laudline"');
    expect(main).toContain('href="/products/laudeai"');
    expect(main).not.toMatch(/href="\/(audit|calculator)"|\$[\d,]+|gross margin/i);
  });

  it.each(paths)("%s", async (path) => {
    const doc = await agentDocForPath(path);
    expect(doc).not.toBeNull();
    if (!doc) return;
    const html = await renderHumanPage(path);
    const linkLabels = [...html.matchAll(/<a\b[^>]*\baria-label="([^"]+)"/g)].map(([, label]) => label);
    const text = pageText(html) + squash(linkLabels.join(" "));
    const missing = docTexts(doc).filter((item) => !text.includes(squash(decodeEntities(item))));
    expect(missing, `agent-view text missing from ${path}`).toEqual([]);
    if (doc.updated) expect(html).toMatch(new RegExp(`datetime="${doc.updated.iso}"`, "i"));

    // Both renderings carry the same facts.
    const markdown = renderMarkdown(doc);
    const lite = renderLiteHtml(doc);
    const main = html.match(/<main>([\s\S]*?)<\/main>/)?.[1] ?? "";
    const fragments = main.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "")
      .replace(/<span class="sr-only">[^<]*<\/span>/g, "").split(/<[^>]+>/)
      .map(decodeEntities).map((fragment) => fragment.trim())
      .filter((fragment) => !/^0\d$/.test(fragment) && (/\d/.test(fragment) || fragment.split(/\s+/).length >= 4));
    const liteText = pageText(lite);
    expect([...new Set(fragments.filter((fragment) => !liteText.includes(squash(fragment))))]).toEqual([]);
    const links = [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)]
      .map(([, href]) => new URL(decodeEntities(href), doc.canonical).href);
    const markdownLinks = [...markdown.matchAll(/\]\(([^)]+)\)/g)].map(([, url]) => url);
    expect(new Set(markdownLinks)).toEqual(new Set(links));
    const liteLinks = [...lite.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(([, href]) => decodeEntities(href));
    expect(new Set(liteLinks)).toEqual(new Set([...links, "https://weblaud.com/", doc.canonical]));
    expect(markdown).toContain(`canonical: ${doc.canonical}`);
    expect(lite).toContain(`<link rel="canonical" href="${doc.canonical}">`);
    for (const node of doc.jsonLd ?? []) expect(() => JSON.stringify(node)).not.toThrow();
  });
});
