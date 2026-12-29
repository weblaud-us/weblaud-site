import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { loadPublicTeam } from "~/lib/team.server";
import AnswerRoute, { loader as loadAnswer } from "~/routes/answers.$slug";
import { buildAnswerMeta } from "~/lib/answer-schema";
import { allLandingPages } from "~/data/landing";
import { CORE_OFFERINGS } from "~/data/offerings";
import {
  DEFAULT_REVIEWER,
  answerFacts,
  answerView,
  answers,
  getAnswer,
  priceRows,
  serviceRangeForPath,
} from "./index";

vi.mock("~/lib/team.server", () => ({ loadPublicTeam: vi.fn(async () => []) }));

const entryFiles = import.meta.glob("./entries/*.ts", { eager: true, import: "default" });

type JsonLdNode = Record<string, unknown>;

function graphOf(meta: ReturnType<typeof buildAnswerMeta>) {
  const entry = meta.find((m) => "script:ld+json" in m) as { "script:ld+json": { "@graph": JsonLdNode[] } };
  return entry["script:ld+json"]["@graph"];
}

/**
 * Third-party products the site has never claimed an integration with.
 * Copy may name only published integrations (Cliniko and Dentally via
 * LaudLine; Messenger and Telegram via LaudeAI). Add a name here, never
 * remove one, unless the integration is real and published.
 */
const UNPUBLISHED_INTEGRATIONS = [
  "ServiceTitan",
  "Calendly",
  "QuickBooks",
  "Xero",
  "HubSpot",
  "Salesforce",
  "Zapier",
  "Stripe",
  "Twilio",
  "Google Calendar",
  "Outlook",
  "Jobber",
  "Housecall",
  "Acuity",
  "Mindbody",
  "Dentrix",
  "Pipedrive",
  "Zoho",
  "NetSuite",
  "Shopify",
  "Sage",
];

describe("buyer answers collection", () => {
  it("loads every entry file once, under its own slug", () => {
    const fromFiles = Object.entries(entryFiles).map(([file, entry]) => ({
      file: file.replace("./entries/", "").replace(/\.ts$/, ""),
      slug: (entry as { slug: string }).slug,
    }));
    expect(fromFiles.length).toBeGreaterThanOrEqual(5);
    for (const { file, slug } of fromFiles) expect(slug).toBe(file);
    expect(new Set(answers.map((a) => a.slug)).size).toBe(answers.length);
    expect(answers).toHaveLength(fromFiles.length);
  });

  it.each(answers.map((a) => [a.slug, a] as const))("%s follows the answer formula", (_slug, answer) => {
    expect(answer.headline).toMatch(/^Yes, /);
    expect(answer.headline).toMatch(/Here is how\.$/);
    expect(answer.question).toMatch(/\?$/);
    expect(answer.summary).toMatch(/^Yes\. /);
    expect(answer.summary).toContain("Weblaud");
    const words = answer.summary.split(/\s+/).length;
    expect(words).toBeGreaterThanOrEqual(35);
    expect(words).toBeLessThanOrEqual(80);
    expect(answer.persona.role.length).toBeGreaterThan(3);
    expect(answer.persona.situation.length).toBeGreaterThan(10);
    expect(answer.scope.included.length).toBeGreaterThanOrEqual(3);
    expect(answer.scope.excluded.length).toBeGreaterThanOrEqual(1);
    expect(answer.steps.length).toBeGreaterThanOrEqual(3);
    expect(answer.deliverables.length).toBeGreaterThanOrEqual(3);
    expect(answer.faqs.length).toBeGreaterThanOrEqual(2);
    expect(answer.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(answer.metaTitle.length).toBeLessThanOrEqual(65);
    expect(answer.metaDescription.length).toBeLessThanOrEqual(170);
    expect(CORE_OFFERINGS.map((o) => o.id)).toContain(answer.offering);
    expect(allLandingPages.map((p) => p.path)).toContain(answer.servicePath);
  });

  it("never names an integration the site hasn't published", () => {
    for (const answer of answers) {
      const text = JSON.stringify(answer);
      for (const name of UNPUBLISHED_INTEGRATIONS) {
        expect(text, `${answer.slug} names ${name}`).not.toMatch(new RegExp(`\\b${name}\\b`, "i"));
      }
    }
  });

  it("computes prices and turnaround from the estimator and the published product plans", () => {
    const facts = (slug: string) => answerFacts(getAnswer(slug)!);
    expect(facts("ai-receptionist-books-appointments")).toMatchObject({
      price: "$8,000–$10,000",
      turnaround: "About 11.5 weeks",
      range: { min: 8000, max: 10000, currency: "USD" },
    });
    expect(facts("automate-invoice-intake")).toMatchObject({ price: "$8,000–$10,000", turnaround: "About 11.5 weeks" });
    expect(facts("automate-invoice-intake").priceNote).toContain("starts at $4,500 USD");
    expect(facts("fixed-fee-saas-mvp")).toMatchObject({ price: "$7,000–$9,000", turnaround: "About 10 weeks" });
    expect(facts("replace-spreadsheets-operations-portal")).toMatchObject({
      price: "$5,500–$7,000",
      turnaround: "About 8.5 weeks",
    });
    const dental = facts("dental-ai-receptionist-cliniko");
    expect(dental).toMatchObject({ price: "From A$549 / £279 / €329 a month", turnaround: "14-day pilot" });
    expect(dental.range).toBeUndefined();
    expect(dental.priceFaq.question).toBe("How much does LaudLine cost?");
  });

  it("feeds the service pages and the pricing guide from the same numbers", () => {
    expect(serviceRangeForPath("/solutions/ai-voice-receptionists")).toEqual({ min: 8000, max: 10000, currency: "USD" });
    expect(serviceRangeForPath("/solutions/operations-software")).toEqual({ min: 5500, max: 7000, currency: "USD" });
    expect(serviceRangeForPath("/solutions/mobile-apps")).toBeUndefined();
    expect(priceRows().map((row) => row.price)).toEqual(answers.map((a) => answerFacts(a).price));
  });

  it("puts the direct answer, FAQs, Service offer and reviewer in one JSON-LD graph", () => {
    const view = answerView(getAnswer("fixed-fee-saas-mvp")!);
    const graph = graphOf(buildAnswerMeta(view));
    const faq = graph.find((node) => node["@type"] === "FAQPage") as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(faq.mainEntity[0]).toMatchObject({ name: view.answer.question, acceptedAnswer: { text: view.directAnswer } });
    expect(faq.mainEntity.map((q) => q.name)).toEqual([view.answer.question, ...view.faqs.map((f) => f.question)]);
    const service = graph.find((node) => node["@type"] === "Service") as { offers: { priceSpecification: Record<string, unknown> } };
    expect(service.offers.priceSpecification).toMatchObject({ minPrice: 7000, maxPrice: 9000, priceCurrency: "USD" });
    const page = graph.find((node) => node["@type"] === "WebPage") as Record<string, unknown>;
    expect(page.reviewedBy).toMatchObject({ name: DEFAULT_REVIEWER.name, jobTitle: DEFAULT_REVIEWER.jobTitle });
    expect(page.lastReviewed).toBe(view.answer.updatedAt);
    expect(JSON.parse(JSON.stringify(graph))).toEqual(graph);
  });

  it("renders the formula on the page, with the reviewer and a CTA to weblaud.com", async () => {
    const answer = getAnswer("ai-receptionist-books-appointments")!;
    const loaderData = await loadAnswer({ params: { slug: answer.slug } } as Parameters<typeof loadAnswer>[0]);
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={[`/answers/${answer.slug}`]}>
        <AnswerRoute loaderData={loaderData} />
      </MemoryRouter>,
    );
    expect(html).toContain(answer.headline);
    expect(html).toContain("For:</strong> ");
    expect(html).toContain("$8,000–$10,000");
    expect(html).toContain("About 11.5 weeks");
    expect(html).toContain("Sakib Al Jaber");
    expect(html).toContain("Head of Engineering");
    expect(html).not.toContain('href="/team/');
    expect(html).toContain("data-speakable");
    expect(html).toContain('href="/contact"');
    expect(html).toContain('href="https://zcal.co/i/JW03svfU"');
  });

  it("404s an unknown slug", async () => {
    await expect(loadAnswer({ params: { slug: "nope" } } as Parameters<typeof loadAnswer>[0])).rejects.toMatchObject({ status: 404 });
  });

  it("links the reviewer in both HTML and structured data without mutating the next request", async () => {
    const answer = getAnswer("fixed-fee-saas-mvp")!;
    const args = { params: { slug: answer.slug } } as Parameters<typeof loadAnswer>[0];
    vi.mocked(loadPublicTeam).mockResolvedValueOnce([{
      _id: "reviewer", name: DEFAULT_REVIEWER.name, title: "Test reviewer", isActive: true,
      social: {}, order: 1, createdAt: "", slug: "test-reviewer", headline: "A test story",
    }]);
    const loaderData = await loadAnswer(args);
    const html = renderToStaticMarkup(<MemoryRouter><AnswerRoute loaderData={loaderData} /></MemoryRouter>);
    expect(html).toContain('href="/team/test-reviewer"');
    expect(html).toContain("Test reviewer");
    const page = graphOf(buildAnswerMeta(loaderData.view)).find((node) => node["@type"] === "WebPage");
    expect(page?.reviewedBy).toMatchObject({
      name: DEFAULT_REVIEWER.name, jobTitle: "Test reviewer",
      url: "https://weblaud.com/team/test-reviewer", "@id": "https://weblaud.com/team/test-reviewer#person",
    });
    expect((await loadAnswer(args)).view.reviewer).toEqual({ name: DEFAULT_REVIEWER.name, jobTitle: "Head of Engineering" });
  });
});
