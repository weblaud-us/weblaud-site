import { apiFetch, captchaHeader, withClientContext } from "./api.server";
import { readAttribution } from "./attribution";
import type { BudgetBand, HeardAbout, LeadTimeline } from "./types";

const MIN_FILL_MS = 3000;

type ContactFields = {
  firstName: string;
  lastName: string;
  email: string;
  message: string;
  inquiryType?: "agency";
  service?: "digital-partner";
  monthlyBudget?: string;
  phone?: string;
  heardAbout?: HeardAbout;
  budget?: BudgetBand;
  timeline?: LeadTimeline;
};

export function isContactBot(formData: FormData) {
  if (String(formData.get("website") ?? "").trim()) return true;

  const renderedAt = Number(formData.get("renderedAt"));
  return Number.isFinite(renderedAt) && Date.now() - renderedAt < MIN_FILL_MS;
}

export async function submitContact(request: Request, formData: FormData, fields: ContactFields) {
  return withClientContext(request, () =>
    apiFetch("/contact/submit", {
      method: "POST",
      headers: captchaHeader(formData),
      body: { ...fields, attribution: readAttribution(request) },
    }),
  );
}
