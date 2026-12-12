import { ArrowUpRight, CalendarDays, Loader2, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { track } from "~/lib/analytics";
import { BOOKING_URL } from "~/lib/constants";

// Zcal's iframe embed of the same invite every booking link points at.
const BOOKING_EMBED_URL = `${BOOKING_URL}?showBackground=1&embed=1&embedType=iframe`;

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BookingModal = ({ isOpen, onClose }: BookingModalProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);
    track("book_call_click", { location: window.location.pathname });
  }, [isOpen]);

  return (
    <Dialog.Root open={isOpen} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[9998] bg-[#020617]/65 backdrop-blur-sm motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200" />
        <Dialog.Content
          data-lenis-prevent
          onOpenAutoFocus={() => {
            opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener.current?.focus();
          }}
          className="fixed inset-x-0 bottom-0 z-[9999] mx-auto flex h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-card-bg shadow-[0_28px_84px_rgba(2,6,23,0.38)] outline-none motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200 sm:bottom-auto sm:top-1/2 sm:h-[86dvh] sm:w-[calc(100%-2rem)] sm:-translate-y-1/2 sm:rounded-3xl"
        >
          <header className="relative flex shrink-0 items-start gap-3 border-b border-white/10 bg-linear-to-r from-primary/[0.08] to-transparent p-4 pr-16 sm:items-center sm:gap-4 sm:px-6 sm:pr-20">
            <span className="hidden size-11 shrink-0 place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary min-[375px]:grid sm:size-12" aria-hidden="true">
              <CalendarDays className="size-5" />
            </span>
            <div>
              <Dialog.Title className="font-barlow text-xl font-bold tracking-tight text-white sm:text-2xl">
                Choose a time to talk
              </Dialog.Title>
              <Dialog.Description className="mt-1 font-barlow text-sm leading-relaxed text-gray-300">
                We’ll discuss what you want to fix, what tools are involved, and what a first release could cover.
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close booking calendar"
              className="absolute right-3 top-3 grid size-11 cursor-pointer place-items-center rounded-xl border border-white/10 bg-card-bg text-gray-400 transition-colors hover:border-primary/30 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:right-4 sm:top-4"
          >
              <X className="size-5" aria-hidden="true" />
            </Dialog.Close>
          </header>
          <div className="relative min-h-0 flex-1 bg-[#fff]">
            {isLoading && (
              <div role="status" className="absolute inset-0 z-10 grid place-items-center bg-card-bg">
                <Loader2 className="size-8 text-primary motion-safe:animate-spin" aria-hidden="true" />
                <span className="sr-only">Loading booking calendar</span>
              </div>
            )}
            <iframe
              src={BOOKING_EMBED_URL}
              title="Book a call with Weblaud"
              className="h-full w-full border-0"
              style={{ pointerEvents: "auto" }}
              tabIndex={isLoading ? -1 : undefined}
              onLoad={() => setIsLoading(false)}
            />
          </div>
          <div className="flex shrink-0 justify-end border-t border-white/10 px-4 sm:px-6">
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-sm font-barlow text-sm font-medium text-gray-400 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Open calendar in a new tab
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
