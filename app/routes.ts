import { type RouteConfig, index, route } from "@react-router/dev/routes";
import { WHITE_LABEL_PATH } from "./lib/constants";

export default [
  index("routes/home.tsx"),
  route("aboutus", "routes/aboutus.tsx"),
  route("team", "routes/team.tsx"),
  route("team/:slug", "routes/team.$slug.tsx"),
  route("services", "routes/services.tsx"),
  route("projects", "routes/projects.tsx"),
  route("projects/:slug", "routes/projects.$slug.tsx"),
  route("clients", "routes/clients.tsx"),
  // Products Weblaud builds and runs. Data-driven from app/data/products.ts.
  route("products", "routes/products.tsx"),
  route("products/:slug", "routes/products.$slug.tsx"),
  route("calculator", "routes/calculator.tsx"),
  // Free website audit (lead magnet). The status route is a loader-only
  // resource route the page polls while Google runs Lighthouse.
  route("audit", "routes/audit.tsx"),
  route("audit/status/:id", "routes/audit.status.$id.ts"),
  route("insights", "routes/insights.tsx"),
  route("insights/:slug", "routes/insights.$slug.tsx"),
  route("career", "routes/career.tsx"),
  route("career/:slug", "routes/career.$slug.tsx"),
  route("career/:slug/apply", "routes/career.$slug.apply.tsx"),
  // Intent landing pages (GEO content system). The /vs/* and /solutions/* groups
  // are data-driven: one dynamic route each, backed by the app/data/landing
  // catalog. Standalone hub/guide/segment pages get their own route files.
  route("vs/:slug", "routes/vs.$slug.tsx"),
  route("solutions/:slug", "routes/solutions.$slug.tsx"),
  route("best-software-agency", "routes/best-software-agency.tsx"),
  route("software-development-cost", "routes/software-development-cost.tsx"),
  route("for-startups", "routes/for-startups.tsx"),
  // Buyer answers (one question per page, for answer engines). Data-driven
  // from app/data/answers; see its README.md.
  route("answers", "routes/answers.tsx"),
  route("answers/:slug", "routes/answers.$slug.tsx"),
  route(WHITE_LABEL_PATH, "routes/white-label-development.tsx"),
  route("contact", "routes/contactUs.tsx"),
  route("privacy-policy", "routes/privacy-policy.tsx"),
  route("terms-of-service", "routes/terms-of-service.tsx"),
  route("robots.txt", "routes/robots.txt.ts"),
  route("sitemap.xml", "routes/sitemap.xml.ts"),
  route("llms.txt", "routes/llms.txt.ts"),
  route("llms-full.txt", "routes/llms-full.txt.ts"),

  // The admin panel (/cpadmin), the client portal (/portal) and the emailed-
  // link pages (/sign, /email-preferences) are a separate app,
  // weblaud-dashboard. nginx sends those paths there (its deploy/nginx.conf),
  // and in development vite.config.ts proxies them to its dev server.

  // Must stay last: catch-all 404 for anything none of the above matched.
  route("*", "routes/$.tsx"),
] satisfies RouteConfig;
