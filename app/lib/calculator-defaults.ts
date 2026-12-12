import type { CalculatorConfig, RateOption } from "./types";

/**
 * Used when the API is unreachable or returns an unconfigured document, so the
 * wizard degrades to a usable, honest estimate instead of rendering an empty
 * shell. Keep IDs and rates in step with CALCULATOR_CONFIG_SEED in
 * backend/scripts/migrate-content.ts.
 */
export const DEFAULT_CALCULATOR_CONFIG: CalculatorConfig = {
  baseCost: 4500,
  rangeSpreadPct: 0.28,
  roundToNearest: 500,
  projectTypes: [
    {
      id: "operations",
      title: "Run work in one place",
      desc: "Build an internal tool or portal for records, approvals, and reporting.",
      weeks: 6,
      costMultiplier: 1.0,
    },
    {
      id: "webapp",
      title: "Launch a web app",
      desc: "Give customers a portal or a product they can use in a browser.",
      weeks: 8,
      costMultiplier: 1.25,
    },
    {
      id: "mobile",
      title: "Launch a mobile app",
      desc: "Build an iOS and Android app with the systems it needs behind the scenes.",
      weeks: 8,
      costMultiplier: 1.3,
    },
    {
      id: "ai",
      title: "Automate work with AI",
      desc: "Handle documents, answer questions from your data, or automate a defined workflow.",
      weeks: 10,
      costMultiplier: 1.5,
    },
  ],
  features: [
    {
      id: "auth",
      title: "Accounts and permissions",
      desc: "Let people sign in and control what each role can see or change.",
      weeks: 1,
      costMultiplier: 0.1,
    },
    {
      id: "payments",
      title: "Payments and subscriptions",
      desc: "Take payments, invoice customers, or handle recurring billing.",
      weeks: 1,
      costMultiplier: 0.15,
    },
    {
      id: "ai_integration",
      title: "AI features",
      desc: "Add search, summaries, or predictions.",
      weeks: 2,
      costMultiplier: 0.25,
    },
    {
      id: "realtime",
      title: "Live updates",
      desc: "Show messages, notifications, or changing data as they happen.",
      weeks: 1.5,
      costMultiplier: 0.2,
    },
    {
      id: "integrations",
      title: "Connect existing tools",
      desc: "Move data between the app and tools you already use, such as your CRM or accounting software.",
      weeks: 1.5,
      costMultiplier: 0.15,
    },
    {
      id: "mobile_sync",
      title: "Work offline",
      desc: "Let field teams keep working without a connection and sync their changes when they reconnect.",
      weeks: 2,
      costMultiplier: 0.2,
    },
  ],
  timelineSpeeds: [
    {
      id: "standard",
      label: "Standard timeline",
      multiplier: 1.0,
      desc: "Plan the launch around the agreed scope and review milestones.",
      weeksOffset: 0,
    },
    {
      id: "expedited",
      label: "Earlier target",
      multiplier: 1.25,
      desc: "An earlier launch may need more engineering capacity. We’ll check what’s feasible and available during scoping.",
      weeksOffset: -2,
    },
  ],
};

type EarlierOptionCopy = { title: string; descriptions: readonly string[] };

// Match only the exact seed and reviewed CMS strings for each option. The
// public estimator can translate these defaults without rewriting custom copy
// or mutating the stored configuration used by the lead and estimate emails.
const EARLIER_PROJECT_COPY: Record<string, EarlierOptionCopy> = {
  operations: {
    title: "Operations Platform / Admin Portal",
    descriptions: [
      "Custom internal dashboards, RBAC workflows, data management to replace spreadsheets.",
      "Internal dashboards, permissions, records and approval workflows.",
    ],
  },
  webapp: {
    title: "SaaS & Web Application",
    descriptions: [
      "Customer-facing portal, subscription engine, high-concurrency cloud web app.",
      "Customer-facing application, accounts and subscription features.",
    ],
  },
  mobile: {
    title: "Mobile App & Backend",
    descriptions: [
      "iOS & Android mobile apps paired with scalable cloud microservices.",
      "iOS and Android application with supporting backend APIs.",
    ],
  },
  ai: {
    title: "AI & Machine Learning Engine",
    descriptions: [
      "Custom RAG pipelines, predictive analytics, automated decision-making models.",
      "Search, document processing or another defined AI workflow.",
    ],
  },
};

const EARLIER_FEATURE_COPY: Record<string, EarlierOptionCopy> = {
  auth: { title: "User Auth & Multi-Role RBAC", descriptions: ["SSO, OAuth, granular permissions"] },
  payments: { title: "Stripe / Payment Billing", descriptions: ["Subscriptions, invoicing, webhooks"] },
  ai_integration: { title: "Custom AI / LLM Feature", descriptions: ["Smart search, automated summaries, predictions"] },
  realtime: { title: "Real-time Sync & WebSockets", descriptions: ["Live chat, notifications, live data updates"] },
  integrations: { title: "Third-Party API Integrations", descriptions: ["CRM, ERP, Quickbooks, Zapier connections"] },
  mobile_sync: { title: "Offline Storage & Mobile Sync", descriptions: ["Offline capability for field workers"] },
};

const EARLIER_TIMELINE_COPY: Record<string, { labels: readonly string[]; descriptions: readonly string[] }> = {
  standard: {
    labels: ["Standard Sprint Pace", "Standard delivery"],
    descriptions: [
      "Regular agile iterations (4–14 weeks total)",
      "Regular agile iterations; the total length follows the selected scope",
      "Milestones planned around the selected scope",
    ],
  },
  expedited: {
    labels: ["Expedited Launch Pace", "Accelerated delivery"],
    descriptions: [
      "Dedicated multi-engineer squad for accelerated delivery",
      "Additional engineering capacity, subject to scope and availability",
    ],
  },
};

function presentRateOptions(
  options: RateOption[],
  defaults: RateOption[],
  earlierCopy: Record<string, EarlierOptionCopy>,
): RateOption[] {
  return options.map((option) => {
    const display = defaults.find(({ id }) => id === option.id);
    const previous = earlierCopy[option.id];
    if (!display || !previous) return option;
    return {
      ...option,
      title: option.title === previous.title ? display.title : option.title,
      desc: previous.descriptions.includes(option.desc) ? display.desc : option.desc,
    };
  });
}

export function presentCalculatorConfig(config: CalculatorConfig): CalculatorConfig {
  return {
    ...config,
    projectTypes: presentRateOptions(config.projectTypes, DEFAULT_CALCULATOR_CONFIG.projectTypes, EARLIER_PROJECT_COPY),
    features: presentRateOptions(config.features, DEFAULT_CALCULATOR_CONFIG.features, EARLIER_FEATURE_COPY),
    timelineSpeeds: config.timelineSpeeds.map((speed) => {
      const display = DEFAULT_CALCULATOR_CONFIG.timelineSpeeds.find(({ id }) => id === speed.id);
      const previous = EARLIER_TIMELINE_COPY[speed.id];
      if (!display || !previous) return speed;
      return {
        ...speed,
        label: previous.labels.includes(speed.label) ? display.label : speed.label,
        desc: speed.desc !== undefined && previous.descriptions.includes(speed.desc) ? display.desc : speed.desc,
      };
    }),
  };
}

/**
 * A config is only usable if the wizard has something to pick in every step.
 * A seeded-but-cleared document is as unusable as a network failure.
 */
export function isUsableConfig(
  config: CalculatorConfig | null | undefined,
): config is CalculatorConfig {
  return Boolean(
    config &&
      typeof config.baseCost === "number" &&
      config.baseCost > 0 &&
      config.projectTypes?.length > 0 &&
      config.timelineSpeeds?.length > 0,
  );
}
