import type { CoreOffering } from "~/lib/types";
import { AI_VOICE_RECEPTIONISTS_PATH, AI_WORKFLOW_AUTOMATION_PATH, CYBERSECURITY_PATH } from "./landing/links";

/**
 * Weblaud's core offerings, in the order llms.txt, /answers and the
 * Organization JSON-LD present them. Kept small (no page copy) because the
 * root layout imports it on every page.
 */
export interface CoreOfferingInfo {
  id: CoreOffering;
  label: string;
  path: string;
  summary: string;
}

export const CORE_OFFERINGS: CoreOfferingInfo[] = [
  {
    id: "ai-voice-receptionists",
    label: "AI Voice Receptionists",
    path: AI_VOICE_RECEPTIONISTS_PATH,
    summary:
      "Custom AI receptionists that answer after-hours and overflow calls, book eligible appointments and hand callers to staff by agreed rules.",
  },
  {
    id: "custom-web-engineering",
    label: "Custom Web Engineering",
    path: "/services",
    summary:
      "SaaS MVPs, operations portals and web and mobile apps, built around the workflows a team needs and handed over with the custom source code.",
  },
  {
    id: "ai-workflow-automation",
    label: "AI Workflow Automation",
    path: AI_WORKFLOW_AUTOMATION_PATH,
    summary:
      "Workflows that read forms and documents, route work and update the systems a team already uses, with human review for the exceptions it chooses.",
  },
  {
    id: "cybersecurity",
    label: "Cybersecurity",
    path: CYBERSECURITY_PATH,
    summary:
      "Fixed-fee security reviews for websites, apps, APIs and cloud infrastructure, with prioritized fixes and verification. Optional monthly support covers recurring reviews, patch assistance and reporting.",
  },
];

export function coreOffering(id: CoreOffering): CoreOfferingInfo {
  const offering = CORE_OFFERINGS.find((item) => item.id === id);
  if (!offering) throw new Error(`Unknown core offering: ${id}`);
  return offering;
}
