import type { BuyerAnswer } from "~/lib/types";
import { DISCOVERY_CALL, RESPONSE_TIME } from "~/lib/constants";

const answer: BuyerAnswer = {
  slug: "fixed-fee-saas-mvp",
  question: "Can Weblaud build a SaaS MVP with accounts and subscription billing for a fixed fee?",
  headline: "Yes, Weblaud builds SaaS MVPs with accounts and billing for a fixed fee. Here is how.",
  persona: {
    role: "Founders",
    situation: "who need a first release with sign-up, user roles and subscriptions in customers' hands this quarter",
  },
  summary:
    "Yes. Weblaud builds SaaS MVPs around one complete customer workflow, with the accounts, roles and subscription billing your first customers need. The deliverables, exclusions and fixed fee are agreed in writing before work starts, you test working software at agreed milestones, and you own the custom code after handover.",
  topic: "a SaaS MVP with accounts and billing",
  offering: "custom-web-engineering",
  servicePath: "/solutions/saas-mvp",
  scope: {
    summary: "One complete customer journey, accounts and roles, and subscription billing.",
    included: [
      "One complete customer workflow, from signing up to finishing the job your product does",
      "Accounts, roles and permissions",
      "Payments and subscription billing",
      "Working software to review at agreed milestones",
      "Testing of the core workflows against the acceptance criteria",
      "The custom source code and the agreed setup and deployment instructions",
    ],
    excluded: [
      "Features outside the first customer journey, which go on the list for a later release",
      "Hosting, third-party subscriptions and support after launch, which are scoped separately",
    ],
  },
  pricing: {
    kind: "estimate",
    selection: { projectTypeId: "webapp", featureIds: ["auth", "payments"] },
    note: "Planning range from Weblaud's project estimator for a web app with accounts and payments, at the standard pace. Your written quote replaces it.",
  },
  steps: [
    {
      title: "Pick the first journey",
      body: `On a free ${DISCOVERY_CALL.label} call, describe the job your customers need to do. We help you pick the smallest workflow they can use from start to finish.`,
    },
    {
      title: "Fix the scope and fee",
      body: `You get a written proposal ${RESPONSE_TIME.proposal} with the deliverables, exclusions, milestones and fixed fee.`,
    },
    {
      title: "Build in reviewable milestones",
      body: "Weblaud builds the workflow, accounts and billing, and you test working software at each agreed milestone.",
    },
    {
      title: "Check the acceptance criteria",
      body: "Before launch, the core workflows are checked against the acceptance criteria in the proposal.",
    },
    {
      title: "Launch and hand over",
      body: "You receive the custom source code and the setup and deployment instructions your next team needs.",
    },
  ],
  deliverables: [
    "A launched first release your customers can use",
    "Accounts, roles and subscription billing",
    "Custom source code that you own",
    "Setup and deployment instructions",
  ],
  faqs: [
    {
      question: "What should go into the first release?",
      answer:
        "Pick the smallest workflow customers can use from start to finish. Include the accounts, integrations and billing it needs, and put everything else on the list for a later release.",
    },
    {
      question: "Who owns the code?",
      answer:
        "You own the custom code Weblaud builds for you. Third-party licenses and deployment access are listed in your agreement.",
    },
    {
      question: "Will I be billed by the hour?",
      answer:
        "No. You approve a fixed fee for the agreed deliverables. If you request additional work, you see the new fee and timeline before deciding whether to go ahead.",
    },
  ],
  proof: [
    {
      label: "Weblaud products",
      path: "/products",
      body: "LaudLine and LaudeAI are SaaS products Weblaud builds and runs, with self-serve signup and tiered plans.",
    },
  ],
  updatedAt: "2026-12-12",
  metaTitle: "Fixed-Fee SaaS MVP With Accounts and Billing | Weblaud",
  metaDescription:
    "Weblaud builds SaaS MVPs with sign-up, roles and subscription billing for a fixed fee agreed in writing. See the scope, price range, timeline and deliverables.",
};

export default answer;
