import { COMPANY, COMPANY_ENTITY_STATEMENT, COMPANY_LOCATION_COPY } from "./constants";
import { ORGANIZATION_ID, ORG_REF, WEBSITE_ID } from "./schema-helpers";
import { CORE_OFFERINGS } from "~/data/offerings";

/**
 * The site-wide JSON-LD the root layout renders on every page: the
 * Organization (product, answer and landing pages reference its @id) and the
 * WebSite, so assistants resolve "Weblaud", "Weblaud LLC" and "WEBLAUD" to one
 * entity. The offer catalog lists Weblaud's core offerings.
 */
export function buildSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: COMPANY.name,
        legalName: COMPANY.legalName,
        alternateName: ["Weblaud", "WEBLAUD"],
        url: COMPANY.url,
        logo: COMPANY.logo,
        image: COMPANY.ogImage,
        description: `${COMPANY_ENTITY_STATEMENT} ${COMPANY_LOCATION_COPY}`,
        knowsAbout: [
          "AI voice receptionists",
          "AI workflow automation",
          "Custom web engineering",
          "SaaS MVP development",
          "Operations software and portals",
          "Mobile application development",
          "AI integration and LLM applications",
          "Cloud infrastructure and DevOps",
          "Cybersecurity for web applications, APIs and cloud infrastructure",
        ],
        sameAs: COMPANY.sameAs,
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: COMPANY.phone,
            contactType: "customer service",
            email: COMPANY.email,
            availableLanguage: ["English"],
          },
        ],
        areaServed: COMPANY.areaServed,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Weblaud core services",
          itemListElement: CORE_OFFERINGS.map((offering) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: offering.label,
              description: offering.summary,
              url: `${COMPANY.url}${offering.path}`,
              provider: ORG_REF,
            },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: COMPANY.url,
        name: "Weblaud",
        alternateName: ["Weblaud LLC", "WEBLAUD"],
        description: COMPANY_ENTITY_STATEMENT,
        inLanguage: "en",
        publisher: ORG_REF,
      },
    ],
  };
}
