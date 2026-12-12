import { COMPANY } from "./constants";

/**
 * Shared JSON-LD and social-meta building blocks. Kept free of page data so
 * any route's meta() can use them without pulling copy into its client bundle.
 */

/** The Organization node the root layout declares; every page links to it by @id. */
export const ORGANIZATION_ID = `${COMPANY.url}/#organization`;
export const ORG_REF = { "@id": ORGANIZATION_ID };

/** The WebSite node the root layout declares. */
export const WEBSITE_ID = `${COMPANY.url}/#website`;
export const WEBSITE_REF = { "@id": WEBSITE_ID };

export type SocialMetaInput = { title: string; description: string; url: string; image: string; imageAlt: string };

export function socialMeta({ title, description, url, image, imageAlt }: SocialMetaInput) {
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: url },
    { property: "og:site_name", content: COMPANY.name },
    { property: "og:image", content: image },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: imageAlt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: COMPANY.twitterHandle },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: imageAlt },
    { tagName: "link", rel: "canonical", href: url },
  ];
}

export function breadcrumbList(id: string, items: { name: string; url: string }[]) {
  return {
    "@type": "BreadcrumbList",
    "@id": id,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function faqPage(id: string, faqs: { question: string; answer: string }[]) {
  return {
    "@type": "FAQPage",
    "@id": id,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

/**
 * `<link rel="alternate" type="text/markdown">` for pages that have a Markdown
 * view (lib/agent-view). Agents that read the HTML find the cheaper copy.
 */
export function markdownAlternate(pageUrl: string) {
  return { tagName: "link", rel: "alternate", type: "text/markdown", href: `${pageUrl}.md` };
}
