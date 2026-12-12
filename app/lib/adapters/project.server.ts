import type { Project } from "~/lib/types";

export interface BackendProject {
  _id: string;
  publicationStatus?: string;
  slug: string;
  name: string;
  description: string;
  featureList: string[];
  coverImage: string;
  coverImageAlt: string;
  problem: string;
  solution: string;
  techStack: string[];
  businessImpact: string;
  detailImages?: string[];
  createdAt?: string;
  updatedAt?: string;
}

const publicationLabels = {
  verified: "Verified client work",
  illustrative: "Illustrative architecture",
  draft: "Project overview",
} as const;

export function isPublishedProject(
  project: BackendProject,
): project is BackendProject & { publicationStatus: "verified" | "illustrative" } {
  return project.publicationStatus === "verified" || project.publicationStatus === "illustrative";
}

export function toProject(doc: BackendProject): Project {
  const publicationStatus = isPublishedProject(doc) ? doc.publicationStatus : "draft";

  return {
    id: doc._id,
    publicationStatus,
    publicationLabel: publicationLabels[publicationStatus],
    slug: doc.slug,
    title: doc.name,
    description: doc.description,
    features: doc.featureList ?? [],
    image: doc.coverImage,
    imageAlt: doc.coverImageAlt || doc.name,
    problem: doc.problem,
    solution: doc.solution,
    techStack: doc.techStack ?? [],
    businessImpact: doc.businessImpact,
    detailImages: doc.detailImages ?? [],
  };
}
