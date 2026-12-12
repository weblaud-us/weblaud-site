import {
  Layers,
  GitBranch,
  CalendarCheck,
  LayoutDashboard,
  Boxes,
  Users,
  Workflow,
  ClipboardCheck,
  Link2,
  ListChecks,
  Network,
  ShieldCheck,
  FileText,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useScrollSteps } from "~/hooks/useScrollSteps";
import AnimatedGridBg from "../ui/animated-grid-bg";
import VerticalTabs from "../ui/vertical-tabs";
import { HomeSectionHeading } from "./homeSectionHeading";
import { processArt } from "./processIllustrations";
import { useSafeReducedMotion } from "./heroMotion";

interface FeatureItem {
  name: string;
  icon: LucideIcon;
}

interface TabContent {
  id: number;
  label: string;
  title: string;
  description: string;
  features: FeatureItem[];
  color: string;
}

const tabsData: TabContent[] = [
  {
    id: 1,
    label: "Pick the job",
    title: "Pick the first job to fix",
    description:
      "Show us how the work gets done today. We’ll agree what a useful first release should do.",
    features: [
      { name: "Current workflow", icon: Workflow },
      { name: "Tools and data involved", icon: Link2 },
      { name: "Where work gets held up", icon: Network },
      { name: "Goal for the first release", icon: Layers },
    ],
    color: "#0a84ff",
  },
  {
    id: 2,
    label: "Approve scope",
    title: "Approve the scope and fee",
    description:
      "Get a written proposal with deliverables, milestones, what we need from you, and how you’ll decide the work is ready.",
    features: [
      { name: "Scope and deliverables", icon: Boxes },
      { name: "Fixed fee and milestones", icon: CalendarCheck },
      { name: "Access and dependencies", icon: Link2 },
      { name: "Acceptance criteria", icon: ListChecks },
    ],
    color: "#ff7a00",
  },
  {
    id: 3,
    label: "Review the build",
    title: "Review working software",
    description:
      "See it at agreed checkpoints. Test it with the people who will use it. If the scope changes, approve the revised fee and dates before the extra work begins.",
    features: [
      { name: "Demos at agreed checkpoints", icon: LayoutDashboard },
      { name: "Review with the people using it", icon: Users },
      { name: "Test integrations and exceptions", icon: ShieldCheck },
      { name: "Approve any scope changes", icon: ClipboardCheck },
    ],
    color: "#00f5d4",
  },
  {
    id: 4,
    label: "Launch and hand over",
    title: "Launch and take handover",
    description:
      "Get the custom source code, deployment instructions, and the agreed handover. If you want ongoing support, we’ll scope it separately.",
    features: [
      { name: "Custom source code", icon: GitBranch },
      { name: "Deployment instructions", icon: FileText },
      { name: "Agreed account access", icon: Link2 },
      { name: "Optional maintenance and monitoring", icon: Workflow },
    ],
    color: "#22c55e",
  },
];

const tabs = tabsData.map(({ id, label, color }) => ({ id, title: label, color }));

const OurSpeciality = () => {
  const { trackRef, index, goTo } = useScrollSteps<HTMLElement>(tabsData.length);
  const reduce = useSafeReducedMotion();

  const activeContent = tabsData[index];
  const ActiveArt = processArt[activeContent.id];

  const selectStep = (id: number | string) => {
    const next = tabsData.findIndex((tab) => tab.id === id);
    if (next >= 0 && next !== index) goTo(next);
  };

  return (
    <section
      ref={trackRef}
      id="process"
      aria-labelledby="process-title"
      className="relative scroll-mt-24 overflow-clip bg-black px-4 py-12 text-white sm:py-16 md:px-6 pin:h-[260svh] pin:py-0"
    >
      <div className="relative pin:sticky pin:top-0 pin:flex pin:h-svh pin:flex-col pin:justify-center pin:pt-20 pin:pb-8 pin-compact:pb-3">
        {/* Ambient section glow */}
        <div
          className="pointer-events-none absolute inset-0 transition-colors duration-700 ease-out"
          style={{
            background: `radial-gradient(ellipse 65% 45% at 65% 50%, ${activeContent.color}15 0%, transparent 70%)`,
          }}
        />

        <div className="max-w-7xl mx-auto w-full relative z-10">
          <HomeSectionHeading
            eyebrow="Process"
            title="How your project goes from brief to launch"
            titleId="process-title"
            className="mb-7 md:mb-9 pin-compact:mb-5 pin-compact:[&>div]:mb-3 pin-compact:[&_h2]:max-w-none pin-compact:[&_h2]:text-4xl"
          />

          {/* Main Content Row */}
          <div className="flex w-full flex-col items-start gap-6 lg:flex-row lg:items-center lg:gap-8">
            {/* Left: Vertical Tabs */}
            <div className="w-full lg:w-auto lg:shrink-0">
              <VerticalTabs
                tabs={tabs}
                activeTab={activeContent.id}
                onTabChange={selectStep}
                className="pin-compact:gap-1.5"
                showTitleOnMobile
              />
            </div>

            {/* Right: Content Card with 3D Stack Effect */}
            <div className="w-full lg:flex-1 min-w-0 relative">
              {/* Physical stacked card deck shadow layers */}
              <div
                className="absolute -bottom-2.5 left-3 right-3 h-full rounded-2xl md:rounded-3xl border border-white/[0.05] bg-white/[0.015] pointer-events-none transition-all duration-500 z-0"
                style={{ transform: "scale(0.98)" }}
              />
              <div
                className="absolute -bottom-5 left-6 right-6 h-full rounded-2xl md:rounded-3xl border border-white/[0.025] bg-white/[0.008] pointer-events-none transition-all duration-500 z-0"
                style={{ transform: "scale(0.96)" }}
              />

              {/* No backdrop-blur: behind the card is only a smooth gradient, so
                  it changed nothing visible but re-blurred on every step change. */}
              <div className="relative z-10 rounded-2xl md:rounded-3xl overflow-hidden w-full border border-white/[0.09] bg-white/[0.03] shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
                <AnimatedGridBg />

                {/* Ambient glows: radial gradients of currentColor rather than
                    blur filters, so the colour can still ease between steps
                    without re-rasterising a 100px blur every frame. */}
                <div
                  className="absolute -top-48 -left-48 w-[32rem] h-[32rem] rounded-full pointer-events-none transition-colors duration-700 ease-out bg-[radial-gradient(circle,currentColor_0%,transparent_70%)]"
                  style={{ color: `${activeContent.color}35` }}
                />
                <div
                  className="absolute -bottom-40 -right-40 w-[28rem] h-[28rem] rounded-full pointer-events-none transition-colors duration-700 ease-out bg-[radial-gradient(circle,currentColor_0%,transparent_70%)]"
                  style={{ color: `${activeContent.color}25` }}
                />

                {/* Framer Motion animated card content with smooth GPU transitions */}
                <div className="relative z-10 flex min-h-[340px] flex-col justify-center overflow-hidden p-5 sm:p-6 md:min-h-[380px] md:p-8 pin-compact:min-h-0 pin-compact:p-5">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeContent.id}
                      initial={reduce ? false : {
                        opacity: 0,
                        y: 8,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: {
                          duration: reduce ? 0 : 0.28,
                          ease: [0.16, 1, 0.3, 1],
                        },
                      }}
                      exit={{
                        opacity: 0,
                        y: reduce ? 0 : -8,
                        transition: {
                          duration: reduce ? 0 : 0.16,
                          ease: [0.16, 1, 0.3, 1],
                        },
                      }}
                      className="w-full flex flex-col justify-center transform-gpu"
                    >
                      {/* Title + Description */}
                      <div className="mb-5 pin-compact:mb-4">
                        <h3
                          className="mb-2 font-barlow text-xl font-bold tracking-wide transition-colors duration-300 md:text-2xl pin-compact:text-xl"
                          style={{ color: activeContent.color }}
                        >
                          {activeContent.title}
                        </h3>
                        <p className="max-w-2xl text-sm font-normal leading-relaxed text-gray-300/90 md:text-base pin-compact:text-sm">
                          {activeContent.description}
                        </p>
                      </div>

                      {/* Features + Image Grid */}
                      <div className="grid md:grid-cols-2 gap-6 md:gap-8 items-center">
                        <div className="flex flex-col gap-2.5">
                          {activeContent.features.map((feature) => {
                            const Icon = feature.icon;
                            return (
                              <div
                                key={feature.name}
                                className="feature-card group relative flex cursor-default select-none items-center justify-between gap-3.5 overflow-hidden rounded-xl border border-white/[0.1] bg-white/[0.06] px-3 py-2 shadow-[0_4px_20px_rgba(0,0,0,0.3)] transition-colors duration-300 hover:bg-white/[0.1] md:rounded-2xl md:px-4"
                                style={
                                  {
                                    "--active-color": activeContent.color,
                                  } as React.CSSProperties
                                }
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div
                                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 border"
                                    style={{
                                      backgroundColor: `${activeContent.color}15`,
                                      borderColor: `${activeContent.color}40`,
                                      color: activeContent.color,
                                      boxShadow: `0 0 12px ${activeContent.color}20`,
                                    }}
                                  >
                                    <Icon className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                                  </div>
                                  <span className="text-gray-100 text-sm font-medium group-hover:text-white transition-colors duration-300">
                                    {feature.name}
                                  </span>
                                </div>
                                <div
                                  className="w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shrink-0"
                                  style={{
                                    backgroundColor: `${activeContent.color}25`,
                                    color: activeContent.color,
                                    boxShadow: `0 0 8px ${activeContent.color}40`,
                                  }}
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="hidden md:flex items-center justify-center">
                          <div className="relative mx-auto w-full max-w-[280px] transform-gpu pin-compact:max-w-[230px]">
                            <div
                              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full opacity-20 pointer-events-none bg-[radial-gradient(circle,currentColor_0%,transparent_70%)]"
                              style={{ color: activeContent.color }}
                            />
                            <div className="relative z-10">
                              <ActiveArt color={activeContent.color} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OurSpeciality;

