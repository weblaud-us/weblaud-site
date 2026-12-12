import { COMPANY } from "./constants";
import { ORGANIZATION_ID, breadcrumbList, faqPage, markdownAlternate, socialMeta } from "./schema-helpers";
import {
  CURRENCY_REGION,
  PRODUCTS_INDEX_FAQS,
  PRODUCTS_PATH,
  PRODUCTS_UPDATED_AT,
  productPath,
  type Product,
} from "~/data/products";

/**
 * Meta + JSON-LD for the /products pages.
 *
 * Everything is emitted as one connected @graph per page: WebPage →
 * mainEntity SoftwareApplication → creator Organization (the same @id the
 * root layout declares). Answer engines and LLM crawlers resolve entities
 * through those @id links, so "LaudLine" is unambiguously Weblaud's product.
 */

export { ORGANIZATION_ID };
const ORG_REF = { "@id": ORGANIZATION_ID };

export const productOgImage = (slug: string) => `${COMPANY.url}/og/products/${slug}.png`;
const INDEX_OG_IMAGE = productOgImage("index");

const INDEX_TITLE = "Our Products: AI SaaS Built and Run by Weblaud LLC";
const INDEX_DESCRIPTION =
  "AI products Weblaud LLC builds and operates itself: LaudLine, a voice AI receptionist for dental practices, and LaudeAI, AI employees that work in Bangla.";

const pageUrlFor = (product: Product) => `${COMPANY.url}${productPath(product.slug)}`;
export const softwareIdFor = (product: Product) => `${pageUrlFor(product)}#software`;

function offersFor(product: Product) {
  return product.plans.flatMap((plan) =>
    plan.monthly.map((price, i) => {
      const setup = plan.oneTime?.[i];
      return {
        "@type": "Offer",
        name: `${product.name} ${plan.name}`,
        description: plan.summary,
        category: "Subscription",
        price: price.amount,
        priceCurrency: price.currency,
        eligibleRegion: { "@type": "Country", name: CURRENCY_REGION[price.currency] },
        priceSpecification: [
          {
            "@type": "UnitPriceSpecification",
            price: price.amount,
            priceCurrency: price.currency,
            unitCode: "MON",
            referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" },
          },
          ...(setup
            ? [
                {
                  "@type": "PriceSpecification",
                  name: "One-time onboarding fee",
                  price: setup.amount,
                  priceCurrency: setup.currency,
                },
              ]
            : []),
        ],
        url: product.productUrl,
        seller: ORG_REF,
      };
    }),
  );
}

function softwareApplication(product: Product) {
  return {
    "@type": "SoftwareApplication",
    "@id": softwareIdFor(product),
    name: product.name,
    alternateName: `${product.name} by Weblaud`,
    description: product.answer,
    disambiguatingDescription: product.tagline,
    url: product.productUrl,
    sameAs: [product.productUrl],
    mainEntityOfPage: pageUrlFor(product),
    image: productOgImage(product.slug),
    applicationCategory: product.appCategory,
    applicationSubCategory: product.appSubCategory,
    operatingSystem: "Web",
    inLanguage: product.inLanguage,
    areaServed: product.areaServed.map((code) => ({ "@type": "Country", name: code })),
    audience: { "@type": "BusinessAudience", audienceType: product.audience },
    featureList: product.whatWeBuilt.map((feature) => feature.title),
    dateModified: product.updatedAt,
    creator: ORG_REF,
    publisher: ORG_REF,
    provider: ORG_REF,
    offers: offersFor(product),
  };
}

export function buildProductsIndexMeta(products: Product[]) {
  const url = `${COMPANY.url}${PRODUCTS_PATH}`;
  return [
    ...socialMeta({
      title: INDEX_TITLE,
      description: INDEX_DESCRIPTION,
      url,
      image: INDEX_OG_IMAGE,
      imageAlt: `AI products built and run by Weblaud: ${products.map((p) => p.name).join(" and ")}`,
    }),
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "CollectionPage",
            "@id": `${url}#webpage`,
            url,
            name: INDEX_TITLE,
            description: INDEX_DESCRIPTION,
            inLanguage: "en",
            dateModified: PRODUCTS_UPDATED_AT,
            publisher: ORG_REF,
            about: ORG_REF,
            mainEntity: { "@id": `${url}#list` },
            breadcrumb: { "@id": `${url}#breadcrumb` },
            speakable: { "@type": "SpeakableSpecification", cssSelector: ["[data-speakable]"] },
          },
          {
            "@type": "ItemList",
            "@id": `${url}#list`,
            name: "Products built and run by Weblaud LLC",
            numberOfItems: products.length,
            itemListElement: products.map((product, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: pageUrlFor(product),
              item: softwareApplication(product),
            })),
          },
          faqPage(`${url}#faq`, PRODUCTS_INDEX_FAQS),
          breadcrumbList(`${url}#breadcrumb`, [
            { name: "Home", url: COMPANY.url },
            { name: "Products", url },
          ]),
        ],
      },
    },
  ];
}

export function buildProductMeta(product: Product) {
  const url = pageUrlFor(product);
  return [
    ...socialMeta({
      title: product.metaTitle,
      description: product.metaDescription,
      url,
      image: productOgImage(product.slug),
      imageAlt: `${product.name}: ${product.tagline}. Built and run by Weblaud.`,
    }),
    markdownAlternate(url),
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": ["WebPage", "ItemPage"],
            "@id": `${url}#webpage`,
            url,
            name: product.metaTitle,
            description: product.metaDescription,
            inLanguage: "en",
            dateModified: product.updatedAt,
            primaryImageOfPage: { "@type": "ImageObject", url: productOgImage(product.slug), width: 1200, height: 630 },
            publisher: ORG_REF,
            about: { "@id": softwareIdFor(product) },
            mainEntity: { "@id": softwareIdFor(product) },
            breadcrumb: { "@id": `${url}#breadcrumb` },
            speakable: { "@type": "SpeakableSpecification", cssSelector: ["[data-speakable]"] },
          },
          softwareApplication(product),
          faqPage(`${url}#faq`, product.faqs),
          breadcrumbList(`${url}#breadcrumb`, [
            { name: "Home", url: COMPANY.url },
            { name: "Products", url: `${COMPANY.url}${PRODUCTS_PATH}` },
            { name: product.name, url },
          ]),
        ],
      },
    },
  ];
}
