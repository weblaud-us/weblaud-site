/**
 * Names and paths of Weblaud's own products, for navigation (navbar, footer,
 * landing-page cross-links). Kept separate from the full catalog in
 * products.ts on purpose: the navbar and footer render on every page, and
 * importing the catalog there would ship every product's copy in the root
 * bundle. products.test.ts fails if this list and the catalog drift apart.
 */
import { AI_WORKFLOW_AUTOMATION_PATH, AI_VOICE_RECEPTIONISTS_PATH, DIGITAL_PARTNER_PATH } from "./landing/links";

export const PRODUCTS_PATH = "/products";

export const productPath = (slug: string) => `${PRODUCTS_PATH}/${slug}`;

export type ProductLink = {
  slug: string;
  name: string;
  tagline: string;
  /** Landing pages (/solutions/*) that should point to this product as
   *  proof: "we built this kind of system for ourselves". */
  relatedLandingPaths: string[];
};

export const PRODUCT_LINKS: ProductLink[] = [
  {
    slug: "laudline",
    name: "LaudLine",
    tagline: "AI receptionist for dental practices",
    relatedLandingPaths: [AI_VOICE_RECEPTIONISTS_PATH, "/solutions/ai-integration", "/solutions/realtime-infrastructure", "/solutions/saas-mvp", DIGITAL_PARTNER_PATH],
  },
  {
    slug: "laudeai",
    name: "LaudeAI",
    tagline: "AI employees that work in Bangla",
    relatedLandingPaths: [AI_WORKFLOW_AUTOMATION_PATH, "/solutions/ai-integration", "/solutions/saas-mvp", "/solutions/operations-software", DIGITAL_PARTNER_PATH],
  },
];

/** Children for the navbar "Products" dropdown. */
export function productNavLinks() {
  return [
    ...PRODUCT_LINKS.map((product) => ({
      name: product.name,
      href: productPath(product.slug),
      description: product.tagline,
    })),
    { name: "All products", href: PRODUCTS_PATH, description: "What we build and run ourselves" },
  ];
}

export function productsForLandingPath(path: string) {
  return PRODUCT_LINKS.filter((product) => product.relatedLandingPaths.includes(path));
}

const RELATED_SERVICE_LINKS = new Map([
  ["laudline", { to: AI_VOICE_RECEPTIONISTS_PATH, label: "Custom AI receptionists" }],
  ["laudeai", { to: AI_WORKFLOW_AUTOMATION_PATH, label: "AI workflow automation" }],
]);

/** The service page a product's "build something like this" block links to. */
export function relatedServiceFor(slug: string) {
  return RELATED_SERVICE_LINKS.get(slug) ?? { to: "/solutions/ai-integration", label: "AI integration services" };
}
