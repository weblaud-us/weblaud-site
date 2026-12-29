import { useBlurAnimation } from "~/hooks/useBlurAnimation";
import { getBlurAnimationClasses } from "~/lib/animations";
import { LazyBookingModal as BookingModal } from "~/components/ui/lazy-booking-modal";
import { useState } from "react";
import { FiCalendar, FiArrowUpRight } from "react-icons/fi";

type BookMeetingProps = {
  title?: string;
  topic?: string;
  description?: string;
};

const BookMeeting = ({
  title = "Talk to a senior engineer",
  topic = "Project scoping",
  description,
}: BookMeetingProps) => {
  const [consultationRef, isConsultationVisible] = useBlurAnimation();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleBookMeeting = () => {
    setIsModalOpen(true);
  };

  return (
    <>
      <div
        ref={consultationRef}
        className={`group relative bg-gradient-to-br from-[#0c1424] via-[#090e1a] to-[#070707] border border-primary/30 rounded-2xl sm:rounded-3xl p-6 sm:p-8 space-y-4 hover:border-primary/60 transition-all duration-500 shadow-2xl overflow-hidden ${getBlurAnimationClasses(
          isConsultationVisible
        )}`}
        style={{ transitionDelay: "300ms" }}
      >
        {/* Glow ambient background */}
        <div className="absolute -top-10 -right-10 w-36 h-36 bg-primary/20 rounded-full blur-3xl group-hover:bg-primary/30 transition-all pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary shrink-0 group-hover:scale-105 transition-transform">
              <FiCalendar className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-white font-barlow font-bold text-xl sm:text-2xl tracking-tight">
                {title}
              </h2>
              <p className="mt-1 text-[11px] font-mono font-semibold uppercase tracking-wider text-primary">
                {topic}
              </p>
            </div>
          </div>

          <p className="text-gray-300 font-barlow text-sm leading-relaxed">
            {description ?? "Bring the workflow you want to fix or the product you need to launch. We’ll talk through what a first release could cover."}
          </p>

          <button
            type="button"
            onClick={handleBookMeeting}
            className="group/btn relative flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-primary-solid px-6 font-barlow text-sm font-semibold text-white shadow-[0_2px_12px_rgba(10,132,255,0.4)] transition-all duration-300 hover:bg-primary-solid-hover hover:shadow-[0_4px_20px_rgba(10,132,255,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-safe:hover:-translate-y-0.5"
          >
            <span>Book a call</span>
            <FiArrowUpRight className="w-4 h-4 transition-transform motion-safe:group-hover/btn:translate-x-0.5 motion-safe:group-hover/btn:-translate-y-0.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <BookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};

export { BookMeeting };
export default BookMeeting;
