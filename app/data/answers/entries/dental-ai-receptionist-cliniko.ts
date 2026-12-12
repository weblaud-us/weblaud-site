import type { BuyerAnswer } from "~/lib/types";
import { AI_VOICE_RECEPTIONISTS_PATH } from "~/data/landing/links";

// Every fact here is published on the LaudLine product page (data/products.ts).
// Re-check it against that entry whenever LaudLine's updatedAt changes.
const answer: BuyerAnswer = {
  slug: "dental-ai-receptionist-cliniko",
  question: "Is there an AI receptionist for dental practices that books appointments into Cliniko?",
  headline: "Yes, Weblaud runs LaudLine, an AI receptionist that books dental consultations into Cliniko. Here is how.",
  persona: {
    role: "Practice managers at private and mixed dental practices in Australia, the UK and Ireland",
    situation: "who lose new-patient calls to a busy line, lunch breaks or after-hours voicemail",
  },
  summary:
    "Yes. LaudLine is an AI receptionist for dental practices, built and operated by Weblaud LLC. Its voice agent, Ava, answers the calls the front desk misses in the practice's name, books consultations into Cliniko, triages emergencies and flags implant and cosmetic enquiries. The practice keeps its existing number.",
  topic: "LaudLine",
  offering: "ai-voice-receptionists",
  servicePath: AI_VOICE_RECEPTIONISTS_PATH,
  scope: {
    summary: "A monthly LaudLine plan for one practice (Dental Essentials) or up to three locations (Dental Pro).",
    included: [
      "Ava answers forwarded calls in the practice's name: busy line, no answer, lunch or after hours",
      "Consultation booking straight into Cliniko, with Dentally in early access",
      "Emergency triage, with callers directed to 000, 999 or 112 depending on the region",
      "Implant and cosmetic enquiries qualified and flagged with an estimated value",
      "Transcripts and summaries of handled calls in the practice dashboard, next to a missed-call ROI view",
    ],
    excluded: [
      "Call recording: LaudLine transcribes calls and never records them",
      "Practice-management systems other than Cliniko, apart from Dentally in early access",
      "GST or VAT, which the prices exclude",
    ],
  },
  pricing: {
    kind: "product",
    productSlug: "laudline",
    note: "Prices as published on the LaudLine site. Check it for current pricing.",
    turnaroundNote:
      "Sign up on the LaudLine site. The onboarding fee is charged at sign-up, and if you cancel during the pilot the monthly fee is never charged.",
  },
  steps: [
    {
      title: "Start the pilot",
      body: "Sign up on the LaudLine site for your region. The 14-day pilot needs a card, and the onboarding fee is charged at sign-up.",
    },
    {
      title: "Set Ava up for the practice",
      body: "Staff set the greeting, tone, treatments and \"from\" fees. Ava answers only from what the practice has configured and never quotes a price she hasn't been given.",
    },
    {
      title: "Forward the calls the desk misses",
      body: "The practice keeps its number and forwards calls to LaudLine only when the desk doesn't answer: on a busy line, after several rings, over lunch or after hours.",
    },
    {
      title: "Book and follow up",
      body: "Ava books consultations into Cliniko. Handled calls appear in the dashboard with a transcript and a short summary, so staff know who to call back first.",
    },
    {
      title: "Keep it or cancel",
      body: "Cancel during the pilot and the monthly fee is never charged. Paying annually gives 2 months free.",
    },
  ],
  deliverables: [
    "Ava, a voice agent that answers in the practice's name",
    "Consultation booking in Cliniko",
    "A practice dashboard with transcripts, summaries and a missed-call ROI view",
    "Hosting in Sydney, London or the EU, depending on the practice's region",
  ],
  faqs: [
    {
      question: "Does LaudLine record patient phone calls?",
      answer:
        "No. LaudLine transcribes calls but never records them. Callers hear that the call is transcribed before they say anything, and transcripts are deleted after a short retention period.",
    },
    {
      question: "Where is LaudLine patient data hosted?",
      answer:
        "Each practice is hosted in its own region: Sydney for Australia, London for the UK, or the EU for Ireland.",
    },
    {
      question: "Can Weblaud build a receptionist like this for a business that isn't a dental practice?",
      answer:
        "Yes. Weblaud builds custom AI receptionists for other appointment-based businesses, connected to the scheduling system they already use when its API allows it. The custom build is scoped and priced as a project, with a fixed fee agreed before work starts.",
    },
  ],
  proof: [
    {
      label: "LaudLine",
      path: "/products/laudline",
      body: "Plans, features and engineering details for LaudLine, with a link to the product site where you can talk to Ava.",
    },
  ],
  updatedAt: "2026-12-12",
  metaTitle: "Dental AI Receptionist That Books Into Cliniko | Weblaud",
  metaDescription:
    "LaudLine, by Weblaud, answers missed dental practice calls in Australia, the UK and Ireland and books consultations into Cliniko. See the plans and the pilot.",
};

export default answer;
