import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { LazyBookingModal } from "~/components/ui/lazy-booking-modal";
import { BOOKING_URL } from "~/lib/constants";

export function ProjectInvitation() {
  const [booking, setBooking] = useState(false);
  return (
    <section className="mb-14 flex flex-col items-start justify-between gap-6 rounded-2xl bg-secondary p-6 sm:mb-20 sm:flex-row sm:items-center sm:p-10">
      <h2 className="max-w-[22ch] font-barlow text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">What could work better for your team?</h2>
      <a
        href={BOOKING_URL}
        onClick={(event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          setBooking(true);
        }}
        className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-full bg-primary-solid px-6 py-3 font-barlow text-lg font-semibold text-white hover:bg-primary-solid-hover"
      >
        Discuss your project <ArrowUpRight aria-hidden="true" size={19} />
      </a>
      <LazyBookingModal isOpen={booking} onClose={() => setBooking(false)} />
    </section>
  );
}
