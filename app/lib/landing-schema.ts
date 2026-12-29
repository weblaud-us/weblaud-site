import { COMPANY } from "./constants";
import { ORGANIZATION_ID, ORG_REF, markdownAlternate } from "./schema-helpers";
import type { LandingPageConfig } from "./types";

/** Review date for catalog pages that don't set their own `updatedAt`. */
export const LANDING_UPDATED_AT = "2026-12-11";

export const landingUpdatedAt = (config: LandingPageConfig) => config.updatedAt ?? LANDING_UPDATED_AT;

/** The hero's two buttons, with the catalog's defaults. Shared by the page and its Markdown view. */
export function landingCtas(config: LandingPageConfig) {
  const primary = config.ctaLink ?? { label: "Tell us what you need", to: "/contact" };
  const secondary =
    config.secondaryCtaLink ??
    (primary.to === "/calculator"
      ? { label: "Tell us what you need", to: "/contact" }
      : { label: "Estimate your project cost", to: "/calculator" });
  return { primary, secondary };
}

type UsdRange = { min: number; max: number; currency: "USD" };

/** A priced row of the pricing guide's table (see data/answers priceRows). */
type PricedRow = { offering: string; release: string; scope: string; path: string; range?: UsdRange };

export interface LandingMetaExtras {
  /** Service + Offer JSON-LD with the planning range the page's buyer answers show. */
  serviceRange?: UsdRange;
  /** OfferCatalog JSON-LD for the price table on the pricing guide. */
  priceRows?: PricedRow[];
}

/**
 * Builds the full meta descriptor array (title, description, Open Graph, Twitter,
 * canonical, and Article + FAQPage + BreadcrumbList JSON-LD) for one intent
 * landing page. Centralised here so every page in the catalog gets identical,
 * valid, RAG-friendly markup instead of hand-rolled per-file schema.
 */
export function buildLandingMeta(config: LandingPageConfig, extras: LandingMetaExtras = {}) {
  const pageUrl = `${COMPANY.url}${config.path}`;
  const articleType = config.articleType ?? "TechArticle";
  const organization = { "@type": "Organization", "@id": ORGANIZATION_ID, name: COMPANY.name, url: COMPANY.url };

  return [
    { title: config.metaTitle },
    { name: "description", content: config.metaDescription },

    { property: "og:title", content: config.metaTitle },
    { property: "og:description", content: config.metaDescription },
    { property: "og:type", content: "article" },
    { property: "og:url", content: pageUrl },
    { property: "og:image", content: COMPANY.ogImage },
    { property: "article:modified_time", content: landingUpdatedAt(config) },

    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: config.metaTitle },
    { name: "twitter:description", content: config.metaDescription },
    { name: "twitter:image", content: COMPANY.ogImage },

    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": articleType,
        headline: config.metaTitle,
        description: config.metaDescription,
        url: pageUrl,
        mainEntityOfPage: pageUrl,
        dateModified: landingUpdatedAt(config),
        author: organization,
        publisher: { ...organization, logo: COMPANY.logo },
        articleBody: config.articleBody,
      },
    },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: config.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: COMPANY.url,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: config.breadcrumbName,
            item: pageUrl,
          },
        ],
      },
    },
    ...(extras.serviceRange || config.serviceOptions
      ? [{ "script:ld+json": serviceSchema(config, pageUrl, extras.serviceRange) }]
      : []),
    ...(extras.priceRows?.length ? [{ "script:ld+json": priceCatalogSchema(pageUrl, extras.priceRows) }] : []),
    { tagName: "link", rel: "canonical", href: pageUrl },
    markdownAlternate(pageUrl),
  ];
}

function priceSpecification(range: UsdRange) {
  return {
    "@type": "PriceSpecification",
    minPrice: range.min,
    maxPrice: range.max,
    priceCurrency: range.currency,
  };
}

function serviceSchema(config: LandingPageConfig, pageUrl: string, range?: UsdRange) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: config.serviceOptions ? config.breadcrumbName : config.h1,
    serviceType: config.breadcrumbName,
    description: config.articleBody,
    url: pageUrl,
    provider: ORG_REF,
    areaServed: COMPANY.areaServed,
    ...(range && {
      offers: {
        "@type": "Offer",
        url: pageUrl,
        priceCurrency: range.currency,
        priceSpecification: priceSpecification(range),
        seller: ORG_REF,
      },
    }),
  };
}

function priceCatalogSchema(pageUrl: string, rows: PricedRow[]) {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    "@id": `${pageUrl}#prices`,
    name: "Typical prices for Weblaud's core services",
    itemListElement: rows.map((row) => ({
      "@type": "Offer",
      name: row.release,
      description: row.scope,
      category: row.offering,
      url: `${COMPANY.url}${row.path}`,
      seller: ORG_REF,
      ...(row.range ? { priceCurrency: row.range.currency, priceSpecification: priceSpecification(row.range) } : {}),
    })),
  };
}
