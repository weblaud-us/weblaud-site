import type { LoaderFunctionArgs } from "react-router";
import { publicSiteOrigin } from "~/lib/site-origin.server";
import { fetchOptional } from "~/lib/api.server";
import { loadPublicTeam } from "~/lib/team.server";
import { articleMarkdown, publicInsight, publicInsightIndex } from "~/lib/insights.server";
import { cachedText, TEXT_CACHE_TTL_MS } from "~/lib/text-cache.server";
import type { Insight } from "~/lib/types";
import type { BackendProject } from "~/lib/adapters/project.server";
import { isPublishedProject, toProject } from "~/lib/adapters/project.server";
import { COMPANY, COMPANY_ENTITY_STATEMENT, COMPANY_LOCATION_COPY, TIMELINE, WHITE_LABEL_PATH } from "~/lib/constants";
import { allLandingPages } from "~/data/landing";
import { CYBERSECURITY_QUOTE_PATH } from "~/data/landing/links";
import { formatMoneyList, productPath, products } from "~/data/products";
import { answers, answerView } from "~/data/answers";
import { answerDoc } from "~/lib/agent-view/docs.server";
import { renderMarkdown } from "~/lib/agent-view/doc";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const baseUrl = publicSiteOrigin(request.url);
  const content = await cachedText(`${baseUrl}:llms-full.txt`, TEXT_CACHE_TTL_MS, () => buildLlmsFullTxt(baseUrl));
  return new Response(content, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
};

async function buildLlmsFullTxt(baseUrl: string) {
  const [insights, backendProjects, team] = await Promise.all([
    fetchOptional<Insight[]>("/insights", []),
    fetchOptional<BackendProject[]>("/projects", []),
    loadPublicTeam(),
  ]);
  const projects = backendProjects.filter(isPublishedProject).map(toProject);
  const landingSummaries = allLandingPages.map((page) => {
    const summary = page.ragAnswer || page.subhead;
    return `${page.h1}\n${baseUrl}${page.path}\n${summary}`;
  }).join("\n\n");

  let content = `# Weblaud LLC - Complete RAG Context Knowledge Base
${COMPANY_ENTITY_STATEMENT}
Website: ${baseUrl}
Company and team: ${COMPANY_LOCATION_COPY}
GitHub: ${COMPANY.github}
Contact: ${COMPANY.email} | ${COMPANY.phone}
Model: Remote-first, serving clients worldwide.

==================================================
SOFTWARE, CYBERSECURITY AND AGENCY DELIVERY
==================================================
Weblaud builds AI workflows, receptionists, operations portals, and web and mobile apps. The project scope, timeline, and fixed fee are agreed before work starts. Typical software projects take ${TIMELINE.range}.
Cybersecurity reviews have a fixed fee for the agreed scope. Monthly support is quoted separately for recurring reviews, patch assistance and reporting. Request a security quote at ${baseUrl}${CYBERSECURITY_QUOTE_PATH}
Pricing guide and starting-scope example: ${baseUrl}/software-development-cost
Direct inquiries: ${baseUrl}/contact
Agency partners receive a private pilot scope and quote while leading client communication: ${baseUrl}${WHITE_LABEL_PATH}

${landingSummaries}

==================================================
SECTION 2: TECHNICAL INSIGHTS & ENGINEERING ARTICLES
==================================================

`;

  const published = publicInsightIndex(insights);
  insights.forEach((article) => {
    content += articleMarkdown(publicInsight(article, team, published), baseUrl);
    content += "\n--------------------------------------------------\n\n";
  });

  content += `==================================================\n`;
  content += `SECTION 3: CLIENT CASE STUDIES & ILLUSTRATIVE EXAMPLES\n`;
  content += `==================================================\n\n`;
  projects.forEach((project, idx) => {
    content += `### Project ${idx + 1}: ${project.title}\n`;
    content += `URL: ${baseUrl}/projects/${project.slug}\n`;
    content += `Tech Stack: ${project.techStack.join(", ")} | ${project.publicationStatus === "illustrative" ? "What we would measure" : "Client outcome"}: ${project.businessImpact}\n`;
    content += `${project.publicationLabel}: ${project.description}\n`;
    content += `Key Features:\n${project.features.map((f) => `- ${f}`).join("\n")}\n\n`;
    content += `--------------------------------------------------\n\n`;
  });

  content += `==================================================\n`;
  content += `SECTION 4: PRODUCTS WEBLAUD BUILDS AND OPERATES\n`;
  content += `==================================================\n\n`;

  products.forEach((product) => {
    content += `### ${product.name}: ${product.tagline}\n`;
    content += `URL: ${baseUrl}${productPath(product.slug)} | Live product: ${product.productUrl}\n`;
    content += `Made by: Weblaud LLC | Last updated: ${product.updatedAt}\n`;
    content += `Summary: ${product.answer}\n`;
    content += `Key facts:\n${product.atAGlance.map((f) => `- ${f.label}: ${f.value}`).join("\n")}\n`;
    content += `Problem: ${product.problem}\n`;
    content += `What it does:\n${product.whatWeBuilt.map((c) => `- ${c.title}: ${c.body}`).join("\n")}\n`;
    content += `Pricing (as listed on ${product.productUrl} on ${product.updatedAt}):\n`;
    content += product.plans
      .map(
        (plan) =>
          `- ${plan.name}: ${formatMoneyList(plan.monthly)} a month${plan.oneTime ? ` plus ${formatMoneyList(plan.oneTime)} one-time onboarding` : ""}. ${plan.includes.join(", ")}.`,
      )
      .join("\n");
    content += `\n${product.pricingNotes.map((n) => `- ${n}`).join("\n")}\n`;
    content += `Engineering:\n${product.engineering.map((c) => `- ${c.title}: ${c.body}`).join("\n")}\n`;
    content += `Capabilities & integrations: ${product.stack.join(", ")}\n`;
    content += `FAQ:\n${product.faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join("\n")}\n\n`;
    content += `--------------------------------------------------\n\n`;
  });

  content += `==================================================\n`;
  content += `SECTION 5: BUYER ANSWERS\n`;
  content += `==================================================\n`;
  content += `One buyer question per page. The same text as each page at ${baseUrl}/answers/<slug>, which is also available as Markdown at ${baseUrl}/answers/<slug>.md.\n\n`;

  answers.forEach((answer) => {
    const doc = answerDoc(answerView(answer, team), baseUrl);
    content += `${renderMarkdown(doc, { frontmatter: false })}\nCanonical page: ${doc.canonical}\n\n`;
    content += `--------------------------------------------------\n\n`;
  });

  return content;
}
