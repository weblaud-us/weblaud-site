import { COMPANY } from "./constants";
import { profileIdentity } from "./team-attribution";
import {
  ORG_REF,
  WEBSITE_REF,
  breadcrumbList,
  faqPage,
  markdownAlternate,
  socialMeta,
} from "./schema-helpers";
import type { AnswerGroup, AnswerView } from "~/data/answers";
import { ANSWERS_PATH, answerPath } from "~/data/answers/paths";
import { ANSWERS_INDEX_COPY } from "~/data/answers/page-copy";

/**
 * Meta + JSON-LD for /answers and /answers/:slug: one connected @graph per
 * page (WebPage, FAQPage, Service, BreadcrumbList) linked to the root
 * layout's Organization and WebSite nodes. Every Q&A in the FAQPage is
 * visible on the page, and the primary answer is the direct-answer box word
 * for word.
 */

const ANSWERS_URL = `${COMPANY.url}${ANSWERS_PATH}`;

export function buildAnswerMeta(view: AnswerView) {
  const { answer, facts, reviewer, offering } = view;
  const url = `${COMPANY.url}${answerPath(answer.slug)}`;
  const audience = { "@type": "BusinessAudience", audienceType: view.persona };

  const service: Record<string, unknown> = {
    "@type": "Service",
    "@id": `${url}#service`,
    name: answer.topic.charAt(0).toUpperCase() + answer.topic.slice(1),
    serviceType: offering.label,
    description: answer.summary,
    url,
    provider: ORG_REF,
    areaServed: COMPANY.areaServed,
    audience,
  };
  if (facts.range) {
    service.offers = {
      "@type": "Offer",
      url,
      priceCurrency: facts.range.currency,
      description: facts.priceNote,
      priceSpecification: {
        "@type": "PriceSpecification",
        minPrice: facts.range.min,
        maxPrice: facts.range.max,
        priceCurrency: facts.range.currency,
      },
      seller: ORG_REF,
    };
  }
  if (answer.pricing.kind === "product") {
    // The product page declares the SoftwareApplication and its priced offers.
    service.isRelatedTo = { "@id": `${COMPANY.url}/products/${answer.pricing.productSlug}#software` };
  }

  return [
    ...socialMeta({
      title: answer.metaTitle,
      description: answer.metaDescription,
      url,
      image: COMPANY.ogImage,
      imageAlt: answer.headline,
    }),
    { property: "article:modified_time", content: answer.updatedAt },
    markdownAlternate(url),
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebPage",
            "@id": `${url}#webpage`,
            url,
            name: answer.metaTitle,
            headline: answer.headline,
            description: answer.metaDescription,
            inLanguage: "en",
            isPartOf: WEBSITE_REF,
            publisher: ORG_REF,
            about: { "@id": `${url}#service` },
            mainEntity: { "@id": `${url}#faq` },
            audience,
            dateModified: answer.updatedAt,
            lastReviewed: answer.updatedAt,
            reviewedBy: {
              "@type": "Person",
              ...profileIdentity(reviewer.profilePath),
              name: reviewer.name,
              jobTitle: reviewer.jobTitle,
              worksFor: ORG_REF,
            },
            breadcrumb: { "@id": `${url}#breadcrumb` },
            speakable: { "@type": "SpeakableSpecification", cssSelector: ["[data-speakable]"] },
          },
          faqPage(`${url}#faq`, [{ question: answer.question, answer: view.directAnswer }, ...view.faqs]),
          service,
          breadcrumbList(`${url}#breadcrumb`, [
            { name: "Home", url: COMPANY.url },
            { name: ANSWERS_INDEX_COPY.breadcrumbName, url: ANSWERS_URL },
            { name: answer.question, url },
          ]),
        ],
      },
    },
  ];
}

export function buildAnswersIndexMeta(groups: AnswerGroup[], updatedAt: string) {
  const cards = groups.flatMap((group) => group.cards);
  return [
    ...socialMeta({
      title: ANSWERS_INDEX_COPY.metaTitle,
      description: ANSWERS_INDEX_COPY.metaDescription,
      url: ANSWERS_URL,
      image: COMPANY.ogImage,
      imageAlt: ANSWERS_INDEX_COPY.h1,
    }),
    markdownAlternate(ANSWERS_URL),
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "CollectionPage",
            "@id": `${ANSWERS_URL}#webpage`,
            url: ANSWERS_URL,
            name: ANSWERS_INDEX_COPY.metaTitle,
            description: ANSWERS_INDEX_COPY.metaDescription,
            inLanguage: "en",
            isPartOf: WEBSITE_REF,
            publisher: ORG_REF,
            about: ORG_REF,
            dateModified: updatedAt,
            mainEntity: { "@id": `${ANSWERS_URL}#list` },
            breadcrumb: { "@id": `${ANSWERS_URL}#breadcrumb` },
          },
          {
            "@type": "ItemList",
            "@id": `${ANSWERS_URL}#list`,
            name: "Buyer answers from Weblaud LLC",
            numberOfItems: cards.length,
            itemListElement: cards.map((card, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: `${COMPANY.url}${card.path}`,
              name: card.question,
            })),
          },
          breadcrumbList(`${ANSWERS_URL}#breadcrumb`, [
            { name: "Home", url: COMPANY.url },
            { name: ANSWERS_INDEX_COPY.breadcrumbName, url: ANSWERS_URL },
          ]),
        ],
      },
    },
  ];
}
