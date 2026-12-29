import { ArrowUpRight, Compass } from "lucide-react";
import { Link } from "react-router";
import { DIGITAL_PARTNER_PATH } from "~/data/landing/links";

export const PARTNER_SUMMARY =
  "One Weblaud manager coordinates your marketing, software, automation and security. Agree on priorities together and see what changed each month.";

export function DigitalPartnerFeature() {
  return (
    <section aria-labelledby="digital-partner-heading" className="bg-black px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 rounded-3xl border border-primary/25 bg-linear-to-r from-primary/10 to-card-bg p-6 sm:p-9 lg:flex-row lg:items-center lg:justify-between lg:p-12">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-primary">
            <Compass aria-hidden="true" className="size-4" />Digital Partnership
          </p>
          <h2 id="digital-partner-heading" className="mt-3 font-barlow text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            Your external digital department
          </h2>
          <p className="mt-3 leading-relaxed text-gray-300">{PARTNER_SUMMARY}</p>
        </div>
        <Link
          to={DIGITAL_PARTNER_PATH}
          className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-full bg-primary-solid px-5 py-3 font-barlow font-semibold text-white transition-colors hover:bg-primary-solid-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary lg:self-center"
        >
          Explore Digital Partnership <ArrowUpRight aria-hidden="true" className="size-5 shrink-0" />
        </Link>
      </div>
    </section>
  );
}
