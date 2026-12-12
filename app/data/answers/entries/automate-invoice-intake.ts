import type { BuyerAnswer } from "~/lib/types";
import { DISCOVERY_CALL, PRICING, RESPONSE_TIME } from "~/lib/constants";
import { AI_WORKFLOW_AUTOMATION_PATH } from "~/data/landing/links";

const answer: BuyerAnswer = {
  slug: "automate-invoice-intake",
  question: "Can Weblaud automate invoice intake from a shared inbox into our accounting software?",
  headline: "Yes, Weblaud automates invoice intake from your inbox to your accounting software. Here is how.",
  persona: {
    role: "Finance and operations leads",
    situation: "whose team re-keys supplier invoices from a shared inbox and chases mismatches by hand",
  },
  summary:
    "Yes. Weblaud builds AI workflows that read supplier invoices as they arrive by email, pull out the supplier, amounts and other fields you need, and create a record in your accounting software when its API allows it. A staff member checks any mismatch before the record is created, so people approve exceptions instead of typing every invoice.",
  topic: "invoice intake automation",
  offering: "ai-workflow-automation",
  servicePath: AI_WORKFLOW_AUTOMATION_PATH,
  scope: {
    summary: "One intake channel, the invoice fields your team needs, review rules for exceptions and one accounting integration.",
    included: [
      "Intake from a shared inbox, a form or a document upload",
      "Extraction of the supplier, amounts and the other fields you agree",
      "Checks for missing fields, mismatches and duplicate invoices",
      "A review step that shows staff the original invoice, the fields found and the reason it paused",
      "Records created in your accounting software, when its API allows it",
      "Tracking of invoice volume and staff time before and after launch",
    ],
    excluded: [
      "AI usage, hosting and third-party subscriptions after launch, which are scoped separately",
      "Extra intake channels or integrations beyond the first release",
      "Moving historical invoices, unless it is part of the agreed scope",
    ],
  },
  pricing: {
    kind: "estimate",
    selection: { projectTypeId: "ai", featureIds: ["integrations"] },
    note: `Planning range from Weblaud's project estimator for an AI workflow with one connected tool, at the standard pace. A narrower first release with one workflow and one supported integration starts at ${PRICING.minLabel} USD.`,
  },
  steps: [
    {
      title: "Measure the current work",
      body: `On a free ${DISCOVERY_CALL.label} call, walk us through how invoices arrive and who keys them in. We agree how to measure staff time before and after launch.`,
    },
    {
      title: "Agree the rules and fixed fee",
      body: `We agree the fields, the checks and when a person must approve. A written proposal with the scope and fixed fee follows ${RESPONSE_TIME.proposal}.`,
    },
    {
      title: "Build with sample invoices",
      body: "Weblaud builds the workflow and tests it on sample invoices, including missing fields, mismatches and duplicates, before anything reaches your accounting software.",
    },
    {
      title: "Connect and launch",
      body: "We connect the workflow to your accounting software through its API and launch with staff review on the exceptions you chose.",
    },
    {
      title: "Track what changed",
      body: "After launch, track what still needs review and how much time it takes, then decide what to automate next.",
    },
  ],
  deliverables: [
    "A working invoice intake workflow on your agreed channel",
    "A review queue for exceptions",
    "Integration with your accounting software",
    "Before-and-after measures of invoice volume and staff time",
    "Custom source code with setup and deployment instructions",
  ],
  faqs: [
    {
      question: "Does invoice intake need AI, or would rules do?",
      answer:
        "Rules and integrations can handle predictable inputs, such as a form with fixed fields. AI helps when invoices arrive in varied layouts. Weblaud chooses the approach after looking at your real invoices.",
    },
    {
      question: "What happens if a step fails?",
      answer:
        "Weblaud agrees which steps can retry and when a person should take over, then tests failures, missing fields and duplicate invoices with sample inputs before launch.",
    },
    {
      question: "Can I see an automation Weblaud runs?",
      answer:
        "LaudeAI is a Weblaud product. It can take orders on Messenger, and discounts and refunds wait for the owner's approval on Telegram.",
    },
  ],
  proof: [
    {
      label: "LaudeAI",
      path: "/products/laudeai",
      body: "AI employees Weblaud builds and operates. They take orders on Messenger, and discounts and refunds wait for the owner's approval on Telegram.",
    },
  ],
  updatedAt: "2026-12-12",
  metaTitle: "Automate Invoice Intake Into Accounting Software | Weblaud",
  metaDescription:
    "Weblaud builds AI workflows that read invoices from a shared inbox and create accounting records, with staff review for mismatches. See scope, price and timeline.",
};

export default answer;
