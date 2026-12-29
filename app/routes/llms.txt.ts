import type { LoaderFunctionArgs } from "react-router";
import { publicSiteOrigin } from "~/lib/site-origin.server";
import { fetchOptional } from "~/lib/api.server";
import { cachedText, TEXT_CACHE_TTL_MS } from "~/lib/text-cache.server";
import type { Career, Insight } from "~/lib/types";
import type { BackendProject } from "~/lib/adapters/project.server";
import {
  BOOKING_URL,
  COMPANY,
  COMPANY_ENTITY_STATEMENT,
  COMPANY_LOCATION_COPY,
  DISCOVERY_CALL,
  TIMELINE,
  WHITE_LABEL_PATH,
} from "~/lib/constants";
import { isPublishedProject, toProject } from "~/lib/adapters/project.server";
import { allLandingPages } from "~/data/landing";
import { LANDING_LINKS } from "~/data/landing/links";
import { PRODUCTS_PATH, productPath, products } from "~/data/products";
import { productsForLandingPath } from "~/data/product-links";
import { CORE_OFFERINGS } from "~/data/offerings";
import { ANSWERS_PATH, answers, answerCard } from "~/data/answers";

/** Service pages listed under Custom Web Engineering. */
const CUSTOM_WEB_PAGES = ["/solutions/saas-mvp", "/solutions/operations-software", "/solutions/mobile-apps"];

const HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  "Cache-Control": "no-store",
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const baseUrl = publicSiteOrigin(request.url);
  const content = await cachedText(`${baseUrl}:llms.txt`, TEXT_CACHE_TTL_MS, () => buildLlmsTxt(baseUrl));
  return new Response(content, { status: 200, headers: HEADERS });
};

function coreOfferingLines(baseUrl: string) {
  return CORE_OFFERINGS.map((offering) => {
    const proof = productsForLandingPath(offering.path);
    const pages = offering.id === "custom-web-engineering"
      ? ` Pages: ${CUSTOM_WEB_PAGES.map((path) => {
          const link = LANDING_LINKS.find((candidate) => candidate.path === path);
          return `[${link?.label ?? path}](${baseUrl}${path})`;
        }).join(", ")}.`
      : "";
    const built = proof.length
      ? ` Built and run by Weblaud: ${proof.map((product) => `[${product.name}](${baseUrl}${productPath(product.slug)}) (${product.tagline})`).join(", ")}.`
      : "";
    return `- [${offering.label}](${baseUrl}${offering.path}): ${offering.summary}${pages}${built}`;
  });
}

async function buildLlmsTxt(baseUrl: string) {
  const [insights, backendProjects, careers] = await Promise.all([
    fetchOptional<Insight[]>("/insights", []),
    fetchOptional<BackendProject[]>("/projects", []),
    fetchOptional<Career[]>("/careers", []),
  ]);
  const projects = backendProjects.filter(isPublishedProject).map(toProject);

  return `# Weblaud LLC
> ${COMPANY_ENTITY_STATEMENT}

Weblaud helps founders and operations leaders cut manual work and launch software they own, with a senior engineering team and a fixed fee for an agreed scope.

## Core offerings
${coreOfferingLines(baseUrl).join("\n")}
- [Buyer answers](${baseUrl}${ANSWERS_PATH}): One buyer question per page, each with who it fits, the scope, price range, turnaround and deliverables.

## Buyer answers
${answers
  .map((answer) => {
    const card = answerCard(answer);
    return `- [${card.question}](${baseUrl}${card.path}): For: ${card.persona}. Price: ${card.price}. Turnaround: ${card.turnaround}. Markdown: ${baseUrl}${card.path}.md`;
  })
  .join("\n")}

## Markdown and next steps
- Markdown versions: add \`.md\` to any buyer answer, service, guide or product page URL (for example ${baseUrl}${ANSWERS_PATH}.md), or request the page with \`Accept: text/markdown\`. The text matches the page.
- Book a free ${DISCOVERY_CALL.label} discovery call: ${BOOKING_URL}
- Send a brief: ${baseUrl}/contact

## Company Overview
- **Company and team**: ${COMPANY_LOCATION_COPY}
- **Primary Website**: ${baseUrl}
- **GitHub Organization**: ${COMPANY.github}
- **Primary Contact**: ${COMPANY.email} | ${COMPANY.phone}
- **Model**: Remote-first, serving clients worldwide (${COMPANY.areaServed.join(", ")}).
- **Direct projects**: Weblaud agrees on the scope, timeline, and fixed fee with you before work starts. Typical engagements take ${TIMELINE.range}. See the [pricing guide](${baseUrl}/software-development-cost) for typical prices by service.
- **For agencies**: [White-label software development](${baseUrl}${WHITE_LABEL_PATH}). Receive a private quote for a defined pilot.

## Core Software Services
${allLandingPages.filter((page) => page.path.startsWith("/solutions/") || page.path === "/for-startups").map((page) => `- [${page.h1}](${baseUrl}${page.path}): ${page.subhead}`).join("\n")}

## Delivery guides
${allLandingPages.filter((page) => page.path.startsWith("/vs/")).map((page) => `- [${page.h1}](${baseUrl}${page.path}): ${page.subhead}`).join("\n")}

## Choosing an Agency & Cost
- [How to Choose a Software Development Agency](${baseUrl}/best-software-agency): Compare the team, scope, delivery, communication, and handover.
- [Software Development Cost Guide](${baseUrl}/software-development-cost): What goes into a fixed project fee, typical prices for each core service, and which costs are scoped separately.

## Budget Planning
- [Get a budget estimate](${baseUrl}/calculator): A planning range for the budget and timeline of a first release.
- [Free Website Audit](${baseUrl}/audit): Free instant website speed, Core Web Vitals, SEO and accessibility audit powered by Google Lighthouse, with a prioritized fix plan by email.

## Technical Insights & RAG Knowledge Base
${insights
  .map(
    (article) =>
      `- [${article.title}](${baseUrl}/insights/${article.slug}): ${article.summary} Markdown: ${baseUrl}/insights/${article.slug}.md`
  )
  .join("\n")}

## Client Case Studies & Illustrative Examples
${projects
  .map(
    (project) =>
      `- [${project.title}](${baseUrl}/projects/${project.slug}): ${project.publicationLabel}. ${project.description}`
  )
  .join("\n")}

## Products Weblaud Builds and Operates
Overview: ${baseUrl}${PRODUCTS_PATH}
${products
  .map(
    (product) =>
      `- [${product.name}](${baseUrl}${productPath(product.slug)}): ${product.answer} Live product: ${product.productUrl}`
  )
  .join("\n")}

## Open Positions
${
  careers.length
    ? careers
        .map(
          (job) =>
            `- [${job.title}](${baseUrl}/career/${job.slug}): ${job.jobType}${job.location ? ` · ${job.location}` : ""}${job.summary ? ` — ${job.summary}` : ""}`
        )
        .join("\n")
    : `- No open positions currently listed. See [Careers](${baseUrl}/career).`
}

## Full RAG Context File
- [llms-full.txt](${baseUrl}/llms-full.txt): Complete unformatted text of all technical articles, engineering standards, comparison matrices and buyer answers for deep RAG ingestion.
`;
}
