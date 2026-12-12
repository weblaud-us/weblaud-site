import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import type { Route } from "./+types/projects";
import BannerOurProjects from "~/components/projects/bannerOurProjects";
import OurCaseStudies from "~/components/projects/ourCaseStudies";
import { OwnedProductCards } from "~/components/products/ProductCard";
import Discuss from "~/components/aboutUs/discuss";
import { productPath, products } from "~/data/products";
import { fetchOptional, resolveMediaUrl } from "~/lib/api.server";
import { optimizeMediaUrl } from "~/lib/media";
import { isPublishedProject, toProject, type BackendProject } from "~/lib/adapters/project.server";

export async function loader() {
  const backendProjects = await fetchOptional<BackendProject[]>("/projects", []);
  const projects = backendProjects
    .filter(isPublishedProject)
    .map(toProject)
    // Card images render ~400 px wide.
    .map((p) => ({ ...p, image: optimizeMediaUrl(resolveMediaUrl(p.image), 800) }));
  return { projects };
}

export function headers() {
  return {
    "Cache-Control": "public, max-age=300, s-maxage=3600",
  };
}

export function meta({ data }: Route.MetaArgs) {
  const projects = data?.projects ?? [];
  const productsOnly = projects.length === 0;
  const title = productsOnly
    ? "Software We Build and Run | Weblaud"
    : "Software Projects and Design Examples | Weblaud";
  const description = productsOnly
    ? "See how Weblaud’s own AI products handle missed calls, book appointments, and route customer requests for approval."
    : "Explore Weblaud’s software projects and illustrative designs for workflow automation, operations software, SaaS and mobile apps.";
  const items = productsOnly
    ? products.map((product) => ({ name: product.name, description: product.summary, path: productPath(product.slug) }))
    : projects.map((project) => ({
      name: `${project.title} | ${project.publicationLabel}`,
      description: project.description,
      path: `/projects/${project.slug}`,
    }));

  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: "https://weblaud.com/projects" },
    { property: "og:image", content: "https://weblaud.com/og-image.jpg" },
    { property: "og:image:alt", content: "Weblaud software portfolio" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: "https://weblaud.com/og-image.jpg" },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: title,
        description,
        url: "https://weblaud.com/projects",
        isPartOf: {
          "@type": "WebSite",
          name: "Weblaud LLC",
          url: "https://weblaud.com",
        },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: items.length,
          itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            description: item.description,
            url: `https://weblaud.com${item.path}`,
          })),
        },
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
            item: "https://weblaud.com",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Projects",
            item: "https://weblaud.com/projects",
          },
        ],
      },
    },
    { tagName: "link", rel: "canonical", href: "https://weblaud.com/projects" },
  ];
}

const Projects = ({ loaderData }: Route.ComponentProps) => {
  const caseStudies = loaderData.projects.filter((project) => project.publicationStatus === "verified");
  const examples = loaderData.projects.filter((project) => project.publicationStatus === "illustrative");
  const productsOnly = caseStudies.length === 0 && examples.length === 0;

  return (
    <div>
      <BannerOurProjects productsOnly={productsOnly} />
      <OurCaseStudies
        id="client-case-studies"
        title="Client case studies"
        badge="Delivery"
        description="See the problem, what we delivered, and the results the client agreed to share."
        projects={caseStudies}
      />
      <OurCaseStudies
        id="architecture-examples"
        title="Illustrative architecture examples"
        badge="Architecture"
        description="These examples show how we would design a system and what we would measure in a pilot."
        projects={examples}
      />
      <section id="built-products" aria-labelledby="portfolio-products-title" className="scroll-mt-28 bg-black px-4 py-8 sm:px-6 lg:px-8 xl:px-10">
        {productsOnly ? (
          <div className="mx-auto max-w-7xl">
            <h2 id="portfolio-products-title" className="mb-5 font-barlow text-2xl font-bold text-white sm:text-3xl">Products we build and operate</h2>
            <OwnedProductCards />
          </div>
        ) : (
          <div className="mx-auto flex max-w-7xl flex-col gap-4 rounded-2xl border border-primary/25 bg-card-bg p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 id="portfolio-products-title" className="font-barlow text-xl font-bold text-white sm:text-2xl">Products we build and operate</h2>
              <p className="mt-1 font-barlow text-sm text-gray-400 sm:text-base">See our own call and approval workflows in action.</p>
            </div>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              <Link className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 font-barlow text-sm font-semibold text-white hover:border-primary/40" to="/products/laudline">LaudLine <ArrowRight className="size-4 text-primary" aria-hidden="true" /></Link>
              <Link className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 font-barlow text-sm font-semibold text-white hover:border-primary/40" to="/products/laudeai">LaudeAI <ArrowRight className="size-4 text-primary" aria-hidden="true" /></Link>
            </div>
          </div>
        )}
      </section>
      <Discuss />
    </div>
  );
};

export default Projects;
