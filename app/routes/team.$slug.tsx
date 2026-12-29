import { ArrowLeft, ArrowRight, ArrowUpRight, Compass, ListChecks, Search } from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/team.$slug";
import { TeamBreadcrumb } from "~/components/team/TeamBreadcrumb";
import { TeamPortrait } from "~/components/team/TeamPortrait";
import { useTeamImage } from "~/components/team/useTeamImage";
import { RouteErrorBoundary } from "~/components/ui/error-page";
import { ProjectInvitation } from "~/components/team/ProjectInvitation";
import { optimizeMediaUrl } from "~/lib/media";
import { loadTeamStory } from "~/lib/team.server";
import { storyMeta } from "~/lib/team-meta";
import type { PublicTeamStory } from "~/lib/types";

export function loader({ params }: Route.LoaderArgs) {
  return loadTeamStory(params.slug);
}

export function headers({ errorHeaders }: Route.HeadersArgs) {
  const headers = new Headers(errorHeaders);
  headers.set("Cache-Control", "no-store");
  return headers;
}

export function meta({ data }: Route.MetaArgs) {
  return data ? storyMeta(data.story) : [{ name: "robots", content: "noindex" }];
}

export function ErrorBoundary() {
  return (
    <RouteErrorBoundary notFound={{
      badge: "Story unavailable",
      title: "We couldn't find that story.",
      description: "Meet the rest of the team and read their stories.",
      primaryAction: { label: "Back to the team", to: "/team" },
    }} />
  );
}

function StoryHeader({ story }: { story: PublicTeamStory }) {
  return (
    <header className="grid grid-cols-[clamp(5rem,25vw,7.5rem)_1fr] items-center gap-x-4 gap-y-6 border-b border-white/15 pb-10 sm:grid-cols-[1fr_30%] sm:gap-x-10 sm:pb-14 lg:grid-cols-[1fr_20rem] lg:gap-x-20 lg:pb-16">
      <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-secondary sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:rounded-3xl">
        <TeamPortrait member={story} sizes="(min-width: 1024px) 320px, (min-width: 640px) 30vw, 25vw" eager />
      </div>
      <div className="min-w-0 sm:col-start-1 sm:row-start-1 sm:self-end">
        <h1 className="font-barlow text-[clamp(2.125rem,6vw,4.25rem)] leading-[1.03] font-bold tracking-tight text-balance max-[370px]:text-[1.875rem]">{story.name}</h1>
        <p className="mt-2 text-base font-medium text-primary sm:mt-4 sm:text-lg lg:text-xl">{story.title}</p>
      </div>
      <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-1 sm:row-start-2 sm:self-start">
        <p className="max-w-[40ch] text-xl leading-[1.5] tracking-tight text-pretty text-gray-200 lg:text-[1.65rem]">{story.headline}</p>
        {story.social.linkedin && (
          <a className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold hover:text-primary hover:underline" href={story.social.linkedin} rel="me noreferrer" target="_blank">
            LinkedIn <ArrowUpRight aria-hidden="true" size={17} />
          </a>
        )}
      </div>
    </header>
  );
}

function StoryPhoto({ story }: { story: PublicTeamStory }) {
  const { failed, imageProps } = useTeamImage(story.photo);
  if (!story.photo || !story.photoAlt || !story.photoCaption || failed) return null;
  const src = optimizeMediaUrl(story.photo, 1440);
  return (
    <figure className="mt-9">
      <img
        src={src}
        srcSet={src === story.photo ? undefined : `${optimizeMediaUrl(story.photo, 720)} 720w, ${src} 1440w`}
        sizes="(min-width: 768px) 720px, 90vw"
        alt={story.photoAlt}
        loading="lazy"
        decoding="async"
        {...imageProps}
        className="aspect-[3/2] w-full rounded-2xl bg-secondary object-contain"
      />
      <figcaption className="mt-3 text-sm leading-relaxed text-gray-400">{story.photoCaption}</figcaption>
    </figure>
  );
}

const heading = "font-barlow text-[2rem] leading-[1.12] font-bold tracking-tight text-balance sm:text-[2.5rem]";
const chapterLabels = ["Background", "Business experience", "At Weblaud", "In practice"];
const benefitIcons = [Search, ListChecks, Compass];

function Chapters({ story }: { story: PublicTeamStory }) {
  return story.chapters.map((chapter, index) => (
    <section
      key={index}
      className={`grid gap-4 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.65fr)] lg:gap-14 lg:py-16 ${
        index === 1 ? "-mx-5 border-l-[3px] border-primary bg-card-bg px-5 sm:-mx-8 sm:px-8" : index > 2 ? "border-t border-white/15" : ""
      }`}
    >
      <p className="flex items-center gap-3 self-start text-xs font-semibold tracking-[0.14em] text-primary uppercase lg:mt-3">
        <span aria-hidden="true" className="h-px w-7 bg-current" />{chapterLabels[index]}
      </p>
      <div className="min-w-0 max-w-[44rem]">
        <h2 className={heading}>{chapter.heading}</h2>
        <div className="mt-5 space-y-5 text-[1.0625rem] leading-[1.75] text-pretty text-gray-300 sm:text-lg">
          {chapter.text.split(/\n[ \t]*\n+/).map((paragraph, i) => (
            <p key={i} className={index === 1 && i === 0
              ? "text-xl leading-relaxed tracking-tight whitespace-pre-line text-gray-100 sm:text-2xl"
              : "whitespace-pre-line"}>{paragraph}</p>
          ))}
        </div>
        {index === 0 && <StoryPhoto story={story} />}
      </div>
    </section>
  ));
}

function ClientBenefits({ points }: { points: string[] }) {
  return (
    <section className="border-t border-white/15 py-10 sm:py-14 lg:py-16">
      <h2 className={heading}>How they help your business</h2>
      <ul className="mt-7 grid divide-y divide-white/15 md:mt-10 md:grid-cols-3 md:divide-x md:divide-y-0">
        {points.map((point, i) => {
          const Icon = benefitIcons[i];
          // Headings are optional. Older plain-text benefits remain intact.
          const split = point.indexOf(" — ");
          const title = split > 0 ? point.slice(0, split).trim() : "";
          const body = title ? point.slice(split + 3).trim() : "";
          return (
            <li key={i} className="grid grid-cols-[auto_1fr] items-start gap-4 py-6 first:pt-0 last:pb-0 md:block md:px-7 md:py-0 md:first:pl-0 md:last:pr-0 lg:px-10">
              <Icon aria-hidden="true" className="mt-1 size-6 text-primary md:mt-0 md:mb-5 md:size-7" strokeWidth={1.7} />
              <div>
                {body && <h3 className="mb-2 font-barlow text-2xl leading-tight font-semibold tracking-tight">{title}</h3>}
                <p className="leading-relaxed text-gray-300">{body || point}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

type Articles = Route.ComponentProps["loaderData"]["articles"];

function ArticleList({ articles }: { articles: Articles }) {
  return (
    <ul className="divide-y divide-white/15">
      {articles.map((article) => (
        <li key={article.slug}>
          <Link className="group flex items-start justify-between gap-4 py-6" to={`/insights/${encodeURIComponent(article.slug)}`}>
            <div>
              <h3 className="font-barlow text-xl leading-tight font-semibold group-hover:text-primary sm:text-2xl">{article.title}</h3>
              <p className="mt-2 max-w-[72ch] leading-relaxed text-gray-400">{article.summary}</p>
            </div>
            <ArrowUpRight aria-hidden="true" className="mt-1 shrink-0 text-primary" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function TeamStory({ loaderData: { story, articles, next } }: Route.ComponentProps) {
  return (
    <div className="mx-auto max-w-[74rem] px-5 pt-24 font-inter text-white [overflow-wrap:anywhere] sm:px-8 sm:pt-28">
      <TeamBreadcrumb name={story.name} />
      <article>
        <StoryHeader story={story} />
        <Chapters story={story} />
        <ClientBenefits points={story.onYourProject} />
        {articles.length > 0 && (
          <section className="border-t border-white/15 py-10 sm:py-14">
            <h2 className={`${heading} mb-3`}>Articles by {story.name}</h2>
            <ArticleList articles={articles.slice(0, 3)} />
            {articles.length > 3 && (
              <details key={story.slug}>
                <summary className="min-h-11 cursor-pointer py-3 font-medium text-primary hover:underline">
                  More articles ({articles.length - 3})
                </summary>
                <ArticleList articles={articles.slice(3)} />
              </details>
            )}
          </section>
        )}
      </article>
      <nav aria-label="Team stories" className="flex flex-col items-start justify-between gap-6 border-t border-white/15 py-9 sm:flex-row sm:items-center sm:py-12">
        <Link to="/team" className="inline-flex min-h-11 shrink-0 items-center gap-2 font-medium text-gray-300 hover:text-primary">
          <ArrowLeft aria-hidden="true" size={18} /> Back to the team
        </Link>
        {next && (
          <Link to={`/team/${next.slug}`} className="group flex max-w-md items-center gap-5">
            <div className="aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-lg bg-secondary">
              <TeamPortrait member={next} sizes="64px" />
            </div>
            <div>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">Next story <ArrowRight aria-hidden="true" size={16} /></span>
              <span className="my-1 block font-barlow text-2xl leading-tight font-semibold group-hover:underline">{next.name}</span>
              <span className="block text-sm text-gray-400">{next.title}</span>
            </div>
          </Link>
        )}
      </nav>
      <ProjectInvitation />
    </div>
  );
}
