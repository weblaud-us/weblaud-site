import { COMPANY_LOCATION_COPY, TIMELINE } from "~/lib/constants";
import { CYBERSECURITY_PATH } from "./landing/links";
import type { FaqItem } from "~/components/home/faq";

export const HOME_PRICING_FAQ_ID = "home-faq-pricing";

// The home route uses these same answers for the visible FAQ and its schema.
export const HOME_FAQS: FaqItem[] = [
  {
    _id: HOME_PRICING_FAQ_ID,
    question: "How is my project priced?",
    answer: "We review what you need to build and which systems it has to connect to. Then we send a written proposal with the deliverables, timeline, and fixed fee. We list expected hosting, AI usage, phone service, and optional support costs separately where they apply.",
  },
  {
    _id: "home-faq-timeline",
    question: "What can we include in the first release?",
    answer: `Start with a defined release. That might be a document intake workflow, an after-hours call flow, or the first usable version of a portal. Typical engagements take ${TIMELINE.range}. We agree on the scope and dates after reviewing what the project depends on.`,
  },
  {
    _id: "home-faq-scope-changes",
    question: "What happens if the scope changes?",
    answer: "We explain what the change adds, how much it costs, and what it does to the schedule. You approve it in writing before we start the extra work.",
  },
  {
    _id: "home-faq-ownership",
    question: "Who owns what you build?",
    answer: "You own 100% of the custom work we build for your project under our agreement. We hand over the source code and agreed documentation. Third-party services and libraries keep their own license terms.",
  },
  {
    _id: "home-faq-integrations",
    question: "Can you work with the tools we already use?",
    answer: "We review the systems, the access they provide, and what needs testing before we quote the integration. We’ll agree on a rollout plan before making changes to a live system.",
  },
  {
    _id: "home-faq-support",
    question: "What happens after launch?",
    answer: "We agree on the handover and who will run the system before launch. If you want help with maintenance, monitoring, or backups, we can quote support with defined coverage and response times.",
  },
  {
    _id: "home-faq-team-location",
    question: "Where is your team based?",
    answer: `${COMPANY_LOCATION_COPY} We agree on meeting times and how we’ll share updates before work starts.`,
  },
  {
    _id: "home-faq-ai-fit",
    question: "Do we need AI for this?",
    answer: "We start with the job. Rules and integrations can handle predictable steps like routing a form. AI can help when the work involves reading varied documents or handling spoken requests. We’ll explain the tradeoffs for your workflow.",
  },
];

export const SERVICE_LINKS = {
  workflow: { to: "/solutions/ai-workflow-automation", label: "See workflow automation" },
  voice: { to: "/solutions/ai-voice-receptionists", label: "See AI receptionists" },
  rag: { to: "/solutions/ai-integration", label: "See knowledge assistants" },
  ops: { to: "/solutions/operations-software", label: "See operations software" },
  saas: { to: "/solutions/saas-mvp", label: "See SaaS development" },
  mobile: { to: "/solutions/mobile-apps", label: "See mobile app development" },
  cybersecurity: { to: CYBERSECURITY_PATH, label: "Explore cybersecurity" },
  product: { to: "/services#web-and-mobile", label: "See first-release options" },
} as const;

export const BOTTLENECKS = {
  heading: "Where does work pile up?",
  subheading: "Pick the problem you want to fix first.",
  options: [
    {
      id: "voice",
      label: "Calls go to voicemail",
      path: ["Call comes in", "AI receptionist answers", "Appointment booked or message routed"],
      summary: "Eligible callers can book while your team is busy. Staff get the details for calls that need a person.",
      link: SERVICE_LINKS.voice,
    },
    {
      id: "docs",
      label: "Staff retype emails and PDFs",
      path: ["Document arrives", "Details are extracted", "Record updated or sent for review"],
      summary: "Your team checks the exceptions and spends less time moving data between tools.",
      link: SERVICE_LINKS.workflow,
    },
    {
      id: "portal",
      label: "Approvals get lost in email",
      path: ["Request submitted", "Right person is notified", "Decision recorded"],
      summary: "Anyone with access can see who owns the request and what’s waiting on them.",
      link: SERVICE_LINKS.ops,
    },
    {
      id: "product",
      label: "We need a first release",
      path: ["Pick one customer journey", "Build and review it", "Launch it to users"],
      summary: "Start with the job your first customers need to complete. Use their feedback to scope the next release.",
      link: SERVICE_LINKS.product,
    },
  ],
} as const;
