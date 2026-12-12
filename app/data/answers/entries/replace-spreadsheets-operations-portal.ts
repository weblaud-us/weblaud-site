import type { BuyerAnswer } from "~/lib/types";
import { DISCOVERY_CALL, RESPONSE_TIME, TIMELINE } from "~/lib/constants";

const answer: BuyerAnswer = {
  slug: "replace-spreadsheets-operations-portal",
  question: "Can Weblaud replace our approval and reporting spreadsheets with a custom operations portal?",
  headline: "Yes, Weblaud replaces approval and reporting spreadsheets with a custom operations portal. Here is how.",
  persona: {
    role: "COOs and operations managers",
    situation: "whose approvals, orders and reports live in spreadsheets that staff reconcile by hand",
  },
  summary:
    "Yes. Weblaud builds custom operations portals that give your team one place for records, approvals and reports. The portal controls who can view, approve or change each record, keeps a record of key decisions and syncs the fields staff need from your existing tools, so nobody rebuilds a report or chases an approval by hand.",
  topic: "a custom operations portal",
  offering: "custom-web-engineering",
  servicePath: "/solutions/operations-software",
  scope: {
    summary: "One portal for one team's records and approvals, role-based access and one integration with an existing tool.",
    included: [
      "Records in one place, such as requests, orders or invoices",
      "Approval steps and role-based access",
      "Activity history for key decisions",
      "Routing, reminders and flags for exceptions",
      "Reports built from the records your team already updates",
      "Sync with one existing tool, when its API allows it",
    ],
    excluded: [
      "Data migration beyond what is agreed during scoping",
      "Hosting, third-party subscriptions and support after launch, which are scoped separately",
    ],
  },
  pricing: {
    kind: "estimate",
    selection: { projectTypeId: "operations", featureIds: ["auth", "integrations"] },
    note: "Planning range from Weblaud's project estimator for an internal portal with accounts and one connected tool, at the standard pace. Your written quote replaces it.",
  },
  steps: [
    {
      title: "Show us where work gets stuck",
      body: `On a free ${DISCOVERY_CALL.label} call, show us where staff copy a record, chase an approval or rebuild a report.`,
    },
    {
      title: "Map the work and fix the fee",
      body: `We map who does what and which data comes from each system, then send a written proposal with the scope and fixed fee ${RESPONSE_TIME.proposal}.`,
    },
    {
      title: "Plan the data move",
      body: "We review your spreadsheets, export options and cleanup, and agree what moves and how to check it after import.",
    },
    {
      title: "Build and review",
      body: "Weblaud builds the portal in milestones you can test, starting with the workflow that costs your team the most time.",
    },
    {
      title: "Launch and hand over",
      body: "Your team moves to the portal, and you receive the custom source code and the agreed setup and deployment instructions.",
    },
  ],
  deliverables: [
    "A working operations portal for the agreed workflows",
    "Role-based access and approval steps",
    "Data imported and checked from the agreed sources",
    "Reports built from live records",
    "Custom source code with setup and deployment instructions",
  ],
  faqs: [
    {
      question: "When is a custom portal worth it?",
      answer:
        "Start by checking whether your existing tools can handle the workflow. A portal makes sense when people still reconcile data by hand or need approvals and access rules that your tools can't cover.",
    },
    {
      question: "Can Weblaud bring over our existing data?",
      answer:
        "Weblaud reviews the data sources, export options and cleanup needed before pricing the migration, then agrees what moves and how to check it after import.",
    },
    {
      question: "How long does an operations build take?",
      answer: `Weblaud scopes projects for ${TIMELINE.range}, depending on the workflows, integrations and migration. Your dates are agreed before work begins.`,
    },
  ],
  updatedAt: "2026-12-12",
  metaTitle: "Replace Spreadsheets With an Operations Portal | Weblaud",
  metaDescription:
    "Weblaud builds custom operations portals that replace approval and reporting spreadsheets, with role-based access and integrations. See scope, price and timeline.",
};

export default answer;
