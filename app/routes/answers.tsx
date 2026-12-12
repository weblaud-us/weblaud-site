import { Link } from "react-router";
import { ArrowRight, MessageSquareQuote } from "lucide-react";
import type { Route } from "./+types/answers";
import SectionBadge from "~/components/ui/section-badge";
import Discuss from "~/components/aboutUs/discuss";
import { AnswerCardList } from "~/components/answers/AnswerCardList";
import { ANSWERS_UPDATED_AT, answerGroups } from "~/data/answers";
import { ANSWERS_INDEX_COPY } from "~/data/answers/page-copy";
import { buildAnswersIndexMeta } from "~/lib/answer-schema";
import { formatIsoDate } from "~/lib/dates";

export function headers() {
  return {
    "Cache-Control": "public, max-age=300, s-maxage=3600",
  };
}

export function loader() {
  return { groups: answerGroups(), updatedAt: ANSWERS_UPDATED_AT };
}

export function meta({ data }: Route.MetaArgs) {
  if (!data) return [{ title: ANSWERS_INDEX_COPY.metaTitle }];
  return buildAnswersIndexMeta(data.groups, data.updatedAt);
}

export default function AnswersIndex({ loaderData }: Pick<Route.ComponentProps, "loaderData">) {
  const { groups, updatedAt } = loaderData;

  return (
    <div className="relative min-h-screen overflow-hidden bg-black pb-4 pt-28 text-white sm:pt-32 md:pt-36">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute right-0 top-0 h-[500px] w-[500px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl space-y-16 px-4 sm:space-y-20 sm:px-6 lg:px-8">
        <header className="mx-auto max-w-3xl text-center">
          <SectionBadge
            icon={<MessageSquareQuote className="size-3.5" aria-hidden="true" />}
            text={ANSWERS_INDEX_COPY.eyebrow}
            color="#0a84ff"
            className="mb-4"
          />
          <h1 className="mb-5 font-barlow text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-4xl md:text-5xl">
            {ANSWERS_INDEX_COPY.h1}
          </h1>
          <p className="mx-auto max-w-2xl font-barlow text-sm leading-relaxed text-gray-400 sm:text-base md:text-lg">
            {ANSWERS_INDEX_COPY.intro}
          </p>
          <p className="mt-5 font-barlow text-xs text-gray-500">
            Updated <time dateTime={updatedAt}>{formatIsoDate(updatedAt)}</time>
          </p>
        </header>

        {groups.map((group) => (
          <section key={group.offering.id} aria-labelledby={`offering-${group.offering.id}`} className="space-y-6">
            <div className="flex flex-col gap-3 border-b border-white/[0.06] pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-3xl">
                <h2
                  id={`offering-${group.offering.id}`}
                  className="font-barlow text-2xl font-bold tracking-tight text-white sm:text-3xl"
                >
                  {group.offering.label}
                </h2>
                <p className="mt-2 font-barlow text-sm leading-relaxed text-gray-400 sm:text-base">{group.offering.summary}</p>
              </div>
              <Link
                to={group.offering.path}
                className="inline-flex shrink-0 items-center gap-1.5 font-barlow text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                {`About ${group.offering.label}`}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <AnswerCardList cards={group.cards} />
          </section>
        ))}
      </div>

      <Discuss />
    </div>
  );
}
