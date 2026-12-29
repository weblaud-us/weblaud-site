import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight, ArrowUpRight, CalendarX2, Check, CircleCheck, Clock3,
  Compass, Megaphone, PanelsTopLeft, PhoneIncoming, RotateCcw, ShieldCheck, Workflow,
} from "lucide-react";
import { LazyBookingModal } from "~/components/ui/lazy-booking-modal";
import { handoffDemo, partnerRoadmap } from "~/data/landing/digital-partner";
import { formatIsoDate } from "~/lib/dates";
import { landingCtas, landingUpdatedAt } from "~/lib/landing-schema";
import type { LandingPageConfig } from "~/lib/types";
import { LandingFrame } from "./IntentLandingPage";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";
const heading = "text-balance font-barlow text-3xl font-bold leading-[1.08] tracking-tight sm:text-4xl";
const areaIcons = [Compass, Megaphone, PanelsTopLeft, Workflow, ShieldCheck];

function HandoffDemo() {
  const [recovered, setRecovered] = useState(false);
  const icons = [PhoneIncoming, CalendarX2, recovered ? CircleCheck : Clock3];
  return (
    <section aria-labelledby="handoff-heading" className="overflow-hidden rounded-3xl border border-primary/25 bg-card-bg shadow-xl shadow-primary/5">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-linear-to-r from-primary/10 to-transparent px-5 py-4 sm:px-7">
        <h2 id="handoff-heading" className="font-barlow text-lg font-semibold">{handoffDemo.heading}</h2>
        <svg viewBox="0 0 118 40" aria-hidden="true" className="w-20 shrink-0 text-primary sm:w-28">
          {[4, 8, 6, 12, 22, 10, 17, 30, 38, 24, 10, 7, 16, 31, 21, 12, 4, 10, 18, 6, 10, 6, 4].map((h, i) => (
            <path key={i} d={`M${i * 5 + 4} ${(40 - h) / 2}v${h}`} stroke="currentColor" strokeLinecap="round" strokeWidth="2.5" />
          ))}
        </svg>
      </div>
      <div className="p-5 sm:p-7">
        <ol className="space-y-5">
          {handoffDemo.steps.map((step, i) => {
            const Icon = icons[i];
            const last = i === handoffDemo.steps.length - 1;
            return (
              <li key={step.title} className="relative flex gap-4">
                {!last && <span aria-hidden="true" className="absolute top-11 -bottom-4 left-5 border-l border-dashed border-white/25" />}
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${last && recovered ? "bg-emerald-400/10 text-emerald-400" : "bg-primary/10 text-primary"}`}>
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div aria-live={last ? "polite" : undefined} aria-atomic={last || undefined} className="min-h-16 flex-1">
                  {last && !recovered && <p className="pt-2 font-semibold text-gray-400">{handoffDemo.waiting}</p>}
                  <div hidden={last && !recovered}>
                    <p className="font-semibold">{step.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-gray-400">{step.body}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          onClick={() => setRecovered(!recovered)}
          className={`mt-5 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3 text-sm font-semibold transition-colors hover:bg-primary/20 ${focus}`}
        >
          {recovered ? <RotateCcw aria-hidden="true" size={16} /> : <Workflow aria-hidden="true" size={17} />}
          {recovered ? handoffDemo.reset : handoffDemo.action}
        </button>
      </div>
    </section>
  );
}

export default function DigitalPartnerPage({ config }: { config: LandingPageConfig }) {
  const [booking, setBooking] = useState(false);
  const { primary, secondary } = landingCtas(config);
  const updated = landingUpdatedAt(config);

  return (
    <LandingFrame config={config}>
      <header className="grid items-center gap-10 lg:grid-cols-[1.23fr_1fr] lg:gap-14">
        <div>
          <p className="flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-widest text-primary">
            <span aria-hidden="true" className="size-2 rounded-full bg-primary" />{config.badge}
          </p>
          <h1 className="mt-5 max-w-xl text-balance font-barlow text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-[1.02] tracking-tight">
            {config.h1}
          </h1>
          <p className="mt-6 max-w-xl leading-relaxed text-gray-300 sm:text-lg">{config.subhead}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href={primary.to}
              onClick={(event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                setBooking(true);
              }}
              className={`inline-flex min-h-13 items-center justify-center gap-3 rounded-full bg-primary-solid px-6 font-barlow font-semibold text-white transition-colors hover:bg-primary-solid-hover ${focus}`}
            >
              {primary.label}<ArrowUpRight aria-hidden="true" size={18} />
            </a>
            <Link className={`inline-flex min-h-12 items-center gap-2 font-barlow font-semibold hover:text-primary ${focus}`} to={secondary.to}>
              {secondary.label}<ArrowRight aria-hidden="true" size={17} />
            </Link>
          </div>
          <p className="mt-4 text-xs text-gray-400">Updated <time dateTime={updated}>{formatIsoDate(updated)}</time></p>
        </div>
        <HandoffDemo />
      </header>

      <section aria-labelledby="partner-areas" className="grid items-start gap-8 border-t border-white/10 pt-12 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <h2 id="partner-areas" className={heading}>{config.cardsTitle}</h2>
        <ul className="divide-y divide-white/10">
          {config.featureCards?.map((item, i) => {
            const Icon = areaIcons[i] ?? Check;
            return (
              <li key={item.title} className="grid items-start gap-2 py-5 first:pt-0 sm:grid-cols-[9rem_1fr] sm:gap-5">
                <h3 className="flex items-center gap-3 font-barlow text-xl font-semibold">
                  <Icon className="size-5 text-primary" aria-hidden="true" />{item.title}
                </h3>
                <p className="leading-relaxed text-gray-300">{item.body}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="partner-assessment" className="rounded-3xl border border-primary/20 bg-linear-to-br from-primary/10 to-card-bg p-6 sm:p-10">
        <h2 id="partner-assessment" className={heading}>{config.ragHeading}</h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-gray-300">{config.ragAnswer}</p>
        <h3 className="mt-9 font-barlow text-2xl font-semibold">{partnerRoadmap.heading}</h3>
        <ol className="mt-5 grid gap-6 md:grid-cols-3">
          {partnerRoadmap.steps.map((step) => (
            <li key={step.title} className="relative border-t border-primary/40 pt-5">
              <span className="absolute -top-1 left-0 size-2 rounded-full bg-primary" aria-hidden="true" />
              <h4 className="font-semibold text-primary">{step.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-gray-300 sm:text-base">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {config.serviceOptions && (
        <section aria-labelledby="partner-support">
          <h2 id="partner-support" className={heading}>{config.serviceOptions.heading}</h2>
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {config.serviceOptions.items.map((item) => (
              <div key={item.title} className="rounded-2xl border border-white/10 bg-card-bg p-6">
                <h3 className="font-barlow text-2xl font-semibold">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-gray-300">{item.body}</p>
              </div>
            ))}
          </div>
          <Link to={secondary.to} className={`mt-5 inline-flex min-h-12 items-center gap-2 font-semibold text-primary hover:underline ${focus}`}>
            {secondary.label} <ArrowRight aria-hidden="true" size={17} />
          </Link>
        </section>
      )}
      <LazyBookingModal isOpen={booking} onClose={() => setBooking(false)} />
    </LandingFrame>
  );
}
