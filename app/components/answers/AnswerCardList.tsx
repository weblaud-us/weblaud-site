import { Link } from "react-router";
import type { AnswerCard } from "~/data/answers";
import { ANSWER_LABELS } from "~/data/answers/page-copy";

/**
 * Buyer answers as cards: the question (the whole card is the link), who it
 * is for, and the price and turnaround. Used on /answers, on answer pages
 * and on the service pages the answers belong to.
 */
export function AnswerCardList({ cards, showFacts = true }: { cards: AnswerCard[]; showFacts?: boolean }) {
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {cards.map((card) => (
        <li
          key={card.slug}
          className="relative flex flex-col rounded-2xl border border-[#1f1f1f] bg-[#0e0e0e] p-5 transition-colors duration-300 focus-within:border-primary/60 hover:border-primary/40 sm:p-6"
        >
          <h3 className="font-barlow text-base font-bold leading-snug text-white sm:text-lg">
            <Link
              to={card.path}
              className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] hover:text-primary focus-visible:outline-none"
            >
              {card.question}
            </Link>
          </h3>
          <p className="mb-4 mt-2 font-barlow text-sm leading-relaxed text-gray-400">
            <span className="font-semibold text-gray-300">For:</span> {card.persona}.
          </p>
          {showFacts && (
            <dl className="mt-auto flex flex-wrap gap-x-8 gap-y-3 border-t border-white/[0.06] pt-4 font-barlow text-sm">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-gray-500">{ANSWER_LABELS.price}</dt>
                <dd className="mt-0.5 font-semibold text-white">{card.price}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-gray-500">{ANSWER_LABELS.turnaround}</dt>
                <dd className="mt-0.5 font-semibold text-white">{card.turnaround}</dd>
              </div>
            </dl>
          )}
        </li>
      ))}
    </ul>
  );
}
