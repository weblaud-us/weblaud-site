import { useBlurAnimation } from "~/hooks/useBlurAnimation";
import { getBlurAnimationClasses } from "~/lib/animations";
import { Zap, Users, ShieldCheck, Clock } from "lucide-react";
import { HomeSectionHeading } from "./homeSectionHeading";

const reasons = [
  {
    category: "Team",
    title: "Talk to the engineers building it",
    description: "Work directly with senior engineers on scope, decisions, and demos.",
    icon: Users,
    detailLabel: "Reviews",
    detail: "Agreed checkpoints",
  },
  {
    category: "Pricing",
    title: "Agree the fee before work begins",
    description: "You approve the fixed fee for the agreed work. For changes, you see the revised scope, fee, and schedule before signing off.",
    icon: Clock,
    detailLabel: "Changes",
    detail: "Written approval",
  },
  {
    category: "Ownership",
    title: "Own the custom work",
    description: "You get the project IP, source code, and agreed handover. We identify the third-party services and licenses your system uses.",
    icon: ShieldCheck,
    detailLabel: "Handover",
    detail: "Code and docs",
  },
  {
    category: "AI review",
    title: "Know how the system handles exceptions",
    description: "For AI features, we agree what the system can do on its own, what it sends to a person, and how we’ll test it.",
    icon: Zap,
    detailLabel: "Escalation",
    detail: "Human review",
  },
];

const WhyChooseUs = () => {
  const [cardsRef, areCardsVisible] = useBlurAnimation();

  return (
    <section id="why-weblaud" className="scroll-mt-24 bg-black px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10">
        <HomeSectionHeading eyebrow="Working with Weblaud" title="What you can hold us to" />

        <div
          ref={cardsRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5"
        >
          {reasons.map((reason, index) => {
            const Icon = reason.icon;
            return (
              <div
                key={reason.title}
                style={{ transitionDelay: `${index * 90}ms` }}
                className={`group relative flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-card-bg p-6 hover:border-primary/40 lg:p-7 ${getBlurAnimationClasses(areCardsVisible)}`}
              >
                <div>
                  <div className="mb-4 flex size-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-primary transition-colors group-hover:border-primary/30 group-hover:bg-primary/10 sm:mb-6">
                    <Icon aria-hidden="true" className="size-5" />
                  </div>
                  <p className="mb-2 font-mono text-[11px] font-medium uppercase tracking-wider text-primary">{reason.category}</p>
                  <h3 className="mb-2 font-barlow text-lg font-bold tracking-tight text-white">{reason.title}</h3>
                  <p className="mb-4 font-barlow text-sm leading-relaxed text-gray-400">{reason.description}</p>
                </div>
                <dl className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-white/[0.08] pt-3 font-mono text-[11px] sm:pt-4">
                  <dt className="uppercase tracking-wider text-gray-400">{reason.detailLabel}</dt>
                  <dd className="font-medium text-primary">{reason.detail}</dd>
                </dl>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;




