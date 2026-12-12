import { FiClock, FiRefreshCw, FiArrowRight } from "react-icons/fi";
import { CircleDollarSign, ClipboardList, Code2, FileCheck2, UsersRound } from "lucide-react";
import { TIMELINE } from "~/lib/constants";
import { formatCurrency } from "~/lib/utils";
import type { EstimateReceipt, EstimateSelection, EstimateSummary } from "~/lib/calculator";
import { LeadForm } from "./leadForm";

interface EstimateResultProps {
  estimate: EstimateSummary;
  selection: EstimateSelection;
  receipt?: EstimateReceipt;
  onSubmitted: (receipt: EstimateReceipt, showConfirmation: boolean) => void;
  onBookCall: () => void;
  onReset: () => void;
}

const AGREED_BUILD_DETAILS = [
  { label: "Written scope", icon: ClipboardList },
  { label: "Fixed sprint fee", icon: FileCheck2 },
  { label: "Direct engineer access", icon: UsersRound },
  { label: "Source code handover", icon: Code2 },
];

export function EstimateResult({
  estimate,
  selection,
  receipt,
  onSubmitted,
  onBookCall,
  onReset,
}: EstimateResultProps) {
  const timelineNeedsReview = estimate.totalWeeks > TIMELINE.max;

  return (
    <div className="mt-6 sm:mt-8 bg-gradient-to-br from-primary/15 via-blue-900/10 to-[#0e0e0e] border border-primary/30 rounded-2xl sm:rounded-3xl p-4 sm:p-8 md:p-10 text-center relative overflow-hidden shadow-2xl space-y-6 sm:space-y-8">
      {/* Subtle top ambient glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-primary/15 rounded-full blur-3xl pointer-events-none" />

      <h2 className="relative z-10 text-xl sm:text-2xl font-bold font-barlow text-white">
        Your planning range
      </h2>

      {/* Metrics Row */}
      <div
        role="status"
        aria-live="polite"
        className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 relative z-10 text-left"
      >
        {/* Sprint Timeline Metric */}
        <div className="space-y-3 rounded-2xl border border-white/10 bg-black/60 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-primary sm:text-xs">
              Estimated delivery
            </span>
            <span className="whitespace-nowrap rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
              Planning estimate
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 pt-1">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary sm:size-11">
              <FiClock className="size-4 sm:size-5" aria-hidden="true" />
            </span>
            <span className="font-barlow text-2xl font-bold tracking-tight text-white tabular-nums sm:text-3xl md:text-4xl">
              {timelineNeedsReview ? "Needs scope review" : `${estimate.totalWeeks} weeks`}
            </span>
          </div>
          <p className="font-barlow text-sm leading-relaxed text-gray-400">
            {timelineNeedsReview
              ? `This scope is outside our typical ${TIMELINE.rangeShort} window. We’ll confirm the schedule after reviewing your requirements.`
              : "Based on what you selected for your first release."}
          </p>
        </div>

        {/* Investment Range Metric */}
        <div className="space-y-3 rounded-2xl border border-white/10 bg-black/60 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-primary sm:text-xs">
              Estimated budget
            </span>
            <span className="whitespace-nowrap rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
              USD
            </span>
          </div>
          <div className="flex items-start gap-2 pt-1 sm:gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary sm:size-11">
              <CircleDollarSign className="size-4 sm:size-5" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 font-barlow text-2xl font-bold tracking-tight text-primary tabular-nums sm:text-3xl lg:text-4xl">
              <span>{formatCurrency(estimate.costMin)}</span>
              <span className="font-normal text-gray-400">–</span>
              <span>{formatCurrency(estimate.costMax)}</span>
            </div>
          </div>
          <p className="font-barlow text-sm leading-relaxed text-gray-400">Hosting, external services, and support are scoped separately.</p>
        </div>
      </div>

      <p className="relative z-10 text-sm text-gray-300 font-barlow">
        We’ll review the scope before sending a written quote with the fee and schedule.
      </p>

      <ul className="relative z-10 grid grid-cols-2 gap-2.5 text-left sm:grid-cols-4 sm:gap-3">
        {AGREED_BUILD_DETAILS.map(({ label, icon: Icon }) => (
          <li key={label} className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] p-2.5 font-barlow text-xs font-medium leading-snug text-gray-300 sm:p-3">
            <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{label}</span>
          </li>
        ))}
      </ul>

      {/* Lead Form */}
      <div className="relative z-10">
        <LeadForm
          selection={selection}
          estimate={estimate}
          receipt={receipt}
          onSubmitted={onSubmitted}
        />
      </div>

      {/* Action CTA Footer */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 relative z-10">
        {receipt && (
          <button
            type="button"
            onClick={onBookCall}
            className="group inline-flex items-center justify-center gap-2 bg-primary-solid hover:bg-primary-solid-hover text-white font-barlow font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-full transition-all duration-300 shadow-md shadow-blue-500/25 hover:scale-[1.02] cursor-pointer"
          >
            <span>Book a call</span>
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-white/20 group-hover:bg-white/30 transition-colors duration-300">
              <FiArrowRight className="w-3 h-3 text-white -rotate-45 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-300 hover:text-white font-barlow transition-all duration-300 cursor-pointer py-2.5 sm:py-2.5 px-4 sm:px-5 rounded-full bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] hover:border-white/20 active:scale-[0.98]"
        >
          <FiRefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Start over</span>
        </button>
      </div>
    </div>
  );
}
