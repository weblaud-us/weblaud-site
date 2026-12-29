import { useId, useRef, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion, useReducedMotion, type Transition, type Variants } from "framer-motion";
import { ArrowDown, ArrowLeftRight, ArrowUpRight, Check, CircleDot, Minus, Plus, Quote, ShieldCheck } from "lucide-react";
import { SERVICE_LINKS } from "~/data/home-content";
import { cn } from "~/lib/utils";
import { HomeSectionHeading } from "./homeSectionHeading";

type Preview = "workflow" | "voice" | "rag" | "ops" | "saas" | "mobile" | "cybersecurity";

interface Capability {
  id: string;
  number: string;
  title: string;
  /** Vertical label on the collapsed desktop strip. */
  shortTitle: string;
  description: string;
  outcome: string;
  stack: string[];
  stackLabel?: string;
  feeLabel?: string;
  preview: Preview;
}

const CAPABILITIES: Capability[] = [
  {
    id: "ai-workflows",
    number: "01",
    title: "AI workflow automation",
    shortTitle: "Workflow automation",
    description:
      "Cut repeat data entry and follow-ups. Pull details from emails and documents, update your systems, and send exceptions to a person.",
    outcome: "Less retyping",
    stack: ["LangChain", "OpenAI", "FastAPI"],
    preview: "workflow",
  },
  {
    id: "voice-ai",
    number: "02",
    title: "24/7 AI receptionists",
    shortTitle: "AI receptionists",
    description:
      "Handle after-hours and overflow calls. Book eligible appointments, route callers, and give your team a summary when they need to follow up.",
    outcome: "After-hours coverage",
    stack: ["ElevenLabs", "Twilio", "WebSockets"],
    preview: "voice",
  },
  {
    id: "rag-search",
    number: "03",
    title: "AI knowledge assistants",
    shortTitle: "Knowledge assistants",
    description:
      "Help staff find answers in approved company documents. Show the source so they can check it, and hand off questions the material can’t answer.",
    outcome: "Answers with sources",
    stack: ["LangChain", "Anthropic", "Gemini"],
    preview: "rag",
  },
  {
    id: "operations",
    number: "04",
    title: "Operations platforms and portals",
    shortTitle: "Ops Platforms",
    description:
      "Put approvals, records, and reporting in one place. Give staff and clients access to the work they need to see.",
    outcome: "Visible approval status",
    stack: ["React", "Next.js", "PostgreSQL"],
    preview: "ops",
  },
  {
    id: "b2b-saas",
    number: "05",
    title: "B2B SaaS and web apps",
    shortTitle: "B2B SaaS",
    description:
      "Launch the first version customers can use. Scope the core workflow, accounts, permissions, and billing around what that release needs.",
    outcome: "First usable release",
    stack: ["NestJS", "FastAPI", "Stripe"],
    preview: "saas",
  },
  {
    id: "mobile-apps",
    number: "06",
    title: "iOS and Android apps",
    shortTitle: "Mobile Apps",
    description:
      "Give customers or field teams an app that connects to your business systems. Build both platforms with Flutter and scope features like offline access where they matter.",
    outcome: "Shared Flutter codebase",
    stack: ["Flutter"],
    preview: "mobile",
  },
  {
    id: "cybersecurity",
    number: "07",
    title: "Cybersecurity",
    shortTitle: "Cybersecurity",
    description:
      "Find out which risks to fix first. We review your apps, APIs and cloud settings, verify agreed fixes and offer monthly support.",
    outcome: "Prioritized fixes",
    stack: ["Web apps", "APIs", "Cloud"],
    stackLabel: "Security review coverage",
    feeLabel: "One-time or monthly quote",
    preview: "cybersecurity",
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const OUTCOME_CHIP = "inline-flex w-fit rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400";
const ROW = "flex items-center justify-between gap-3 whitespace-nowrap rounded-lg border border-white/[0.06] bg-[var(--bg-surface,#12151A)] px-3 py-2";
const HIGHLIGHT_ROW = "flex items-center justify-between gap-3 whitespace-nowrap rounded-lg border border-primary/30 bg-primary/10 px-3 py-2";

/** A small sketch of what each build does once it is live. Decorative copy of
 *  the description, so it is hidden from assistive tech. */
function MicroPreview({ kind }: { kind: Preview }) {
  return (
    <div
      aria-hidden="true"
      className="flex min-h-[150px] flex-col justify-center rounded-2xl border border-white/[0.08] bg-black p-4 font-mono text-[11px] text-white shadow-inner xl:min-h-[180px] xl:p-5 xl:text-xs"
    >
      {kind === "workflow" && (
        <div className="space-y-2.5">
          <div className={ROW}>
            <span className="text-gray-400">Lead Ingestion</span>
            <span className="inline-flex items-center gap-1 text-emerald-400"><Check className="size-3" /> Verified</span>
          </div>
          <div className="flex items-center justify-center gap-1 text-primary"><ArrowDown className="size-3" /> AI Extraction</div>
          <div className={HIGHLIGHT_ROW}>
            <span>CRM &amp; ERP Sync</span>
            <span className="font-bold text-primary">Auto-Routed</span>
          </div>
        </div>
      )}

      {kind === "voice" && (
        <div className="space-y-4 text-center">
          <div className="flex h-10 items-center justify-center gap-1.5">
            {[40, 70, 100, 50, 80, 30, 90, 60].map((height, i) => (
              <span
                key={i}
                className="wl-wave w-1.5 rounded-full bg-primary"
                style={{ height: `${height}%`, animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-400/15 px-2.5 py-1 text-[10px] text-emerald-400">
            <CircleDot className="size-3" /> Active Call: Appointment Booked
          </span>
        </div>
      )}

      {kind === "rag" && (
        <div className="space-y-2.5">
          <div className={ROW}>
            <span className="truncate">Invoice_Q3_Audit.pdf</span>
            <span className="shrink-0 text-primary">Vectorized</span>
          </div>
          <div className={cn(HIGHLIGHT_ROW, "flex-col items-start gap-1")}>
            <span className="inline-flex items-center gap-1 text-[10px] text-gray-400"><Quote className="size-3" /> Citation Result</span>
            <span className="truncate">“Matched clause in Section 4.2”</span>
          </div>
        </div>
      )}

      {kind === "ops" && (
        <div className="space-y-2">
          {[
            ["PO-2041 · Inventory", "Approved"],
            ["PO-2042 · Field team", "Approved"],
            ["PO-2043 · Finance", "In review"],
          ].map(([label, status]) => (
            <div key={label} className={ROW}>
              <span className="truncate text-gray-400">{label}</span>
              <span className={cn("shrink-0", status === "Approved" ? "text-emerald-400" : "text-primary")}>{status}</span>
            </div>
          ))}
        </div>
      )}

      {kind === "saas" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Workspace setup</span>
            <span className="font-bold text-emerald-400">Ready</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface,#12151A)]">
            <div className="h-full w-3/4 rounded-full bg-primary" />
          </div>
          <p className="inline-flex items-center justify-end gap-1 text-right text-[10px] text-gray-400">
            Stripe Billing Active <Check className="size-3 text-emerald-400" />
          </p>
        </div>
      )}

      {kind === "mobile" && (
        <div className="flex items-center justify-center gap-4">
          {["iOS App", "Android App"].map((platform, i) => (
            <div key={platform} className="contents">
              {i === 1 && <ArrowLeftRight className="size-4 text-primary" />}
              <div className="rounded-lg border border-white/10 bg-[var(--bg-surface,#12151A)] px-3 py-2 text-center">
                <p className="text-[10px] text-gray-400">{platform}</p>
                <p className="font-bold text-emerald-400">Synced</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {kind === "cybersecurity" && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-gray-400">
            <ShieldCheck className="size-4 text-primary" /> Sample access review
          </div>
          <div className={cn(HIGHLIGHT_ROW, "flex-col items-start gap-1 whitespace-normal")}>
            <span>Unused admin account</span>
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <Check className="size-3" /> Access removal verified
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function StackChips({ stack, stackLabel = "Built with" }: Pick<Capability, "stack" | "stackLabel">) {
  return (
    <ul aria-label={stackLabel} className="flex flex-wrap gap-2">
      {stack.map((tool) => (
        <li
          key={tool}
          className="rounded-md border border-white/[0.08] bg-[var(--bg-elevated,#1A1E26)] px-3 py-1 font-mono text-xs text-white"
        >
          {tool}
        </li>
      ))}
    </ul>
  );
}

function ServiceLink({ service }: { service: Preview }) {
  const { to, label } = SERVICE_LINKS[service];
  return (
    <Link
      to={to}
      className="group inline-flex min-h-11 items-center gap-1.5 rounded-sm font-barlow text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      {label}
      <ArrowUpRight aria-hidden="true" className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-px motion-safe:group-hover:-translate-y-px" />
    </Link>
  );
}

const CoreCapabilities = () => {
  const [active, setActive] = useState(CAPABILITIES[0]);
  const baseId = useId();
  const focusPending = useRef(false);

  // The strip that was pressed is replaced by the open card's content, so focus
  // follows it to the new heading. A ref callback focuses the heading the
  // moment it mounts, rather than guessing at the animation timing.
  const openFromStrip = (capability: Capability) => {
    focusPending.current = true;
    setActive(capability);
  };
  const titleRef = (el: HTMLHeadingElement | null) => {
    if (el && focusPending.current) {
      focusPending.current = false;
      el.focus({ preventScroll: true });
    }
  };

  // flexGrow is not a transform, so MotionConfig's reducedMotion="user" in
  // root.tsx does not cover it; every transition here checks for itself.
  const reduce = useReducedMotion();
  // Keep the width animation brief when a visitor switches service.
  const widthSpring: Transition = reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 40 };
  // The open card's content waits for the width to get going, then rises in
  // row by row; it leaves with a quick fade so collapsing feels snappy.
  const contentVariants: Variants = {
    hidden: {},
    show: { transition: { delayChildren: reduce ? 0 : 0.08, staggerChildren: reduce ? 0 : 0.04 } },
    exit: { opacity: 0, transition: { duration: reduce ? 0 : 0.1 } },
  };
  const itemVariants: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 10 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.28, ease: EASE } },
  };
  const previewVariants: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 10, scale: reduce ? 1 : 0.97 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: reduce ? 0 : 0.32, ease: EASE } },
  };

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-title"
      className="scroll-mt-24 bg-black px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <HomeSectionHeading
          eyebrow="Services"
          title="AI, custom software and cybersecurity"
          titleId="capabilities-title"
          className="mb-7 md:mb-9"
        />

        {/* Desktop: strips stay in order and the open card fills the remaining width. */}
        <ul
          aria-label="Capabilities"
          className="hidden h-[410px] w-full gap-2 lg:flex xl:h-[420px]"
        >
          {CAPABILITIES.map((cap) => {
            const isOpen = cap.id === active.id;
            const panelId = `${baseId}-desk-${cap.id}`;
            return (
              <motion.li
                key={cap.id}
                initial={false}
                animate={{ flexGrow: isOpen ? 1 : 0 }}
                transition={widthSpring}
                className={cn(
                  "relative min-w-0 basis-12 overflow-hidden rounded-3xl border bg-[var(--bg-surface,#12151A)] transition-[border-color,box-shadow] duration-300 xl:basis-14 2xl:basis-16",
                  isOpen ? "border-primary/40 shadow-2xl shadow-black/40" : "border-white/[0.08] hover:border-primary/50",
                )}
              >
                {/* Glow on the open card. A radial gradient, not a blur filter:
                    a blurred layer re-rasterises on every frame of the width
                    spring, a gradient is nearly free to repaint. */}
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: reduce ? 0 : 0.4 } }}
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-16 size-[32rem] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-primary)_10%,transparent)_0%,transparent_70%)]"
                  />
                )}

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    // Wider than the item while it grows, so text never reflows
                    // mid-animation; overflow-hidden on the item clips it.
                    <motion.div
                      key="open"
                      id={panelId}
                      role="region"
                      aria-labelledby={`${panelId}-title`}
                      variants={contentVariants}
                      initial="hidden"
                      animate="show"
                      exit="exit"
                      className="absolute inset-y-0 left-0 z-10 flex w-full min-w-[560px] flex-col justify-between p-6 xl:min-w-[780px] xl:p-8"
                    >
                      <motion.div variants={itemVariants} className="flex items-center justify-between gap-3">
                        <span aria-hidden="true" className="font-mono text-3xl font-bold text-primary">{cap.number}</span>
                        <span className={OUTCOME_CHIP}>{cap.outcome}</span>
                      </motion.div>

                      <div className="my-auto grid grid-cols-12 items-center gap-6 xl:gap-8">
                        <div className="col-span-6 space-y-3 xl:col-span-7 xl:space-y-4">
                          <motion.h3
                            variants={itemVariants}
                            id={`${panelId}-title`}
                            ref={titleRef}
                            tabIndex={-1}
                            className="font-barlow text-2xl font-bold tracking-tight text-white outline-none xl:text-3xl"
                          >
                            {cap.title}
                          </motion.h3>
                          <motion.p variants={itemVariants} className="text-sm leading-relaxed text-gray-400 xl:text-base">
                            {cap.description}
                          </motion.p>
                          <motion.div variants={itemVariants} className="pt-2">
                            <StackChips stack={cap.stack} stackLabel={cap.stackLabel} />
                          </motion.div>
                        </div>
                        <motion.div variants={previewVariants} className="col-span-6 xl:col-span-5">
                          <MicroPreview kind={cap.preview} />
                        </motion.div>
                      </div>

                      <motion.div
                        variants={itemVariants}
                        className="flex items-center justify-between gap-3 border-t border-white/[0.08] pt-3"
                      >
                        <span className="font-mono text-xs text-gray-400">{cap.feeLabel ?? "Fixed fee for agreed scope"}</span>
                        <ServiceLink service={cap.preview} />
                      </motion.div>
                    </motion.div>
                  ) : (
                    <motion.button
                      key="strip"
                      type="button"
                      onClick={() => openFromStrip(cap)}
                      aria-label={`Show ${cap.title}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { duration: reduce ? 0 : 0.25, delay: reduce ? 0 : 0.15 } }}
                      exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.1 } }}
                      whileHover="hover"
                      whileTap={reduce ? undefined : { scale: 0.98 }}
                      className="group absolute inset-0 flex cursor-pointer flex-col items-center justify-between px-2 py-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                    >
                      <span className="font-mono text-sm font-bold text-gray-400 transition-colors duration-200 group-hover:text-primary">
                        {cap.number}
                      </span>
                      <motion.span
                        variants={{ hover: { y: reduce ? 0 : -2 } }}
                        className="rotate-180 whitespace-nowrap py-4 font-barlow text-sm font-semibold tracking-wide text-white [writing-mode:vertical-rl]"
                      >
                        {cap.shortTitle}
                      </motion.span>
                      <motion.span
                        variants={{ hover: { scale: reduce ? 1 : 1.5 } }}
                        className="size-2 rounded-full bg-[var(--bg-elevated,#1A1E26)] transition-colors duration-200 group-hover:bg-primary"
                      />
                    </motion.button>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ul>

        {/* Below lg: a stacked accordion with one card open at a time. */}
        <ul className="space-y-3 lg:hidden">
          {CAPABILITIES.map((cap) => {
            const isOpen = cap.id === active.id;
            const panelId = `${baseId}-${cap.id}`;
            return (
              <li
                key={cap.id}
                className={cn(
                  "overflow-hidden rounded-2xl border bg-[var(--bg-surface,#12151A)] transition-colors duration-200",
                  isOpen ? "border-primary/40" : "border-white/[0.08]",
                )}
              >
                <h3>
                  <button
                    type="button"
                    onClick={() => setActive(cap)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 p-5 text-left font-barlow font-bold text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                  >
                    <span className="flex items-center gap-3">
                      <span aria-hidden="true" className="font-mono text-sm text-primary">{cap.number}</span>
                      <span className="text-base">{cap.title}</span>
                    </span>
                    {isOpen ? (
                      <Minus aria-hidden="true" className="size-5 shrink-0 text-primary" />
                    ) : (
                      <Plus aria-hidden="true" className="size-5 shrink-0 text-gray-400" />
                    )}
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
                    >
                      <div className="space-y-4 border-t border-white/[0.08] px-5 pb-5 pt-4">
                        <span className={OUTCOME_CHIP}>{cap.outcome}</span>
                        <p className="text-sm leading-relaxed text-gray-400">{cap.description}</p>
                        <MicroPreview kind={cap.preview} />
                        <StackChips stack={cap.stack} stackLabel={cap.stackLabel} />
                        <ServiceLink service={cap.preview} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default CoreCapabilities;
