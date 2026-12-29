/**
 * Builds the agent view (lib/agent-view/doc.ts) of every page that has one:
 * /answers, each answer, every landing page and each product page. Each
 * builder mirrors its React page section by section from the same data, and
 * agent-view.test.tsx fails if a block's text is missing from the page.
 * Pages built from components and CMS data (home, services, about) have no
 * agent view and are served as HTML.
 */
import type { ContactInfo, DiscussionCopy, Insight, LandingPageConfig } from "~/lib/types";
import { DEFAULT_DISCUSSION } from "~/components/aboutUs/discuss";
import { fetchOptional } from "~/lib/api.server";
import { loadPublicTeam } from "~/lib/team.server";
import { BOOKING_URL, COMPANY, COMPANY_FOOTER_TAGLINE, COMPANY_LOCATION_COPY, WHITE_LABEL_PATH } from "~/lib/constants";
import { NAV_ITEMS, PROJECT_DETAILS_LINK, SECONDARY_LINKS } from "~/components/ui/navBar";
import { footerContactItems, footerNavGroups, legalLinks, socialLinks } from "~/components/ui/footer";
import { formatIsoDate } from "~/lib/dates";
import { buildLandingMeta, landingCtas, landingUpdatedAt } from "~/lib/landing-schema";
import { buildAnswerMeta, buildAnswersIndexMeta } from "~/lib/answer-schema";
import { buildProductMeta } from "~/lib/product-schema";
import { buildSiteJsonLd } from "~/lib/site-schema";
import { AGENCY_DIRECTORY, allLandingPages } from "~/data/landing";
import { DIGITAL_PARTNER_PATH, LANDING_LINKS, relatedLandingLinks } from "~/data/landing/links";
import { handoffDemo, partnerRoadmap } from "~/data/landing/digital-partner";
import { productsForLandingPath, relatedServiceFor } from "~/data/product-links";
import {
  formatMoneyList,
  getProduct,
  products,
  productOutboundUrl,
  productPath,
  PRODUCTS_PATH,
  type Product,
} from "~/data/products";
import {
  ANSWERS_PATH,
  ANSWERS_UPDATED_AT,
  answerCardsForServicePath,
  answerGroups,
  answerView,
  getAnswer,
  priceRows,
  serviceRangeForPath,
  answers,
  answerPath,
  type AnswerCard,
  type AnswerView,
} from "~/data/answers";
import {
  ANSWER_LABELS,
  ANSWERS_INDEX_COPY,
  BUYER_QUESTIONS_COPY,
  PRICE_TABLE_COPY,
} from "~/data/answers/page-copy";
import type { AgentBlock, AgentDoc, AgentLink } from "./doc";

/** Absolute weblaud.com URL for a site path; external URLs pass through. */
const abs = (href: string) => (/^https?:\/\//.test(href) ? href : `${COMPANY.url}${href}`);

/** The page's JSON-LD objects plus the root layout's, as the human page has them. */
function jsonLdFrom(meta: Array<Record<string, unknown>>) {
  return [buildSiteJsonLd(), ...meta.filter((entry) => "script:ld+json" in entry).map((entry) => entry["script:ld+json"])];
}

function discussionBlocks(copy: DiscussionCopy = DEFAULT_DISCUSSION): AgentBlock[] {
  return [
    { type: "heading", text: `${copy.heading} ${copy.highlight}` },
    { type: "paragraph", text: copy.description },
    { type: "links", items: [{ label: "Book a call", url: BOOKING_URL }] },
    { type: "paragraph", text: "Not ready to talk?" },
    { type: "links", items: [{ label: copy.alternative.label, url: abs(copy.alternative.to) }] },
  ];
}

const DISCUSS_BLOCKS = discussionBlocks();

const answerItems = (cards: AnswerCard[], withFacts = true) =>
  cards.map((card) => ({
    question: card.question,
    url: abs(card.path),
    persona: card.persona,
    ...(withFacts ? { price: card.price, turnaround: card.turnaround } : {}),
  }));

// ---------------------------------------------------------------------------
// /answers and /answers/:slug
// ---------------------------------------------------------------------------

function answersIndexDoc(): AgentDoc {
  const groups = answerGroups();
  const blocks: AgentBlock[] = [{ type: "paragraph", text: ANSWERS_INDEX_COPY.intro }];
  for (const group of groups) {
    blocks.push(
      { type: "heading", text: group.offering.label },
      { type: "paragraph", text: group.offering.summary },
      { type: "links", items: [{ label: `About ${group.offering.label}`, url: abs(group.offering.path) }] },
      { type: "answers", items: answerItems(group.cards) },
    );
  }
  blocks.push(...DISCUSS_BLOCKS);
  return {
    title: ANSWERS_INDEX_COPY.metaTitle,
    heading: ANSWERS_INDEX_COPY.h1,
    description: ANSWERS_INDEX_COPY.metaDescription,
    canonical: abs(ANSWERS_PATH),
    eyebrow: ANSWERS_INDEX_COPY.eyebrow,
    updated: { label: "Updated", iso: ANSWERS_UPDATED_AT },
    blocks,
    jsonLd: jsonLdFrom(buildAnswersIndexMeta(groups, ANSWERS_UPDATED_AT)),
  };
}

export function answerDoc(view: AnswerView, teamOrigin: string = COMPANY.url): AgentDoc {
  const { answer, facts, reviewer, cta } = view;
  const serviceLink = LANDING_LINKS.find((link) => link.path === answer.servicePath);
  const blocks: AgentBlock[] = [
    { type: "links", items: [{ label: "Home", url: abs("/") }, { label: ANSWERS_INDEX_COPY.breadcrumbName, url: abs(ANSWERS_PATH) }] },
    { type: "paragraph", text: view.offering.label },
    { type: "paragraph", text: `For: ${view.persona}.` },
    ...(serviceLink
      ? [{ type: "links", items: [{ label: `Service: ${serviceLink.label}`, url: abs(serviceLink.path) }] } satisfies AgentBlock]
      : []),
    { type: "heading", text: ANSWER_LABELS.directAnswer },
    { type: "paragraph", text: view.directAnswer },
    { type: "heading", text: ANSWER_LABELS.atAGlance },
    {
      type: "facts",
      items: [
        { label: ANSWER_LABELS.price, value: facts.price, note: facts.priceNote },
        { label: ANSWER_LABELS.turnaround, value: facts.turnaround, note: facts.turnaroundNote },
        { label: ANSWER_LABELS.scope, value: answer.scope.summary },
      ],
    },
    { type: "heading", text: ANSWER_LABELS.how },
    { type: "cards", ordered: true, items: answer.steps.map((step) => ({ title: step.title, body: step.body })) },
    { type: "heading", text: ANSWER_LABELS.included },
    { type: "list", items: answer.scope.included },
    { type: "heading", text: ANSWER_LABELS.excluded },
    { type: "list", items: answer.scope.excluded },
    { type: "heading", text: ANSWER_LABELS.deliverables },
    { type: "list", items: answer.deliverables },
    { type: "heading", text: ANSWER_LABELS.faqs },
    { type: "faqs", items: view.faqs },
  ];
  if (answer.proof?.length) {
    blocks.push(
      { type: "heading", text: ANSWER_LABELS.proof },
      { type: "links", items: answer.proof.map((item) => ({ label: item.label, url: abs(item.path), description: item.body })) },
    );
  }
  blocks.push(
    { type: "heading", text: cta.heading },
    { type: "paragraph", text: cta.body },
    { type: "links", items: cta.links.map((link) => ({ label: link.label, url: abs(link.href) })) },
    {
      type: "byline",
      prefix: `${ANSWER_LABELS.reviewedBy} `,
      name: reviewer.name,
      url: reviewer.profilePath && `${teamOrigin}${reviewer.profilePath}`,
      suffix: `, ${reviewer.jobTitle} at Weblaud · ${ANSWER_LABELS.lastReviewed} ${formatIsoDate(answer.updatedAt)}`,
    },
  );
  if (view.related.length) {
    blocks.push(
      { type: "heading", text: ANSWER_LABELS.related },
      { type: "answers", items: answerItems(view.related, false) },
      { type: "links", items: [{ label: ANSWERS_INDEX_COPY.breadcrumbName, url: abs(ANSWERS_PATH) }] },
    );
  }
  blocks.push(...DISCUSS_BLOCKS);

  return {
    title: answer.metaTitle,
    heading: answer.headline,
    description: answer.metaDescription,
    canonical: abs(answerPath(answer.slug)),
    eyebrow: answer.question,
    updated: { label: ANSWER_LABELS.lastReviewed, iso: answer.updatedAt },
    blocks,
    jsonLd: jsonLdFrom(buildAnswerMeta(view)),
  };
}

// ---------------------------------------------------------------------------
// Landing pages (components/landing/IntentLandingPage.tsx)
// ---------------------------------------------------------------------------

function landingDoc(config: LandingPageConfig): AgentDoc {
  const { primary, secondary } = landingCtas(config);
  const buyerQuestions = answerCardsForServicePath(config.path);
  const rows = config.path === "/software-development-cost" ? priceRows() : [];
  const blocks: AgentBlock[] = [
    { type: "paragraph", text: config.subhead },
    {
      type: "links",
      items: [
        { label: primary.label, url: abs(primary.to) },
        { label: secondary.label, url: abs(secondary.to) },
      ],
    },
  ];

  if (config.path === DIGITAL_PARTNER_PATH) {
    blocks.push(
      { type: "heading", text: handoffDemo.heading },
      { type: "cards", items: handoffDemo.steps },
    );
  }
  if (config.ragAnswer) {
    blocks.push(
      { type: "heading", text: config.ragHeading },
      { type: "paragraph", text: config.ragAnswer.replace(/^"|"$/g, "") },
    );
  }
  if (config.matrixRows?.length) {
    const columns = config.matrixColumns ?? { weblaud: "Weblaud LLC", other: "Alternative" };
    blocks.push(
      { type: "heading", text: config.matrixTitle ?? "Detailed Comparison Matrix" },
      {
        type: "table",
        columns: ["Evaluation Dimension", columns.weblaud, columns.other],
        rows: config.matrixRows.map((row) => [row.feature, row.weblaud, row.other]),
      },
    );
  }
  if (config.featureCards?.length) {
    if (config.cardsTitle) blocks.push({ type: "heading", text: config.cardsTitle });
    blocks.push({ type: "cards", items: config.featureCards });
  }
  if (config.path === DIGITAL_PARTNER_PATH) {
    blocks.push(
      { type: "heading", text: partnerRoadmap.heading },
      { type: "cards", items: partnerRoadmap.steps },
    );
  }
  if (config.serviceOptions) {
    blocks.push(
      { type: "heading", text: config.serviceOptions.heading },
      { type: "cards", items: config.serviceOptions.items },
    );
  }
  if (buyerQuestions.length) {
    blocks.push(
      { type: "heading", text: BUYER_QUESTIONS_COPY.heading },
      { type: "paragraph", text: BUYER_QUESTIONS_COPY.intro },
      { type: "answers", items: answerItems(buyerQuestions) },
      { type: "links", items: [{ label: BUYER_QUESTIONS_COPY.all, url: abs(ANSWERS_PATH) }] },
    );
  }
  // Route children: the pricing guide's table and the agency hub's directory.
  if (rows.length) {
    blocks.push(
      { type: "heading", text: PRICE_TABLE_COPY.heading },
      { type: "paragraph", text: PRICE_TABLE_COPY.intro },
      {
        type: "table",
        columns: [...PRICE_TABLE_COPY.columns],
        rows: rows.map((row) => [row.offering, row.release, row.scope, row.price, row.turnaround]),
      },
      { type: "links", items: rows.map((row) => ({ label: row.release, url: abs(row.path) })) },
    );
  }
  if (config.path === "/best-software-agency") {
    blocks.push(
      { type: "heading", text: AGENCY_DIRECTORY.heading },
      { type: "links", items: AGENCY_DIRECTORY.links.map((link) => ({ label: link.label, url: abs(link.to) })) },
    );
  }
  if (config.faqs.length) {
    blocks.push({ type: "heading", text: "Frequently Asked Questions" }, { type: "faqs", items: config.faqs });
  }
  const proof = productsForLandingPath(config.path);
  if (proof.length) {
    blocks.push(
      { type: "heading", text: "Built this way: our own products" },
      { type: "paragraph", text: "We build and run these AI products ourselves, using the same engineering we offer clients." },
      {
        type: "links",
        items: proof.map((product) => ({ label: product.name, url: abs(productPath(product.slug)), description: product.tagline })),
      },
    );
  }
  if (config.path === "/software-development-cost") {
    blocks.push(
      {
        type: "paragraph",
        text: "Costing a project for a client? Request a private agency quote for the work your team needs to hand over.",
      },
      { type: "links", items: [{ label: "Request a private agency quote", url: abs(WHITE_LABEL_PATH) }] },
    );
  }
  blocks.push(
    { type: "heading", text: "Keep exploring" },
    { type: "links", items: relatedLandingLinks(config.path).map((link) => ({ label: link.label, url: abs(link.path) })) },
    ...discussionBlocks(config.discussion),
  );

  const serviceRange = serviceRangeForPath(config.path);
  return {
    title: config.metaTitle,
    heading: config.h1,
    description: config.metaDescription,
    canonical: abs(config.path),
    eyebrow: config.badge,
    updated: { label: "Updated", iso: landingUpdatedAt(config) },
    blocks,
    jsonLd: jsonLdFrom(buildLandingMeta(config, { serviceRange, priceRows: rows })),
  };
}

// ---------------------------------------------------------------------------
// /products/:slug (routes/products.$slug.tsx)
// ---------------------------------------------------------------------------

export async function loadProductArticles(product: Product) {
  const insights = await fetchOptional<Insight[]>("/insights", []);
  return insights.filter((article) => article.relatedProduct === product.slug)
    .map(({ slug, title, summary }) => ({ slug, title, summary }));
}

async function productDoc(product: Product): Promise<AgentDoc> {
  const relatedService = relatedServiceFor(product.slug);
  const productHost = new URL(product.productUrl).host;
  const blocks: AgentBlock[] = [
    { type: "links", items: [{ label: "Home", url: abs("/") }, { label: "Products", url: abs(PRODUCTS_PATH) }] },
    { type: "paragraph", text: product.category },
    { type: "paragraph", text: product.summary },
    {
      type: "links",
      items: [
        { label: `Visit ${product.name}`, url: productOutboundUrl(product, "product-hero") },
        { label: "Build something like this", url: abs("/contact") },
      ],
    },
    { type: "links", items: [{ label: "Weblaud LLC", url: abs("/aboutus") }] },
    { type: "list", ordered: true, items: product.flow },
    { type: "heading", text: `What is ${product.name}?` },
    { type: "paragraph", text: product.answer },
    { type: "heading", text: "The problem it solves", level: 3 },
    { type: "paragraph", text: product.problem },
    { type: "heading", text: `${product.name} at a glance` },
    { type: "facts", items: product.atAGlance.map((row) => ({ label: row.label, value: row.value })) },
    { type: "heading", text: `What ${product.name} does` },
    { type: "cards", items: product.whatWeBuilt },
    { type: "heading", text: `How much does ${product.name} cost?` },
    { type: "paragraph", text: `${product.fromPrice}. ${product.trial}.` },
  ];
  for (const plan of product.plans) {
    blocks.push(
      { type: "heading", text: plan.name, level: 3 },
      ...(plan.recommended ? [{ type: "paragraph", text: "Popular" } satisfies AgentBlock] : []),
      { type: "paragraph", text: plan.summary },
      { type: "paragraph", text: `${formatMoneyList(plan.monthly)} a month` },
      ...(plan.oneTime
        ? [{ type: "paragraph", text: `plus ${formatMoneyList(plan.oneTime)} one-time onboarding` } satisfies AgentBlock]
        : []),
      { type: "list", items: plan.includes },
    );
  }
  blocks.push(
    ...product.pricingNotes.map((note) => ({ type: "paragraph", text: note }) satisfies AgentBlock),
    {
      type: "paragraph",
      text: `Prices as listed on ${productHost} on ${formatIsoDate(product.updatedAt)}. Check the product site for current pricing.`,
    },
    { type: "links", items: [{ label: productHost, url: productOutboundUrl(product, "pricing-source") }] },
    { type: "heading", text: `How Weblaud engineered ${product.name}` },
    { type: "paragraph", text: `The engineering behind ${product.name} is the same work we do for client platforms.` },
    { type: "cards", items: product.engineering },
    { type: "heading", text: "Capabilities & integrations", level: 3 },
    { type: "list", items: product.stack },
    { type: "heading", text: `Want something like ${product.name} for your business?` },
    { type: "paragraph", text: product.ctaPitch },
    {
      type: "links",
      items: [
        { label: "Discuss your project", url: abs("/contact") },
        { label: "Scope a similar build for a client", url: abs(WHITE_LABEL_PATH) },
        { label: relatedService.label, url: abs(relatedService.to) },
      ],
    },
    { type: "heading", text: `${product.name} FAQ` },
    { type: "faqs", items: product.faqs },
  );
  const articles = await loadProductArticles(product);
  if (articles.length) {
    blocks.push(
      { type: "heading", text: `Guides to ${product.name}` },
      { type: "links", items: articles.map((article) => ({
        label: article.title, url: abs(`/insights/${article.slug}`), description: article.summary,
      })) },
    );
  }
  const others = products.filter((other) => other.slug !== product.slug);
  if (others.length) {
    blocks.push(
      { type: "heading", text: "More products from Weblaud" },
      {
        type: "links",
        items: [
          ...others.map(
            (other): AgentLink => ({ label: other.name, url: abs(productPath(other.slug)), description: other.tagline }),
          ),
          { label: "All products", url: abs(PRODUCTS_PATH) },
        ],
      },
    );
  }
  blocks.push(...DISCUSS_BLOCKS);

  return {
    title: product.metaTitle,
    heading: `${product.name}: ${product.tagline}`,
    description: product.metaDescription,
    canonical: abs(productPath(product.slug)),
    eyebrow: "Built & run by Weblaud",
    updated: { label: "Updated", iso: product.updatedAt },
    blocks,
    jsonLd: jsonLdFrom(buildProductMeta(product)),
  };
}

// ---------------------------------------------------------------------------
// Lookup
// ---------------------------------------------------------------------------

const LANDING_BY_PATH = new Map(allLandingPages.map((page) => [page.path, page]));

/** "/answers/" -> "/answers". Paths are case-sensitive, like the routes. */
export function normalizeAgentPath(pathname: string) {
  return pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

type Resolved =
  | { kind: "answers-index" }
  | { kind: "answer"; slug: string }
  | { kind: "landing"; config: LandingPageConfig }
  | { kind: "product"; product: Product };

function resolve(pathname: string): Resolved | null {
  const path = normalizeAgentPath(pathname);
  if (path === ANSWERS_PATH) return { kind: "answers-index" };
  if (path.startsWith(`${ANSWERS_PATH}/`)) {
    const slug = path.slice(ANSWERS_PATH.length + 1);
    return getAnswer(slug) ? { kind: "answer", slug } : null;
  }
  const config = LANDING_BY_PATH.get(path);
  if (config) return { kind: "landing", config };
  if (path.startsWith(`${PRODUCTS_PATH}/`)) {
    const product = getProduct(path.slice(PRODUCTS_PATH.length + 1));
    return product ? { kind: "product", product } : null;
  }
  return null;
}

/** Cheap check, run on every HTML request to decide on the alternate-link headers. */
export const hasAgentDoc = (pathname: string) => resolve(pathname) !== null;

async function pageDoc(resolved: Resolved) {
  switch (resolved.kind) {
    case "answers-index":
      return answersIndexDoc();
    case "answer":
      return answerDoc(answerView(getAnswer(resolved.slug)!, await loadPublicTeam()));
    case "landing":
      return landingDoc(resolved.config);
    case "product":
      return productDoc(resolved.product);
  }
}

export async function agentDocForPath(pathname: string): Promise<AgentDoc | null> {
  const resolved = resolve(pathname);
  if (!resolved) return null;
  const [doc, contact] = await Promise.all([
    pageDoc(resolved),
    fetchOptional<ContactInfo | null>("/contact-info", null, { signal: AbortSignal.timeout(2000) }),
  ]);
  const links: AgentLink[] = [
    ...footerNavGroups.flatMap((group) => group.links).concat(legalLinks)
      .map((item) => ({ label: item.label, url: abs(item.href) })),
    ...footerContactItems(contact).map((item) => ({ label: item.text, url: item.href })),
    ...socialLinks.map((item) => ({ label: item.url, url: item.url })),
    ...[...NAV_ITEMS, ...SECONDARY_LINKS, PROJECT_DETAILS_LINK].map((item) => ({ label: item.name, url: abs(item.href) })),
    ...NAV_ITEMS.flatMap((item) => item.children ?? []).map((child) => ({
      label: child.name, url: abs(child.href), description: child.description,
    })),
  ];
  doc.blocks.push(
    { type: "paragraph", text: COMPANY_FOOTER_TAGLINE },
    { type: "paragraph", text: COMPANY_LOCATION_COPY },
    { type: "links", items: [...new Map(links.map((link) => [link.url, link])).values()] },
  );
  return doc;
}

/** Every path with an agent view, for tests, llms.txt and IndexNow. */
export function agentDocPaths(): string[] {
  return [
    ANSWERS_PATH,
    ...answers.map((answer) => answerPath(answer.slug)),
    ...allLandingPages.map((page) => page.path),
    ...products.map((product) => productPath(product.slug)),
  ];
}
