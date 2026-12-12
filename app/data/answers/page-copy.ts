/**
 * Fixed copy for the /answers pages. The page components and the Markdown
 * views (lib/agent-view) both read it, so the two can't drift apart.
 */
export const ANSWERS_INDEX_COPY = {
  eyebrow: "Buyer answers",
  h1: "What Weblaud builds, who it's for and what it costs",
  intro:
    "Each answer takes one buyer question and covers who it fits, what's in scope, the price range, the turnaround and the deliverables.",
  metaTitle: "Buyer Answers: Scope, Price and Timelines | Weblaud",
  metaDescription:
    "Direct answers to buyer questions about Weblaud's AI receptionists, AI workflow automation and custom software: who each fits, scope, price and timeline.",
  breadcrumbName: "Buyer answers",
} as const;

/** The block service pages show above their FAQ, linking to their answers. */
export const BUYER_QUESTIONS_COPY = {
  heading: "Buyer questions",
  intro: "Direct answers on who it fits, what's in scope, the price range and the turnaround.",
  all: "All buyer answers",
} as const;

/** The price table on the pricing guide (/software-development-cost). */
export const PRICE_TABLE_COPY = {
  heading: "Typical prices for Weblaud's core services",
  intro:
    "Ranges come from Weblaud's project estimator at the standard pace, and product rows show published plans. Your written quote replaces them.",
  columns: ["Service", "First release", "Scope", "Price", "Timeline"],
} as const;

export const ANSWER_LABELS = {
  eyebrow: "Buyer answer",
  directAnswer: "The short answer",
  atAGlance: "At a glance",
  price: "Price",
  turnaround: "Turnaround",
  scope: "Scope",
  how: "Here is how",
  included: "Included",
  excluded: "Not included",
  deliverables: "What you get",
  faqs: "Questions buyers ask",
  proof: "Built and run by Weblaud",
  related: "Related answers",
  reviewedBy: "Reviewed by",
  lastReviewed: "Last reviewed",
} as const;
