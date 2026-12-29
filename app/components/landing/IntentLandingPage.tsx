import { useState, useRef, useLayoutEffect, useId, type ReactNode } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion, type Transition } from "framer-motion";
import { FiPlus, FiCheckCircle } from "react-icons/fi";
import SectionBadge from "~/components/ui/section-badge";
import Discuss from "~/components/aboutUs/discuss";
import { useBlurAnimation } from "~/hooks/useBlurAnimation";
import { getBlurAnimationClasses } from "~/lib/animations";
import type { LandingPageConfig } from "~/lib/types";
import { landingCtas, landingUpdatedAt } from "~/lib/landing-schema";
import { formatIsoDate } from "~/lib/dates";
import { CYBERSECURITY_PATH, relatedLandingLinks } from "~/data/landing/links";
import { productPath, productsForLandingPath } from "~/data/product-links";
import type { AnswerCard } from "~/data/answers";
import { ANSWERS_PATH } from "~/data/answers/paths";
import { BUYER_QUESTIONS_COPY } from "~/data/answers/page-copy";
import { AnswerCardList } from "~/components/answers/AnswerCardList";
import {
  Layers,
  Zap,
  ShieldCheck,
  Clock,
  TrendingUp,
  Calculator,
  CircleHelp,
  MessageSquare,
  Scale,
  ArrowRight,
  ArrowDown,
  PanelsTopLeft,
  Cloud,
  Cable,
  RefreshCw,
  ClipboardCheck,
  CalendarDays,
} from "lucide-react";

const PLUS_TRANSITION: Transition = {
  type: "spring",
  duration: 0.42,
  bounce: 0.28,
};

const CONTENT_OPEN_TRANSITION: Transition = {
  type: "spring",
  duration: 0.58,
  bounce: 0.32,
};

const CONTENT_CLOSE_TRANSITION: Transition = {
  type: "spring",
  duration: 0.46,
  bounce: 0.26,
};

export function IntentFaqItem({
  item,
  number,
  isOpen,
  onToggle,
}: {
  item: { question: string; answer: string };
  number?: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const answerId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(0);
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    const node = contentRef.current;
    if (!node) return;
    const updateHeight = () => setContentHeight(node.offsetHeight);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.li
      layout={reduce ? false : "position"}
      initial={false}
      className={`rounded-2xl border bg-[#0e0e0e] transition-colors duration-300 overflow-hidden list-none ${
        isOpen ? "border-primary/50" : "border-[#1f1f1f] hover:border-white/15"
      }`}
    >
      <div className="p-4 md:p-6">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={answerId}
          onClick={onToggle}
          className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <span className="flex min-w-0 items-center gap-4">
            <span
              aria-hidden="true"
              className={`grid size-12 shrink-0 place-items-center rounded-md border border-white/[0.08] bg-linear-to-b from-[#292929] to-black text-xl font-semibold transition-colors md:size-14 lg:size-16 ${
                isOpen ? "text-primary" : "text-white"
              }`}
            >
              {number ?? <CircleHelp className="size-5" />}
            </span>

            <span
              className={`font-medium font-barlow text-sm md:text-lg transition-colors duration-300 ${
                isOpen ? "text-primary" : "text-white"
              }`}
            >
              {item.question}
            </span>
          </span>

          <span
            aria-hidden="true"
            className={`flex size-9 shrink-0 items-center justify-center rounded-xl border transition-colors duration-300 md:size-10 ${
              isOpen
                ? "bg-primary/15 border-primary/40 text-primary"
                : "bg-white/[0.04] border-white/[0.08] text-white/70 hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
            }`}
          >
            <motion.span
              animate={{ rotate: isOpen ? 45 : 0 }}
              transition={reduce ? { duration: 0 } : PLUS_TRANSITION}
              className="inline-flex"
            >
              <FiPlus className="text-lg md:text-xl" />
            </motion.span>
          </span>
        </button>

        <motion.div
          id={answerId}
          aria-hidden={!isOpen}
          initial={false}
          animate={{ height: isOpen ? contentHeight : 0 }}
          transition={
            reduce
              ? { duration: 0 }
              : isOpen
              ? CONTENT_OPEN_TRANSITION
              : CONTENT_CLOSE_TRANSITION
          }
          className="overflow-hidden"
        >
          <motion.div
            ref={contentRef}
            animate={{
              opacity: isOpen ? 1 : 0,
              y: isOpen || reduce ? 0 : -8,
            }}
            transition={reduce ? { duration: 0 } : { duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pt-4 md:pl-[4.5rem]"
          >
            <p className="text-sm md:text-[15px] text-gray-400 font-barlow leading-relaxed">
              {item.answer}
            </p>
          </motion.div>
        </motion.div>
      </div>
    </motion.li>
  );
}


export default function IntentLandingPage({
  config,
  buyerQuestions = [],
  children,
}: {
  config: LandingPageConfig;
  /** Buyer answers that belong to this page (from the route's loader). */
  buyerQuestions?: AnswerCard[];
  children?: ReactNode;
}) {
  const updatedAt = landingUpdatedAt(config);
  const columns = config.matrixColumns ?? { weblaud: "Weblaud LLC", other: "Alternative" };
  const { primary: primaryCta, secondary: secondaryCta } = landingCtas(config);
  const PrimaryIcon = primaryCta.to === "/calculator" ? Calculator : MessageSquare;
  const SecondaryIcon = config.serviceOptions ? ArrowDown : secondaryCta.to === "/calculator" ? Calculator : MessageSquare;
  const isSecurity = config.path === CYBERSECURITY_PATH;
  const BadgeIcon = isSecurity ? ShieldCheck : config.matrixRows ? Scale : Layers;

  const [matrixRef, isMatrixVisible] = useBlurAnimation<HTMLDivElement>();
  const [cardsRef, areCardsVisible] = useBlurAnimation<HTMLDivElement>();

  const getFeatureIcon = (idx: number) => {
    const icons = isSecurity ? [PanelsTopLeft, Cable, Cloud, RefreshCw] : [Zap, ShieldCheck, Clock, TrendingUp, Layers];
    const IconComponent = icons[idx % icons.length];
    return <IconComponent className="w-4 h-4 text-primary" />;
  };

  return (
    <LandingFrame config={config}>
        {/* Keep the heading, actions and opening answer readable on first paint. */}
        <div className="text-center max-w-3xl mx-auto">
          <SectionBadge
            icon={<BadgeIcon className="size-3.5" aria-hidden="true" />}
            text={config.badge}
            color="#0a84ff"
            className="mb-4"
          />
          <h1 className="text-balance text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold font-barlow text-white tracking-tight leading-[1.1] mb-5">
            {config.h1}
          </h1>
          <p className="text-gray-400 font-barlow text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
            {config.subhead}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={primaryCta.to}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary-solid px-5 py-2.5 font-barlow text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition-colors hover:bg-primary-solid-hover hover:shadow-blue-500/35 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-safe:transition motion-safe:hover:-translate-y-0.5"
            >
              <PrimaryIcon className="size-4 text-white/90" aria-hidden="true" />
              {primaryCta.label}
            </Link>
            <Link
              to={secondaryCta.to}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-5 py-2.5 font-barlow text-sm font-semibold text-white transition-colors hover:border-white/20 hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-safe:transition motion-safe:hover:-translate-y-0.5"
            >
              <SecondaryIcon className="size-4 text-white/90" aria-hidden="true" />
              {secondaryCta.label}
            </Link>
          </div>
          <p className="mt-5 font-barlow text-xs text-gray-500">
            Updated <time dateTime={updatedAt}>{formatIsoDate(updatedAt)}</time>
          </p>
        </div>

        {/* Direct / RAG Answer Box */}
        {config.ragAnswer && (
          <section className="bg-gradient-to-r from-primary/15 via-blue-900/10 to-transparent border-l-4 border-primary p-6 sm:p-8 rounded-r-3xl shadow-xl">
            <h2 className="text-xs uppercase font-barlow font-bold tracking-widest text-primary mb-2">
              {config.ragHeading}
            </h2>
            <p className="text-white font-barlow text-base leading-relaxed font-medium">
              {config.ragAnswer.replace(/^"|"$/g, "")}
            </p>
          </section>
        )}

        {/* Comparison Matrix */}
        {config.matrixRows && config.matrixRows.length > 0 && (
          <div
            ref={matrixRef}
            className={`space-y-6 ${getBlurAnimationClasses(isMatrixVisible)}`}
          >
            <div className="text-center sm:text-left flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-white/[0.06]">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold font-barlow text-white tracking-tight">
                  {config.matrixTitle ?? "Detailed Comparison Matrix"}
                </h2>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono self-center sm:self-auto">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  <span className="text-white font-medium">{columns.weblaud}</span>
                </div>
                <span className="text-white/20">•</span>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-gray-500" />
                  <span className="text-gray-400">{columns.other}</span>
                </div>
              </div>
            </div>

            {/* Desktop Comparison Table */}
            <div className="hidden md:block rounded-2xl bg-[#0e0e0e] border border-[#1f1f1f] overflow-hidden shadow-2xl">
              <table className="w-full text-left font-barlow border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-white/[0.02]">
                    <th className="py-4.5 px-6 text-xs font-mono font-bold uppercase tracking-wider text-gray-400 w-1/3">
                      Evaluation Dimension
                    </th>
                    <th className="py-4.5 px-6 text-sm font-bold text-white w-1/3 bg-primary/[0.05] border-x border-primary/20">
                      <div className="flex items-center justify-between">
                        <span className="text-primary">{columns.weblaud}</span>
                      </div>
                    </th>
                    <th className="py-4.5 px-6 text-xs font-mono font-bold uppercase tracking-wider text-gray-400 w-1/3">
                      {columns.other}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] text-sm">
                  {config.matrixRows.map((row, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-white/[0.02] transition-colors duration-200"
                    >
                      <td className="py-4.5 px-6 font-semibold text-white">
                        {row.feature}
                      </td>
                      <td className="py-4.5 px-6 font-medium text-white bg-primary/[0.03] border-x border-primary/15">
                        <div className="flex items-start gap-2.5">
                          <FiCheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span className="leading-snug">{row.weblaud}</span>
                        </div>
                      </td>
                      <td className="py-4.5 px-6 text-gray-400 leading-snug">
                        {row.other}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Card View */}
            <div className="grid md:hidden gap-3.5">
              {config.matrixRows.map((row, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl p-5 bg-[#0e0e0e] border border-[#1f1f1f] space-y-3.5"
                >
                  <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.06]">
                    <h3 className="font-bold text-sm text-white font-barlow">
                      {row.feature}
                    </h3>
                    <span className="font-mono text-[10px] text-white/30 font-bold">
                      0{idx + 1}
                    </span>
                  </div>

                  {/* Weblaud Column */}
                  <div className="p-3.5 rounded-xl bg-primary/[0.06] border border-primary/20 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono font-bold text-primary">
                      <span>{columns.weblaud}</span>
                    </div>
                    <div className="flex items-start gap-2 pt-1 text-xs sm:text-sm text-white font-medium font-barlow">
                      <FiCheckCircle className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                      <span>{row.weblaud}</span>
                    </div>
                  </div>

                  {/* Alternative Column */}
                  <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-1">
                    <span className="text-[11px] font-mono text-gray-400 font-semibold block">
                      {columns.other}
                    </span>
                    <p className="text-xs text-gray-400 font-barlow leading-relaxed">
                      {row.other}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Feature / Highlight Cards */}
        {config.featureCards && config.featureCards.length > 0 && (
          <div
            ref={cardsRef}
            className={`space-y-6 ${getBlurAnimationClasses(areCardsVisible)}`}
          >
            {config.cardsTitle && (
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold font-barlow text-white tracking-tight">
                  {config.cardsTitle}
                </h2>
              </div>
            )}
            <div className={`grid grid-cols-1 gap-4 sm:gap-5 ${config.featureCards.length === 4 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
              {config.featureCards.map((card, idx) => (
                <div
                  key={idx}
                  style={{ transitionDelay: `${idx * 80}ms` }}
                  className="rounded-2xl p-6 sm:p-7 bg-[#0e0e0e] border border-[#1f1f1f] hover:border-primary/40 transition-all duration-500 hover:-translate-y-1 flex flex-col justify-between group"
                >
                  <div>
                    <div className="mb-5" aria-hidden="true">
                      <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.08] group-hover:border-primary/30 group-hover:bg-primary/10 flex items-center justify-center transition-colors duration-300">
                        {getFeatureIcon(idx)}
                      </div>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold font-barlow text-white mb-2 group-hover:text-primary transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-gray-400 font-barlow text-sm sm:text-base leading-relaxed">
                      {card.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {config.serviceOptions && (
          <section id="service-options" tabIndex={-1} aria-labelledby="options-heading" className="scroll-mt-28 space-y-6">
            <h2 id="options-heading" className="font-barlow text-2xl font-bold tracking-tight sm:text-3xl">
              {config.serviceOptions.heading}
            </h2>
            <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
              {config.serviceOptions.items.map((option, index) => {
                const Icon = index === 0 ? ClipboardCheck : CalendarDays;
                return (
                  <div key={option.title} className="rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/10 to-card-bg p-6 font-barlow sm:p-7">
                    <h3 className="flex items-center gap-3 text-lg font-bold sm:text-xl">
                      <Icon aria-hidden="true" className="size-5 shrink-0 text-primary" />
                      {option.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-gray-300 sm:text-base">{option.body}</p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Buyer answers for this service: question, who it fits, price and
            turnaround. Passes authority to the /answers pages. */}
        {buyerQuestions.length > 0 && (
          <section aria-labelledby="buyer-questions" className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="buyer-questions"
                  className="text-2xl sm:text-3xl font-bold font-barlow text-white tracking-tight"
                >
                  {BUYER_QUESTIONS_COPY.heading}
                </h2>
                <p className="mt-2 text-sm text-gray-400 font-barlow">{BUYER_QUESTIONS_COPY.intro}</p>
              </div>
              <Link
                to={ANSWERS_PATH}
                className="inline-flex items-center gap-1.5 font-barlow text-sm font-semibold text-primary hover:underline underline-offset-4"
              >
                {BUYER_QUESTIONS_COPY.all}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <AnswerCardList cards={buyerQuestions} />
          </section>
        )}

        {/* Custom Route Children */}
        {children}
    </LandingFrame>
  );
}

/** Shared surroundings for the catalog layout and bespoke solution pages. */
export function LandingFrame({ config, children }: { config: LandingPageConfig; children: ReactNode }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [faqRef, isFaqVisible] = useBlurAnimation<HTMLDivElement>();

  return (
    <div className="bg-black text-white pt-28 sm:pt-32 md:pt-36 pb-4 min-h-screen relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16 sm:space-y-20 md:space-y-24">
        {children}

        {/* FAQ Section */}
        {config.faqs && config.faqs.length > 0 && (
          <div
            ref={faqRef}
            className={`space-y-6 ${getBlurAnimationClasses(isFaqVisible)}`}
          >
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold font-barlow text-white tracking-tight">
                Frequently Asked Questions
              </h2>
            </div>
            <ul className="space-y-4">
              {config.faqs.map((faq, idx) => (
                <IntentFaqItem
                  key={idx}
                  item={faq}
                  isOpen={openFaq === idx}
                  onToggle={() => setOpenFaq(openFaq === idx ? null : idx)}
                />
              ))}
            </ul>
          </div>
        )}

        {/* Proof links to our own products built with this kind of work. */}
        {productsForLandingPath(config.path).length > 0 && (
          <section aria-labelledby="built-this-way" className="space-y-5">
            <div>
              <h2
                id="built-this-way"
                className="text-xl sm:text-2xl font-bold font-barlow text-white tracking-tight"
              >
                Built this way: our own products
              </h2>
              <p className="mt-2 text-sm text-gray-400 font-barlow">
                We build and run these AI products ourselves, using the same engineering we offer clients.
              </p>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {productsForLandingPath(config.path).map((product) => (
                <li key={product.slug}>
                  <Link
                    to={productPath(product.slug)}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0e0e0e] hover:border-primary/40 px-4 py-3.5 font-barlow transition-colors duration-300"
                  >
                    <span>
                      <span className="block text-sm font-semibold text-white">{product.name}</span>
                      <span className="block text-xs text-gray-400">{product.tagline}</span>
                    </span>
                    <ArrowRight
                      className="w-4 h-4 text-primary shrink-0 group-hover:translate-x-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {config.path === "/software-development-cost" && (
          <p className="text-gray-300">Costing a project for a client? <Link to="/white-label-development" className="text-primary underline">Request a private agency quote</Link> for the work your team needs to hand over.</p>
        )}

        {/* Cross-links: without these, most landing pages were reachable only
            from the sitemap — no internal link pointed at them. */}
        <nav aria-labelledby="keep-exploring" className="space-y-5">
          <h2
            id="keep-exploring"
            className="text-xl sm:text-2xl font-bold font-barlow text-white tracking-tight"
          >
            Keep exploring
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {relatedLandingLinks(config.path).map((link) => (
              <li key={link.path}>
                <Link
                  to={link.path}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0e0e0e] hover:border-primary/40 px-4 py-3.5 font-barlow text-sm text-gray-200 hover:text-white transition-colors duration-300"
                >
                  <span>{link.label}</span>
                  <ArrowRight
                    className="w-4 h-4 text-primary shrink-0 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <Discuss copy={config.discussion} />
    </div>
  );
}
