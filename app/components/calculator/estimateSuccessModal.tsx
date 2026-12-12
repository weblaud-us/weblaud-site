import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Mail, X } from "lucide-react";
import { FiCheckCircle, FiClock, FiArrowRight } from "react-icons/fi";
import SectionBadge from "~/components/ui/section-badge";
import { formatCurrency } from "~/lib/utils";
import { TIMELINE } from "~/lib/constants";
import { estimateEmailMessage, type EstimateEmailStatus, type EstimateSummary } from "~/lib/calculator";

interface EstimateSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  estimate: EstimateSummary;
  emailStatus: EstimateEmailStatus;
  onBookCall: () => void;
}

export function EstimateSuccessModal({
  isOpen,
  onClose,
  estimate,
  emailStatus,
  onBookCall,
}: EstimateSuccessModalProps) {
  const [mounted, setMounted] = useState(false);
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (mounted && isOpen) closeRef.current?.focus();
  }, [isOpen, mounted]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6"
          style={{ pointerEvents: "auto" }}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#020617]/70 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            data-lenis-prevent
            onKeyDown={(event) => {
              if (event.key === "Escape") onClose();
            }}
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: "spring", damping: 26, stiffness: 320 }}
            className="relative z-10 max-h-[90dvh] w-full max-w-lg space-y-5 overflow-y-auto rounded-3xl border border-white/[0.12] bg-card-bg p-5 text-center shadow-2xl sm:space-y-6 sm:p-8"
          >
            {/* Ambient corner glow */}
            <div className="absolute -top-16 -right-16 w-48 h-48 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

            {/* Close Button */}
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="absolute right-3 top-3 z-20 grid size-11 cursor-pointer place-items-center rounded-xl border border-white/[0.08] bg-card-bg text-gray-400 transition-colors hover:border-primary/30 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:right-4 sm:top-4"
              aria-label="Close estimate summary"
            >
              <X size={18} aria-hidden="true" />
            </button>

            <div className="flex flex-col items-center space-y-2.5 sm:space-y-3 relative z-10 pt-1">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl sm:rounded-3xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
                <FiCheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-primary" aria-hidden="true" />
              </div>

              <SectionBadge
                text="Project estimate"
                icon={<Mail className="size-3.5" aria-hidden="true" />}
                color="#0a84ff"
              />

              <h3 id={titleId} className="text-xl sm:text-3xl font-bold font-barlow text-white tracking-tight leading-snug">
                Estimate request received
              </h3>
              <p className="text-xs sm:text-sm text-gray-400 font-barlow leading-relaxed max-w-sm">
                {estimateEmailMessage(emailStatus)}
              </p>
            </div>

            {/* Scope Summary Preview Box */}
            <div className="p-3.5 sm:p-5 rounded-2xl bg-black/60 border border-white/[0.08] text-left space-y-2.5 sm:space-y-3 relative z-10">
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pb-2.5 sm:pb-3 border-b border-white/[0.06]">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">
                    Estimated delivery
                  </span>
                  <p className="text-sm sm:text-lg font-bold font-barlow text-white flex items-center gap-1.5 mt-0.5">
                    <FiClock className="text-primary text-xs sm:text-sm shrink-0" />
                    <span>{estimate.totalWeeks > TIMELINE.max ? "Needs scope review" : `${estimate.totalWeeks} weeks`}</span>
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">
                    Estimated budget (USD)
                  </span>
                  <p className="mt-0.5 font-barlow text-xs font-bold text-primary tabular-nums sm:text-base">
                    {formatCurrency(estimate.costMin)} – {formatCurrency(estimate.costMax)}
                  </p>
                </div>
              </div>

              <p className="text-[10px] sm:text-[11px] font-barlow text-gray-300">
                We’ll review the scope before sending a written quote with the fee and schedule.
              </p>
            </div>

            {/* Actions */}
            <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 pt-1 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookCall();
                }}
                className="group inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-solid px-5 font-barlow text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition-colors hover:bg-primary-solid-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>Book a call</span>
                <span className="flex items-center justify-center w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full bg-white/20 group-hover:bg-white/30 transition-colors duration-300">
                  <FiArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white -rotate-45 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="min-h-11 cursor-pointer whitespace-nowrap rounded-full border border-white/[0.08] bg-white/[0.04] px-4 font-barlow text-sm font-semibold text-gray-300 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-5"
              >
                Back to estimate
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
