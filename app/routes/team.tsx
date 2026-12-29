import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/team";
import { ProjectInvitation } from "~/components/team/ProjectInvitation";
import { TeamBreadcrumb } from "~/components/team/TeamBreadcrumb";
import { TeamPortrait } from "~/components/team/TeamPortrait";
import { RouteErrorBoundary } from "~/components/ui/error-page";
import { loadPublicTeam } from "~/lib/team.server";
import { directoryMeta } from "~/lib/team-meta";
import { profilePath } from "~/lib/team-attribution";
import type { PublicTeamMember } from "~/lib/types";

export async function loader() {
  return { team: await loadPublicTeam(true) };
}

export function headers({ errorHeaders }: Route.HeadersArgs) {
  const headers = new Headers(errorHeaders);
  headers.set("Cache-Control", "no-store");
  return headers;
}

export function meta({ data }: Route.MetaArgs) {
  return data ? directoryMeta(data.team) : [{ name: "robots", content: "noindex" }];
}

export function ErrorBoundary() {
  return <RouteErrorBoundary notFound={{ title: "Team unavailable", description: "Please visit our About page." }} />;
}

function TeamCard({ member, eager }: { member: PublicTeamMember; eager: boolean }) {
  const path = profilePath(member);
  return (
    <li className={`relative grid min-w-0 grid-cols-[5.5rem_1fr] items-start gap-x-4 gap-y-3 border-t border-white/15 py-7 sm:grid-cols-[10rem_1fr] sm:grid-rows-[auto_1fr] sm:gap-x-6 sm:py-9 lg:grid-cols-[8.5rem_1fr] xl:grid-cols-[10rem_1fr] ${path ? "group" : ""}`}>
      <div className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-secondary sm:row-span-2">
        <TeamPortrait member={member} eager={eager} sizes="(min-width: 1280px) 160px, (min-width: 1024px) 136px, (min-width: 640px) 160px, 88px" />
      </div>
      <div className="min-w-0 self-center sm:self-start">
        <h2 className="font-barlow text-2xl font-semibold leading-[1.1] tracking-tight text-balance sm:text-[1.8rem]">{member.name}</h2>
        <p className="mt-1 text-base font-medium text-primary">{member.title}</p>
      </div>
      {path && (
        <div className="col-span-2 flex min-w-0 flex-col items-start self-stretch sm:col-span-1 sm:col-start-2">
          <p className="grow text-base leading-relaxed text-gray-300">{member.headline}</p>
          <Link
            to={path}
            aria-label={`Read story, ${member.name}`}
            className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-barlow text-lg font-semibold text-white group-hover:text-primary after:absolute after:inset-0 after:rounded-2xl group-hover:underline focus-visible:after:ring-2 focus-visible:after:ring-primary"
          >
            Read story
            <ArrowUpRight aria-hidden="true" size={17} />
          </Link>
        </div>
      )}
    </li>
  );
}

export default function TeamDirectory({ loaderData: { team } }: Route.ComponentProps) {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-24 font-inter text-white [overflow-wrap:anywhere] sm:px-8 sm:pt-28">
      <div className="pb-10">
        <TeamBreadcrumb />
        <header className="mb-8 sm:mb-10">
          <h1 className="font-barlow text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.06] font-bold tracking-tight text-balance">
            Meet the people behind <span className="text-primary">Weblaud</span>
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-gray-300">
            {team.some((member) => member.slug)
              ? "Explore each person’s background and see how their experience can help your business."
              : "Get to know the people who plan, design and build your software."}
          </p>
        </header>
        {team.length ? (
          <ul className="grid grid-cols-1 gap-x-12 lg:grid-cols-2 xl:gap-x-16">
            {team.map((member, index) => <TeamCard key={member._id} member={member} eager={index < 2} />)}
          </ul>
        ) : (
          <p className="text-lg text-gray-300">
            There are no team profiles to show right now.{" "}
            <Link to="/aboutus" className="text-primary underline">Learn about Weblaud</Link> or{" "}
            <Link to="/contact" className="text-primary underline">get in touch</Link>.
          </p>
        )}
      </div>
      <ProjectInvitation />
    </div>
  );
}
