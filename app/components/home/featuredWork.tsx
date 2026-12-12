import { Link } from "react-router";
import { ArrowRight, Layers } from "lucide-react";
import { OwnedProductCards } from "~/components/products/ProductCard";
import { ProjectCard } from "~/components/ui/project-card";
import SectionBadge from "~/components/ui/section-badge";
import type { Project } from "~/lib/types";

interface FeaturedWorkProps {
  projects: Project[];
}

export default function FeaturedWork({ projects }: FeaturedWorkProps) {
  const caseStudies = projects.filter((project) => project.publicationStatus === "verified");

  const hasCaseStudies = caseStudies.length > 0;

  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-24 bg-black px-4 py-14 sm:px-6 sm:py-16 md:py-20 lg:px-8 xl:px-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end md:mb-10">
          <div>
            <SectionBadge icon={<Layers className="size-3.5" aria-hidden="true" />} text="Featured work" color="#0a84ff" className="mb-4" />
            <h2 id="work-title" className="text-balance font-barlow text-2xl font-bold tracking-tight text-white md:text-4xl">
              {hasCaseStudies ? "Client case studies" : "See the AI products we build and run"}
            </h2>
          </div>
          <Link
            to={hasCaseStudies ? "/projects#client-case-studies" : "/products"}
            className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 font-barlow text-sm font-semibold text-primary transition-colors hover:text-blue-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            {hasCaseStudies ? "See all client case studies" : "Explore our products"}
            <ArrowRight
              className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
          </Link>
        </div>

        {hasCaseStudies && (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
              {caseStudies.map((project) => (
                <ProjectCard
                  key={project.id}
                  publicationLabel={project.publicationLabel}
                  title={project.title}
                  description={project.businessImpact || project.description}
                  features={project.features}
                  image={project.image}
                  imageAlt={project.imageAlt}
                  href={`/projects/${project.slug}`}
                />
              ))}
            </div>
            <h3 className="mb-5 mt-12 font-barlow text-xl font-bold tracking-tight text-white md:text-2xl">See the AI products we build and run</h3>
          </>
        )}
        <OwnedProductCards />
      </div>
    </section>
  );
}
