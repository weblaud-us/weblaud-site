import { ArrowRight, ArrowUpRight, Building2 } from "lucide-react";
import { Link, data, useRevalidator } from "react-router";
import type { Route } from "./+types/clients";
import { apiFetch, withClientContext } from "~/lib/api.server";

interface ShowcaseProject {
  name: string;
  summary: string;
  contribution: string;
  links: { label: string; url: string }[];
}

interface ShowcaseClient {
  _id: string;
  name: string;
  projects: ShowcaseProject[];
}

const SHOWCASE_URL = "https://weblaud.com/clients";
const TITLE = "Our Clients | WebLaud";
const DESCRIPTION = "Explore live websites and apps from WebLaud clients.";
const PREVIEW_IMAGE = "https://weblaud.com/og-image.jpg";

export function headers() {
  return {
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex",
  };
}

export function meta() {
  return [
    { title: TITLE },
    { name: "description", content: DESCRIPTION },
    { name: "robots", content: "noindex" },
    { tagName: "link", rel: "canonical", href: SHOWCASE_URL },
    { property: "og:title", content: TITLE },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "website" },
    { property: "og:url", content: SHOWCASE_URL },
    { property: "og:image", content: PREVIEW_IMAGE },
    { property: "og:image:alt", content: "WebLaud" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  try {
    const clients = await withClientContext(request, () =>
      apiFetch<ShowcaseClient[]>("/client-showcase", {
        cache: "no-store",
        signal: AbortSignal.timeout(5_000),
      }),
    );
    if (!Array.isArray(clients)) throw new Error("Invalid client showcase response");
    return { clients, unavailable: false };
  } catch (error) {
    console.error("[client-showcase] Could not load clients", error);
    return data(
      { clients: [], unavailable: true },
      { status: 503, headers: headers() },
    );
  }
}

function ProjectCard({ project, showTitle }: {
  project: ShowcaseProject;
  showTitle: boolean;
}) {
  return (
    <li className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-card-bg p-5 sm:p-6">
      <div className="flex-1 space-y-2">
        {showTitle && (
          <h3 className="font-barlow text-2xl font-semibold text-white">{project.name}</h3>
        )}
        <p className="leading-relaxed text-gray-400">{project.summary}</p>
        {project.contribution && (
          <p className="pt-2 leading-relaxed text-gray-300">
            <strong className="font-semibold text-white">WebLaud’s contribution</strong>
            <span className="block">{project.contribution}</span>
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {project.links.map(({ label, url }, index) => (
          <a
            key={`${url}-${index}`}
            href={url}
            aria-label={`${label} for ${project.name}`}
            className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-primary/25 bg-primary/10 px-3.5 py-2 text-sm font-semibold text-white hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <span className="break-words [overflow-wrap:anywhere]">{label}</span>
            <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-primary" />
          </a>
        ))}
      </div>
    </li>
  );
}

export default function ClientsPage({ loaderData }: Route.ComponentProps) {
  const { clients, unavailable } = loaderData;
  const revalidator = useRevalidator();

  return (
    <div className="bg-black px-4 pb-16 pt-28 sm:px-6 sm:pt-36 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-12 border-b border-white/10 pb-8 sm:mb-16 sm:pb-12">
          <div className="mb-5 h-1 w-12 rounded-full bg-primary" aria-hidden="true" />
          <h1 className="font-barlow text-5xl font-bold leading-tight tracking-tight text-white sm:text-7xl">
            Our Clients
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-gray-400">{DESCRIPTION}</p>
        </header>

        {unavailable ? (
          <div className="rounded-2xl border border-white/10 bg-card-bg p-6 text-white">
            <p role="status">The client showcase is temporarily unavailable.</p>
            <button
              type="button"
              onClick={() => revalidator.revalidate()}
              disabled={revalidator.state !== "idle"}
              className="mt-3 inline-flex min-h-11 cursor-pointer items-center rounded-lg px-3 font-semibold text-primary focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
            >
              {revalidator.state === "idle" ? "Try again" : "Loading…"}
            </button>
          </div>
        ) : clients.length === 0 ? (
          <p className="rounded-2xl border border-white/10 bg-card-bg p-6 text-gray-400">
            Client projects will appear here when they’re published.
          </p>
        ) : (
          <div className="space-y-10 sm:space-y-14">
            {clients.map((client) => (
              <section key={client._id} aria-labelledby={`client-${client._id}`}>
                <h2
                  id={`client-${client._id}`}
                  className="mb-4 flex items-center gap-3 font-barlow text-3xl font-bold text-white [overflow-wrap:anywhere]"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Building2 aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0">{client.name}</span>
                </h2>
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {client.projects.map((project, index) => (
                    <ProjectCard
                      key={`${project.name}-${index}`}
                      project={project}
                      showTitle={client.projects.length > 1 || project.name !== client.name}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        <section className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/20 bg-primary/10 p-6 sm:mt-20 sm:p-8">
          <h2 className="font-barlow text-2xl font-bold text-white">Have a project in mind?</h2>
          <Link
            to="/contact"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary-solid px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-solid-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            Discuss your project
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </section>
      </div>
    </div>
  );
}
