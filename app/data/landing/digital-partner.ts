import { BOOKING_URL, DISCOVERY_CALL } from "~/lib/constants";
import type { LandingPageConfig } from "~/lib/types";
import { DIGITAL_PARTNER_CONTACT_PATH, DIGITAL_PARTNER_PATH, DIGITAL_PARTNER_SERVICE } from "./links";

const intro =
  "One Weblaud manager coordinates your marketing, software, AI and cybersecurity. Each month, you see what changed, what needs attention and what we recommend next.";
const assessment =
  "We start with a short call about one problem. If a deeper look would help, we quote a paid assessment. You get a map of how work moves through your business, a baseline and a list of fixes with costs. You keep the report, even if you stop there.";

export const digitalPartnerPage = {
  slug: DIGITAL_PARTNER_SERVICE,
  path: DIGITAL_PARTNER_PATH,
  articleType: "Article",
  updatedAt: "2026-12-27",
  metaTitle: "Digital Partnership for Businesses | Weblaud",
  metaDescription: "Get one manager for marketing, software, AI automation, maintenance and cybersecurity. Start with a scoped assessment and decide what to improve together.",
  breadcrumbName: "Digital Partnership",
  badge: "Digital Partnership",
  h1: "Your external digital department",
  subhead: intro,
  ctaLink: { label: `Book a ${DISCOVERY_CALL.label} call`, to: BOOKING_URL },
  secondaryCtaLink: { label: "Tell us what you need", to: DIGITAL_PARTNER_CONTACT_PATH },
  ragHeading: "Is a partnership right for you?",
  ragAnswer: assessment,
  cardsTitle: "What your manager can coordinate",
  featureCards: [
    { title: "Think", body: "Choose a business goal. Review the tools you pay for, the delays your team faces and which change is worth making first." },
    { title: "Grow", body: "Trace inquiries back to your website, search results or campaigns. Improve the pages and follow-up that turn interest into business." },
    { title: "Build", body: "Improve a website, store or internal tool. Connect the systems your staff use and scope larger software projects separately." },
    { title: "Automate", body: "Route requests, remove repeated data entry and use AI for tasks such as answering missed calls. Staff stay in control of exceptions." },
    { title: "Protect", body: "Maintain agreed systems, review access, apply updates and check backups. See which security risks still need a decision." },
  ],
  serviceOptions: {
    heading: "Choose how much support you need",
    items: [
      { title: "Essential", body: "Keep existing systems running with maintenance, security checks, minor updates and a monthly review with a shared manager." },
      { title: "Growth", body: "An assigned manager coordinates selected marketing channels and one active improvement at a time. Get weekly updates and a review every two weeks." },
      { title: "Strategic", body: "A dedicated lead coordinates work across teams or locations. Reserve specialist time and review priorities together each week." },
    ],
  },
  faqs: [
    { question: "What if we only need one fix?", answer: "We can quote a standalone repair and hand it over. Monthly support makes sense when you have recurring work or systems that need regular attention." },
    { question: "How do we know the work is helping?", answer: "We agree on a measure before making changes. Your monthly report compares results, lists completed work, flags risks and spending, and recommends the next step. In the client portal you can review the report, ask questions and approve changes." },
    { question: "How would this work for a dental practice?", answer: "We can follow a missed call through to a callback, booking and attendance. We check the tools your team already uses, such as Cliniko, before suggesting an AI receptionist like LaudLine. Keep patient details out of your inquiry." },
    { question: "Can you help an online shop in Bangladesh?", answer: "We can review how a message becomes a confirmed, paid and fulfilled order. We look for unanswered messages and repeated entry, then check whether your existing tools or LaudeAI can help. Ask for a separate quote in taka." },
    { question: "How much does a partnership cost?", answer: "We quote the assessment first. Before a monthly commitment, you see the supported systems, available team time, onboarding fee and spending cap. We list ads, software subscriptions, phone and AI usage separately. Extra work needs your approval." },
    { question: "Can we keep our current tools and providers?", answer: "Yes. We check what your existing tools can do before proposing a new one. If we recommend a specialist or a Weblaud product, you see the cost and what access it would need before deciding." },
    { question: "Who handles an outage or a security incident?", answer: "We agree on coverage hours, response targets, fallback steps and an emergency contact for each supported system. Outside those hours your designated contact or provider takes over. We scope specialist incident response separately." },
    { question: "What happens after the first 90 days?", answer: "You decide whether to continue, scale back or finish. You keep control of your accounts. We hand over the agreed code, documentation, exports and open issues, then remove access we no longer need." },
  ],
  discussion: {
    heading: "What keeps slipping",
    highlight: "through the cracks?",
    description: "Bring one recurring problem and the names of the tools involved. We’ll talk through where to start.",
    alternative: { label: "Send a partnership inquiry", to: DIGITAL_PARTNER_CONTACT_PATH },
  },
  articleBody: `${intro} ${assessment}`,
} satisfies LandingPageConfig;

// Kept in sync across the interactive walkthrough, Markdown and lite HTML.
export const handoffDemo = {
  heading: "Dental practice demo",
  steps: [
    { title: "After-hours call", body: "A caller asks for a consultation." },
    { title: "Booking interrupted", body: "The calendar is unavailable. No appointment is confirmed." },
    { title: "Callback assigned", body: "The front desk gets a task to call back and confirm a time." },
  ],
  waiting: "Callback pending",
  action: "Test the fallback",
  reset: "Reset demo",
};

export const partnerRoadmap = {
  heading: "Your first 90 days",
  steps: [
    { title: "Days 1–30", body: "Agree on the goal, who is responsible and what the numbers show today. Repair the biggest gap and test a backup process." },
    { title: "Days 31–60", body: "Connect the tools, train the people who handle exceptions and check missed requests together each week." },
    { title: "Days 61–90", body: "Compare results and costs. For a practice, we count booked and attended consultations separately. Decide what to change next." },
  ],
};
