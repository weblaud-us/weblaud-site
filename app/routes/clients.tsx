import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link, data, useRevalidator } from "react-router";
import type { Route } from "./+types/clients";
import HeroBanner from "~/components/ui/hero-banner";
import { apiFetch, resolveMediaUrl, withClientContext } from "~/lib/api.server";
import { optimizeMediaUrl } from "~/lib/media";
import { describeShowcaseLink, initialsOf, platformLabels } from "~/lib/showcase";

interface ShowcaseLink {
  label: string;
  url: string;
}

interface ShowcaseProject {
  name: string;
  summary: string;
  contribution: string;
  image?: string;
  imageAlt?: string;
  highlights?: string[];
  links: ShowcaseLink[];
}

interface ShowcaseQuote {
  text: string;
  author: string;
  role: string;
}

interface ShowcaseClient {
  _id: string;
  name: string;
  logo?: string;
  quote?: ShowcaseQuote;
  projects: ShowcaseProject[];
}

const SHOWCASE_URL = "https://weblaud.com/clients";
const TITLE = "Our Clients | WebLaud";
const DESCRIPTION = "Explore live websites and apps from WebLaud clients.";
const PREVIEW_IMAGE = "https://weblaud.com/og-image.jpg";

/** Logos render at 40 px and screenshots at up to ~420 px: request about 2× that. */
const LOGO_WIDTH = 120;
const SCREENSHOT_WIDTH = 840;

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

function withDisplayMedia(client: ShowcaseClient): ShowcaseClient {
  return {
    ...client,
    logo: client.logo ? optimizeMediaUrl(resolveMediaUrl(client.logo), LOGO_WIDTH) : "",
    projects: client.projects.map((project) => ({
      ...project,
      image: project.image
        ? optimizeMediaUrl(resolveMediaUrl(project.image), SCREENSHOT_WIDTH)
        : "",
    })),
  };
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
    return { clients: clients.map(withDisplayMedia), unavailable: false };
  } catch (error) {
    console.error("[client-showcase] Could not load clients", error);
    return data(
      { clients: [] as ShowcaseClient[], unavailable: true },
      { status: 503, headers: headers() },
    );
  }
}

function ClientMark({ client }: { client: ShowcaseClient }) {
  if (client.logo) {
    // White tile in both themes so dark and colour logos stay visible.
    return (
      <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#ffffff] p-1.5">
        <img
          src={client.logo}
          alt=""
          width={40}
          height={40}
          loading="lazy"
          decoding="async"
          className="size-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-barlow text-sm font-bold tracking-wide text-primary"
    >
      {initialsOf(client.name)}
    </span>
  );
}

/**
 * Same footprint as a screenshot, so grid rows stay aligned when only some
 * projects have one. Hidden on phones, where cards stack and nothing needs aligning.
 */
function MediaPlaceholder({ client }: { client: ShowcaseClient }) {
  return (
    <div
      aria-hidden="true"
      className="hidden aspect-[16/10] items-center justify-center border-b border-white/10 bg-gradient-to-br from-primary/15 via-white/[0.02] to-transparent sm:flex"
    >
      {client.logo ? (
        <span className="flex size-20 items-center justify-center rounded-2xl bg-[#ffffff] p-3">
          <img src={client.logo} alt="" width={80} height={80} loading="lazy" decoding="async" className="size-full object-contain" />
        </span>
      ) : (
        <span className="font-barlow text-5xl font-bold tracking-wide text-primary">{initialsOf(client.name)}</span>
      )}
    </div>
  );
}

function ProjectCard({ client, project, reserveMedia }: {
  client: ShowcaseClient;
  project: ShowcaseProject;
  reserveMedia: boolean;
}) {
  const links = project.links.map(describeShowcaseLink);
  const platforms = platformLabels(project.links);
  const highlights = (project.highlights ?? []).filter(Boolean);
  const contribution = project.contribution?.trim();
  const showClientName = client.name.trim() !== project.name.trim();

  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-card-bg">
      {project.image ? (
        <div className="aspect-[16/10] overflow-hidden border-b border-white/10 bg-white/[0.03]">
          <img
            src={project.image}
            alt={project.imageAlt?.trim() || `Screenshot of ${project.name}`}
            width={SCREENSHOT_WIDTH}
            height={Math.round((SCREENSHOT_WIDTH * 10) / 16)}
            loading="lazy"
            decoding="async"
            className="size-full object-cover object-top"
          />
        </div>
      ) : (
        reserveMedia && <MediaPlaceholder client={client} />
      )}

      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        {/* Fixed height so cards with and without a client label line up below it. */}
        <div className="flex min-h-[2.875rem] items-center gap-3">
          <ClientMark client={client} />
          <div className="min-w-0">
            {showClientName && (
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-gray-400 [overflow-wrap:anywhere]">
                {client.name}
              </p>
            )}
            <h2 className="font-barlow text-2xl font-semibold leading-tight text-white [overflow-wrap:anywhere]">
              {project.name}
            </h2>
          </div>
        </div>

        {platforms.length > 0 && (
          <ul aria-label="Platforms" className="flex flex-wrap gap-1.5">
            {platforms.map((platform) => (
              <li
                key={platform}
                className="rounded-full border border-white/10 px-2.5 py-0.5 text-xs font-medium text-gray-300"
              >
                {platform}
              </li>
            ))}
          </ul>
        )}

        {contribution ? (
          <div className="space-y-2">
            <p className="leading-relaxed text-gray-300">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em] text-primary">
                Our role
              </span>
              {contribution}
            </p>
            <p className="text-sm leading-relaxed text-gray-400">{project.summary}</p>
          </div>
        ) : (
          <p className="leading-relaxed text-gray-400">{project.summary}</p>
        )}

        {highlights.length > 0 && (
          <ul className="space-y-1.5">
            {highlights.map((highlight, index) => (
              <li key={`${highlight}-${index}`} className="flex gap-2 text-sm font-medium text-white">
                <span aria-hidden="true" className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-primary" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{highlight}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          {links.map((link, index) => {
            const labelNote = link.label && link.label !== link.text ? `, ${link.label}` : "";
            return (
              <a
                key={`${link.url}-${index}`}
                href={link.url}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-primary/25 bg-primary/10 px-3.5 py-2 text-sm font-semibold text-white hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                <span className="break-words [overflow-wrap:anywhere]">{link.text}</span>
                <span className="sr-only">{`${labelNote} for ${project.name}, opens in a new tab`}</span>
                <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-primary" />
              </a>
            );
          })}
        </div>
      </div>
    </li>
  );
}

function stripQuoteMarks(text: string) {
  return text.trim().replace(/^["“”‘’']+|["“”‘’']+$/g, "");
}

function ClientQuotes({ clients }: { clients: ShowcaseClient[] }) {
  const quoted = clients.filter((client) => client.quote?.text?.trim() && client.quote.author?.trim());
  if (quoted.length === 0) return null;
  // A single quote runs full width as a pull quote instead of leaving half a row empty.
  const single = quoted.length === 1;

  return (
    <section aria-labelledby="client-quotes" className="mt-14 sm:mt-20">
      <h2 id="client-quotes" className="mb-5 font-barlow text-3xl font-bold text-white">
        In their words
      </h2>
      <ul className={single ? "grid grid-cols-1" : "grid grid-cols-1 gap-4 md:grid-cols-2"}>
        {quoted.map((client) => {
          const quote = client.quote as ShowcaseQuote;
          return (
            <li key={client._id}>
              <figure className="flex h-full flex-col gap-5 rounded-2xl border border-white/10 bg-card-bg p-6 sm:p-8">
                <blockquote
                  className={
                    single
                      ? "max-w-4xl font-barlow text-xl leading-snug text-white sm:text-2xl"
                      : "text-lg leading-relaxed text-white"
                  }
                >
                  “{stripQuoteMarks(quote.text)}”
                </blockquote>
                <figcaption className="mt-auto flex items-center gap-3">
                  <ClientMark client={client} />
                  <span className="min-w-0 text-sm">
                    <span className="block font-semibold text-white">{quote.author}</span>
                    <span className="block text-gray-400">
                      {[quote.role?.trim(), client.name].filter(Boolean).join(", ")}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function ClientsPage({ loaderData }: Route.ComponentProps) {
  const { clients, unavailable } = loaderData;
  const revalidator = useRevalidator();
  const cards = clients.flatMap((client) =>
    client.projects.map((project, index) => ({ key: `${client._id}-${index}`, client, project })),
  );
  const reserveMedia = cards.some(({ project }) => Boolean(project.image));

  return (
    <div className="bg-black">
      <HeroBanner
        className="pb-8 sm:pb-10 lg:pb-10 lg:pt-28"
        badge={{ text: "Client work" }}
        title={
          <>
            Live products from <span className="text-primary">our clients</span>
          </>
        }
        description="Real websites and apps that WebLaud clients run today. Try any of them."
      />

      <div className="px-4 pb-16 sm:px-6 lg:px-8 xl:px-12">
        <div className="mx-auto max-w-7xl">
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
          ) : cards.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-card-bg p-6 text-gray-400">
              Client projects will appear here when they’re published.
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map(({ key, client, project }) => (
                <ProjectCard key={key} client={client} project={project} reserveMedia={reserveMedia} />
              ))}
            </ul>
          )}

          <ClientQuotes clients={clients} />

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
    </div>
  );
}
