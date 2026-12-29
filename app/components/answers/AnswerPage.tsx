import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronRight,
  HelpCircle,
  ListChecks,
  MessageSquareQuote,
  Minus,
  Package,
} from "lucide-react";
import SectionBadge from "~/components/ui/section-badge";
import Discuss from "~/components/aboutUs/discuss";
import { IntentFaqItem } from "~/components/landing/IntentLandingPage";
import { AnswerCardList } from "./AnswerCardList";
import type { AnswerView } from "~/data/answers";
import { ANSWERS_PATH } from "~/data/answers/paths";
import { ANSWER_LABELS, ANSWERS_INDEX_COPY } from "~/data/answers/page-copy";
import { LANDING_LINKS } from "~/data/landing/links";
import { useBlurAnimation } from "~/hooks/useBlurAnimation";
import { getBlurAnimationClasses } from "~/lib/animations";
import { formatIsoDate } from "~/lib/dates";
import { cn } from "~/lib/utils";

const PRIMARY_BUTTON =
  "inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary-solid px-5 py-2.5 font-barlow text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition-colors hover:bg-primary-solid-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-safe:transition motion-safe:hover:-translate-y-0.5";
const SECONDARY_BUTTON =
  "inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-5 py-2.5 font-barlow text-sm font-semibold text-white transition-colors hover:border-white/20 hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-safe:transition motion-safe:hover:-translate-y-0.5";

function SectionTitle({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className="font-barlow text-2xl font-bold tracking-tight text-white sm:text-3xl">
      {children}
    </h2>
  );
}

/**
 * One buyer answer, in the order the formula sets: the question and an
 * affirmative headline, who it is for, the direct answer, the key facts, how
 * the work runs, scope, deliverables, FAQs and the next step. Everything
 * comes from the loader, so the Markdown view (lib/agent-view) carries the
 * same text.
 */
export default function AnswerPage({ view }: { view: AnswerView }) {
  const { answer, facts, directAnswer, persona, faqs, reviewer, related, cta } = view;
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const serviceLink = LANDING_LINKS.find((link) => link.path === answer.servicePath);

  const [factsRef, factsVisible] = useBlurAnimation<HTMLElement>(0.1, false, answer.slug);
  const [stepsRef, stepsVisible] = useBlurAnimation<HTMLElement>(0.1, false, answer.slug);
  const [scopeRef, scopeVisible] = useBlurAnimation<HTMLElement>(0.1, false, answer.slug);
  const [faqRef, faqVisible] = useBlurAnimation<HTMLElement>(0.1, false, answer.slug);

  return (
    <div className="relative min-h-screen overflow-hidden bg-black pb-4 pt-28 text-white sm:pt-32 md:pt-36">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute right-0 top-0 h-[500px] w-[500px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[120px]" />
      </div>

      <article className="relative z-10 mx-auto max-w-4xl space-y-14 px-4 sm:space-y-16 sm:px-6 lg:px-8">
        {/* Rendered without the scroll-in animation: this is the part answer
            engines and readers need first. */}
        <header>
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex min-w-0 items-center gap-1.5 font-barlow text-xs text-gray-500 sm:text-sm">
              <li className="shrink-0">
                <Link to="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="shrink-0">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li className="shrink-0">
                <Link to={ANSWERS_PATH} className="transition-colors hover:text-white">
                  {ANSWERS_INDEX_COPY.breadcrumbName}
                </Link>
              </li>
              <li aria-hidden="true" className="shrink-0">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li aria-current="page" className="min-w-0 truncate text-gray-300">
                {answer.question}
              </li>
            </ol>
          </nav>

          <SectionBadge
            icon={<MessageSquareQuote className="size-3.5" aria-hidden="true" />}
            text={ANSWER_LABELS.eyebrow}
            badgeLabel={view.offering.label}
            color="#0a84ff"
            className="mb-5"
          />
          <p className="font-barlow text-base font-medium text-primary sm:text-lg">{answer.question}</p>
          <h1 className="mt-3 font-barlow text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-4xl md:text-5xl">
            {answer.headline}
          </h1>
          <p className="mt-5 max-w-3xl font-barlow text-base leading-relaxed text-gray-300 sm:text-lg">
            <strong className="font-semibold text-white">For:</strong> {persona}.
          </p>
          {serviceLink && (
            <p className="mt-3 font-barlow text-sm text-gray-400">
              Service:{" "}
              <Link to={serviceLink.path} className="text-primary underline-offset-4 hover:underline">
                {serviceLink.label}
              </Link>
            </p>
          )}
        </header>

        <section
          aria-labelledby="short-answer"
          className="rounded-r-3xl border-l-4 border-primary bg-gradient-to-r from-primary/15 via-blue-900/10 to-transparent p-6 shadow-xl sm:p-8"
        >
          <h2 id="short-answer" className="mb-3 font-barlow text-xs font-bold uppercase tracking-widest text-primary">
            {ANSWER_LABELS.directAnswer}
          </h2>
          <p data-speakable className="font-barlow text-base font-medium leading-relaxed text-white sm:text-lg">
            {directAnswer}
          </p>
        </section>

        <section ref={factsRef} aria-labelledby="at-a-glance" className={cn("space-y-6", getBlurAnimationClasses(factsVisible))}>
          <SectionTitle id="at-a-glance">{ANSWER_LABELS.atAGlance}</SectionTitle>
          <dl className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[#1f1f1f] bg-[#0e0e0e] p-5 sm:p-6">
              <dt className="font-mono text-xs uppercase tracking-wider text-gray-500">{ANSWER_LABELS.price}</dt>
              <dd className="mt-2 font-barlow text-xl font-bold text-white">{facts.price}</dd>
              <dd className="mt-2 font-barlow text-sm leading-relaxed text-gray-400">{facts.priceNote}</dd>
            </div>
            <div className="rounded-2xl border border-[#1f1f1f] bg-[#0e0e0e] p-5 sm:p-6">
              <dt className="font-mono text-xs uppercase tracking-wider text-gray-500">{ANSWER_LABELS.turnaround}</dt>
              <dd className="mt-2 font-barlow text-xl font-bold text-white">{facts.turnaround}</dd>
              <dd className="mt-2 font-barlow text-sm leading-relaxed text-gray-400">{facts.turnaroundNote}</dd>
            </div>
            <div className="rounded-2xl border border-[#1f1f1f] bg-[#0e0e0e] p-5 sm:p-6">
              <dt className="font-mono text-xs uppercase tracking-wider text-gray-500">{ANSWER_LABELS.scope}</dt>
              <dd className="mt-2 font-barlow text-base font-semibold leading-snug text-white">{answer.scope.summary}</dd>
            </div>
          </dl>
        </section>

        <section ref={stepsRef} aria-labelledby="how" className={cn("space-y-6", getBlurAnimationClasses(stepsVisible))}>
          <SectionTitle id="how">{ANSWER_LABELS.how}</SectionTitle>
          <ol className="space-y-3">
            {answer.steps.map((step, index) => (
              <li key={step.title} className="flex gap-4 rounded-2xl border border-[#1f1f1f] bg-[#0e0e0e] p-5 sm:p-6">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] font-mono text-xs font-bold text-primary"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-barlow text-base font-bold text-white sm:text-lg">{step.title}</h3>
                  <p className="mt-1.5 font-barlow text-sm leading-relaxed text-gray-400 sm:text-base">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section ref={scopeRef} aria-label={ANSWER_LABELS.scope} className={cn("space-y-10", getBlurAnimationClasses(scopeVisible))}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#1f1f1f] bg-[#0e0e0e] p-6">
              <h2 id="included" className="flex items-center gap-2 font-barlow text-lg font-bold text-white">
                <ListChecks className="size-5 text-primary" aria-hidden="true" />
                {ANSWER_LABELS.included}
              </h2>
              <ul aria-labelledby="included" className="mt-4 space-y-2.5">
                {answer.scope.included.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 font-barlow text-sm leading-relaxed text-gray-300">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-[#1f1f1f] bg-[#0e0e0e] p-6">
              <h2 id="excluded" className="flex items-center gap-2 font-barlow text-lg font-bold text-white">
                <Minus className="size-5 text-gray-500" aria-hidden="true" />
                {ANSWER_LABELS.excluded}
              </h2>
              <ul aria-labelledby="excluded" className="mt-4 space-y-2.5">
                {answer.scope.excluded.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 font-barlow text-sm leading-relaxed text-gray-400">
                    <Minus className="mt-0.5 size-4 shrink-0 text-gray-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-5">
            <h2 id="deliverables" className="flex items-center gap-2 font-barlow text-2xl font-bold tracking-tight text-white sm:text-3xl">
              <Package className="size-6 text-primary" aria-hidden="true" />
              {ANSWER_LABELS.deliverables}
            </h2>
            <ul aria-labelledby="deliverables" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {answer.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3.5 font-barlow text-sm text-gray-200"
                >
                  <BadgeCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section ref={faqRef} aria-labelledby="buyer-faq" className={cn("space-y-6", getBlurAnimationClasses(faqVisible))}>
          <h2 id="buyer-faq" className="flex items-center gap-2 font-barlow text-2xl font-bold tracking-tight text-white sm:text-3xl">
            <HelpCircle className="size-6 text-primary" aria-hidden="true" />
            {ANSWER_LABELS.faqs}
          </h2>
          {/* Answers stay in the DOM when collapsed, so crawlers read all of them. */}
          <ul className="space-y-4">
            {faqs.map((faq, index) => (
              <IntentFaqItem
                key={faq.question}
                item={faq}
                number={String(index + 1).padStart(2, "0")}
                isOpen={openFaq === index}
                onToggle={() => setOpenFaq(openFaq === index ? null : index)}
              />
            ))}
          </ul>
        </section>

        {answer.proof && answer.proof.length > 0 && (
          <section aria-labelledby="proof" className="space-y-5">
            <h2 id="proof" className="font-barlow text-xl font-bold tracking-tight text-white sm:text-2xl">
              {ANSWER_LABELS.proof}
            </h2>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {answer.proof.map((item) => (
                <li key={item.path} className="space-y-1.5 rounded-xl border border-white/[0.08] bg-[#0e0e0e] p-4">
                  <Link to={item.path} className="font-barlow font-semibold text-white hover:text-primary hover:underline">
                    {item.label}
                  </Link>
                  <p className="font-barlow text-sm leading-relaxed text-gray-400">{item.body}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section
          aria-labelledby="next-step"
          className="rounded-3xl border border-primary/25 bg-gradient-to-r from-primary/15 via-blue-900/10 to-transparent p-6 sm:p-8"
        >
          <h2 id="next-step" className="font-barlow text-xl font-bold tracking-tight text-white sm:text-2xl">
            {cta.heading}
          </h2>
          <p className="mt-2 max-w-2xl font-barlow text-sm leading-relaxed text-gray-300 sm:text-base">{cta.body}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {cta.links.map((link, index) =>
              link.external ? (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener"
                  className={index === 0 ? PRIMARY_BUTTON : SECONDARY_BUTTON}
                >
                  {link.label}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <Link key={link.href} to={link.href} className={index === 0 ? PRIMARY_BUTTON : SECONDARY_BUTTON}>
                  {link.label}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              ),
            )}
          </div>
        </section>

        <p className="border-t border-white/[0.06] pt-6 font-barlow text-sm text-gray-400">
          {ANSWER_LABELS.reviewedBy}{" "}
          {reviewer.profilePath ? (
            <Link to={reviewer.profilePath} className="font-semibold text-gray-200 underline decoration-primary underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
              {reviewer.name}
            </Link>
          ) : (
            <span className="font-semibold text-gray-200">{reviewer.name}</span>
          )}, {reviewer.jobTitle} at Weblaud
          {" · "}
          {ANSWER_LABELS.lastReviewed} <time dateTime={answer.updatedAt}>{formatIsoDate(answer.updatedAt)}</time>
        </p>

        {related.length > 0 && (
          <nav aria-labelledby="related-answers" className="space-y-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="related-answers" className="font-barlow text-xl font-bold tracking-tight text-white sm:text-2xl">
                {ANSWER_LABELS.related}
              </h2>
              <Link
                to={ANSWERS_PATH}
                className="inline-flex items-center gap-1.5 font-barlow text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                {ANSWERS_INDEX_COPY.breadcrumbName}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <AnswerCardList cards={related} showFacts={false} />
          </nav>
        )}
      </article>

      <Discuss />
    </div>
  );
}
