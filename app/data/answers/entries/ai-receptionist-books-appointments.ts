import type { BuyerAnswer } from "~/lib/types";
import { DISCOVERY_CALL, RESPONSE_TIME } from "~/lib/constants";
import { AI_VOICE_RECEPTIONISTS_PATH } from "~/data/landing/links";

const answer: BuyerAnswer = {
  slug: "ai-receptionist-books-appointments",
  question: "Can Weblaud build an AI receptionist that answers missed calls and books appointments?",
  headline: "Yes, Weblaud builds AI receptionists that answer missed calls and book appointments. Here is how.",
  persona: {
    role: "Owners and office managers of appointment-based businesses",
    situation: "whose after-hours and overflow calls go to voicemail",
  },
  summary:
    "Yes. Weblaud builds custom AI receptionists that pick up when your team can't: after hours, over lunch or when every line is busy. The receptionist answers routine questions, books eligible appointments in your scheduling system when its API allows it, and passes calls or messages to staff by the rules you set.",
  topic: "a custom AI receptionist",
  offering: "ai-voice-receptionists",
  servicePath: AI_VOICE_RECEPTIONISTS_PATH,
  scope: {
    summary: "One phone line and call flow, one scheduling integration and the handoff rules your staff agree on.",
    included: [
      "A forwarding plan for the hours and situations you choose, such as after hours or a busy line",
      "Answers to routine questions from information you approve",
      "Booking of eligible appointments in your scheduling system, when its API allows it",
      "Transfers, messages and call summaries for your staff",
      "Testing with real call scenarios before launch",
      "Handover of the custom source code and the agreed setup and deployment instructions",
    ],
    excluded: [
      "Phone service, voice usage and support after launch, which are budgeted separately",
      "Extra phone lines, languages or integrations beyond the agreed first release",
    ],
  },
  pricing: {
    kind: "estimate",
    selection: { projectTypeId: "ai", featureIds: ["integrations"] },
    note: "Planning range from Weblaud's project estimator for an AI workflow with one connected tool, at the standard pace. Your written quote replaces it.",
  },
  steps: [
    {
      title: "Map the calls going to voicemail",
      body: `On a free ${DISCOVERY_CALL.label} call, tell us when calls go unanswered and what callers usually need. We note which calls the receptionist should handle and which belong with staff.`,
    },
    {
      title: "Agree the scope and fixed fee",
      body: `You get a written proposal ${RESPONSE_TIME.proposal} of the call, with the call flow, the booking rules, the exclusions and a fixed fee.`,
    },
    {
      title: "Build and connect",
      body: "Weblaud builds the voice agent, connects it to your scheduling system and sets up forwarding from your existing line where your provider allows it.",
    },
    {
      title: "Test real call scenarios",
      body: "Before launch, we test bookings, transfers, missing details and what happens when an integration or transfer is unavailable.",
    },
    {
      title: "Launch and hand over",
      body: "The receptionist goes live for the hours you chose. You receive the custom source code and the agreed setup and deployment instructions.",
    },
  ],
  deliverables: [
    "A working AI receptionist on your agreed call flow",
    "Booking integration with your scheduling system",
    "Handoff rules for transfers, messages and call summaries",
    "Test results from real call scenarios",
    "Custom source code with setup and deployment instructions",
  ],
  faqs: [
    {
      question: "Can we keep our existing phone number?",
      answer:
        "That depends on your provider and forwarding options. Weblaud checks how your number is configured and agrees what changes, if any, are needed before quoting.",
    },
    {
      question: "What happens when a caller asks for a person?",
      answer:
        "The receptionist follows the handoff rules you set. A call can transfer to staff when they are available, or the receptionist takes a message and sends it to the right person.",
    },
    {
      question: "Which scheduling systems can it book into?",
      answer:
        "Weblaud connects to your scheduling system when its API allows booking, and checks that access during scoping, before the fee is fixed. LaudLine, Weblaud's own receptionist for dental practices, books into Cliniko.",
    },
  ],
  proof: [
    {
      label: "LaudLine",
      path: "/products/laudline",
      body: "An AI receptionist Weblaud builds and operates for dental practices. It answers the calls the front desk misses and books consultations into Cliniko.",
    },
  ],
  updatedAt: "2026-12-12",
  metaTitle: "AI Receptionist That Books Appointments | Weblaud",
  metaDescription:
    "Weblaud builds custom AI receptionists that answer after-hours and overflow calls and book appointments. See the scope, price range, timeline and deliverables.",
};

export default answer;
