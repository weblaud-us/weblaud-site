/**
 * The buyer answers collection (/answers). One file per answer in ./entries;
 * adding a file publishes it to its page, /answers, the sitemap, llms.txt,
 * llms-full.txt and the Markdown views. README.md has the authoring guide.
 *
 * Server-side only in practice: routes read it in loaders and pass plain data
 * to their components, so the copy and the product data stay out of client
 * bundles.
 */
import type { BuyerAnswer, BuyerAnswerReviewer, CoreOffering, LandingFaq, PublicTeamMember } from "~/lib/types";
import { matchTeamMember, profilePath } from "~/lib/team-attribution";
import { estimateProject } from "~/lib/calculator";
import { DEFAULT_CALCULATOR_CONFIG } from "~/lib/calculator-defaults";
import { BOOKING_URL, DISCOVERY_CALL, RESPONSE_TIME, TIMELINE } from "~/lib/constants";
import { formatMoneyList, getProduct, productOutboundUrl } from "~/data/products";
import { CORE_OFFERINGS, coreOffering, type CoreOfferingInfo } from "~/data/offerings";
import { answerPath } from "./paths";

export { ANSWERS_PATH, answerPath } from "./paths";

/** Reviewer shown on every answer unless the entry names another. */
export const DEFAULT_REVIEWER: BuyerAnswerReviewer = {
  name: "Sakib Al Jaber",
  jobTitle: "Head of Engineering",
};

const entries = import.meta.glob<BuyerAnswer>("./entries/*.ts", { eager: true, import: "default" });

/** Grouped by core offering (in CORE_OFFERINGS order), then by slug. */
export const answers: BuyerAnswer[] = Object.values(entries).sort(
  (a, b) => offeringRank(a.offering) - offeringRank(b.offering) || a.slug.localeCompare(b.slug),
);

function offeringRank(id: CoreOffering) {
  return CORE_OFFERINGS.findIndex((offering) => offering.id === id);
}

export const ANSWERS_UPDATED_AT = answers.map((answer) => answer.updatedAt).sort().at(-1) ?? "2026-12-12";

export function getAnswer(slug: string | undefined): BuyerAnswer | undefined {
  return answers.find((answer) => answer.slug === slug);
}

export const personaText = (answer: BuyerAnswer) => `${answer.persona.role} ${answer.persona.situation}`;

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const usd = (amount: number) => `$${amount.toLocaleString("en-US")}`;

export interface AnswerFacts {
  /** "$8,000–$10,000", or a product's "From A$549 / £279 / €329 a month". */
  price: string;
  priceNote: string;
  /** "About 11.5 weeks", or a product's trial, e.g. "14-day pilot". */
  turnaround: string;
  turnaroundNote: string;
  /** Price and turnaround in one sentence, appended to the direct answer. */
  sentence: string;
  /** The price question every answer page carries, generated from the same numbers. */
  priceFaq: LandingFaq;
  /** USD planning range, for schema.org offers. Estimate answers only. */
  range?: { min: number; max: number; currency: "USD" };
}

const factsCache = new Map<string, AnswerFacts>();

/** Price and turnaround, computed from the estimator or the product's published plans. */
export function answerFacts(answer: BuyerAnswer): AnswerFacts {
  const cached = factsCache.get(answer.slug);
  if (cached) return cached;
  const facts = answer.pricing.kind === "estimate" ? estimateFacts(answer) : productFacts(answer);
  factsCache.set(answer.slug, facts);
  return facts;
}

function estimateFacts(answer: BuyerAnswer): AnswerFacts {
  if (answer.pricing.kind !== "estimate") throw new Error("not an estimate answer");
  const { selection, note } = answer.pricing;
  const result = estimateProject(DEFAULT_CALCULATOR_CONFIG, { ...selection, speedId: "standard" });
  const price = `${usd(result.costMin)}–${usd(result.costMax)}`;
  const weeks = `${result.totalWeeks} weeks`;
  return {
    price,
    priceNote: note,
    turnaround: `About ${weeks}`,
    turnaroundNote: `The estimator's standard pace for this scope. Most Weblaud projects take ${TIMELINE.range}, and your proposal sets the dates.`,
    sentence: `Weblaud's estimator puts a typical first release at ${price} and about ${weeks}, and the fixed fee is agreed in writing before work starts.`,
    priceFaq: {
      question: `How much does ${answer.topic} cost with Weblaud?`,
      answer: `Plan for ${price} and about ${weeks} for ${answer.topic}. ${note} Weblaud agrees the fixed fee in writing before work starts.`,
    },
    range: { min: result.costMin, max: result.costMax, currency: "USD" },
  };
}

function productFacts(answer: BuyerAnswer): AnswerFacts {
  if (answer.pricing.kind !== "product") throw new Error("not a product answer");
  const { productSlug, note, turnaroundNote } = answer.pricing;
  const product = getProduct(productSlug);
  if (!product) throw new Error(`Answer ${answer.slug} names unknown product ${productSlug}`);
  const [entryPlan] = product.plans;
  const priceQuestion = `How much does ${product.name} cost?`;
  // The product page already publishes this answer; reuse it word for word.
  const published = product.faqs.find((faq) => faq.question === priceQuestion);
  return {
    price: product.fromPrice,
    priceNote: note,
    turnaround: product.trial,
    turnaroundNote,
    sentence: `${product.name} plans start at ${formatMoneyList(entryPlan.monthly)} a month plus one-time onboarding, with a ${product.trial}.`,
    priceFaq: published ?? {
      question: priceQuestion,
      answer: product.plans
        .map((plan) => `${plan.name} costs ${formatMoneyList(plan.monthly)} a month${plan.oneTime ? ` plus ${formatMoneyList(plan.oneTime)} one-time onboarding` : ""}.`)
        .join(" "),
    },
  };
}

/** A row in lists of answers: the /answers index, service pages, llms.txt. */
export interface AnswerCard {
  slug: string;
  path: string;
  question: string;
  persona: string;
  price: string;
  turnaround: string;
}

export function answerCard(answer: BuyerAnswer): AnswerCard {
  const facts = answerFacts(answer);
  return {
    slug: answer.slug,
    path: answerPath(answer.slug),
    question: answer.question,
    persona: personaText(answer),
    price: facts.price,
    turnaround: facts.turnaround,
  };
}

export const answersForServicePath = (path: string) => answers.filter((answer) => answer.servicePath === path);

export const answerCardsForServicePath = (path: string) => answersForServicePath(path).map(answerCard);

/** The USD planning range across a service page's estimate answers, for its Service schema. */
export function serviceRangeForPath(path: string) {
  const ranges = answersForServicePath(path)
    .map((answer) => answerFacts(answer).range)
    .filter((range) => range !== undefined);
  if (!ranges.length) return undefined;
  return {
    min: Math.min(...ranges.map((range) => range.min)),
    max: Math.max(...ranges.map((range) => range.max)),
    currency: "USD" as const,
  };
}

export interface AnswerGroup {
  offering: CoreOfferingInfo;
  cards: AnswerCard[];
}

export function answerGroups(): AnswerGroup[] {
  return CORE_OFFERINGS.map((offering) => ({
    offering,
    cards: answers.filter((answer) => answer.offering === offering.id).map(answerCard),
  })).filter((group) => group.cards.length > 0);
}

/** The call to action closing an answer. Relative hrefs are weblaud.com pages. */
export interface AnswerCta {
  heading: string;
  body: string;
  links: { label: string; href: string; external?: boolean }[];
}

function answerCta(answer: BuyerAnswer): AnswerCta {
  const bookCall = { label: `Book a ${DISCOVERY_CALL.label} call`, href: BOOKING_URL, external: true };
  const site = { label: "Explore weblaud.com", href: "/" };
  if (answer.pricing.kind === "product") {
    const product = getProduct(answer.pricing.productSlug);
    if (!product) throw new Error(`Answer ${answer.slug} names unknown product ${answer.pricing.productSlug}`);
    return {
      heading: `Try ${product.name}`,
      body: `Start the ${product.trial} on the ${product.name} site, or book a free ${DISCOVERY_CALL.label} call with Weblaud about a custom build.`,
      links: [
        { label: `Visit ${product.name}`, href: productOutboundUrl(product, "answer-cta"), external: true },
        bookCall,
        site,
      ],
    };
  }
  return {
    heading: "Get a written scope and fixed fee",
    body: `Book a free ${DISCOVERY_CALL.label} call or send your brief. Weblaud replies ${RESPONSE_TIME.reply} and sends a written proposal ${RESPONSE_TIME.proposal} of the call.`,
    links: [{ label: "Send your brief", href: "/contact" }, bookCall, site],
  };
}

/** Everything an answer page renders, as plain data a loader can return. */
export interface AnswerView {
  answer: BuyerAnswer;
  facts: AnswerFacts;
  /** The summary plus the price sentence: the quotable direct answer. */
  directAnswer: string;
  persona: string;
  /** The generated price question first, then the entry's own questions. */
  faqs: LandingFaq[];
  offering: CoreOfferingInfo;
  reviewer: BuyerAnswerReviewer & { profilePath?: string };
  related: AnswerCard[];
  cta: AnswerCta;
}

export function answerView(answer: BuyerAnswer, team: PublicTeamMember[] = []): AnswerView {
  const facts = answerFacts(answer);
  const credit = answer.reviewer ?? DEFAULT_REVIEWER;
  const member = matchTeamMember(credit.name, team, answerPath(answer.slug));
  const others = answers.filter((other) => other.slug !== answer.slug);
  const related = [
    ...others.filter((other) => other.offering === answer.offering),
    ...others.filter((other) => other.offering !== answer.offering),
  ].slice(0, 3);
  return {
    answer,
    facts,
    directAnswer: `${answer.summary} ${facts.sentence}`,
    persona: personaText(answer),
    faqs: [facts.priceFaq, ...answer.faqs],
    offering: coreOffering(answer.offering),
    reviewer: member
      ? { name: member.name, jobTitle: member.title, profilePath: profilePath(member) }
      : { ...credit },
    related: related.map(answerCard),
    cta: answerCta(answer),
  };
}

/** One row per answer for the price table on the pricing guide. */
export interface PriceRow {
  offering: string;
  release: string;
  scope: string;
  price: string;
  turnaround: string;
  path: string;
  range?: AnswerFacts["range"];
}

export function priceRows(): PriceRow[] {
  return answers.map((answer) => {
    const facts = answerFacts(answer);
    return {
      offering: coreOffering(answer.offering).label,
      release: capitalize(answer.topic),
      scope: answer.scope.summary,
      price: facts.price,
      turnaround: facts.turnaround,
      path: answerPath(answer.slug),
      ...(facts.range ? { range: facts.range } : {}),
    };
  });
}
