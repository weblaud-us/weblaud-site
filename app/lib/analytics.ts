/**
 * GA4 conversion events. gtag is only loaded on public pages (see root.tsx),
 * and the private-path opt-out flag there also silences it after client-side
 * navigation into /portal or /cpadmin — so calling this anywhere is safe; it
 * simply does nothing when analytics isn't running.
 *
 * Event names follow GA4's recommended set where one fits (generate_lead) so
 * they light up GA's built-in lead reports. Mark generate_lead as a key event
 * in GA4 Admin → Events for it to count as a conversion.
 */
type AnalyticsEvent =
  | {
      name: "generate_lead";
      params: { form: "contact" | "estimate" | "audit" | "white_label"; heard_about?: string; service?: "digital-partner" };
    }
  | { name: "audit_run"; params: { strategy: "mobile" | "desktop" } }
  | { name: "book_call_click"; params: { location: string } }
  | { name: "insight_cta_click" | "insight_download" | "insight_link_click"; params: { source_article: string; link_type: string } }
  | { name: "insight_product_click"; params: { article: string; product: string } }
  | { name: "calculator_step"; params: { step: number } };

export function track<E extends AnalyticsEvent>(name: E["name"], params: E["params"]) {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag !== "function") return;
  try {
    const source = name === "generate_lead" ? recentInsight() : undefined;
    gtag("event", name, source ? { ...params, source_article: source } : params);
  } catch {
    /* analytics must never break the page */
  }
}

const LAST_INSIGHT = "wl_insight_ref";

// Respect the site's consent-controlled first-touch cookie. Keep only a
// public slug in the current tab. Never copy query strings or form values.
function mayAttribute() {
  return /(?:^|;\s*)wl_ft=/.test(document.cookie) && !/(?:^|;\s*)wl_consent=denied(?:;|$)/.test(document.cookie);
}

export function clearInsightAttribution() {
  try { window.sessionStorage.removeItem(LAST_INSIGHT); } catch { /* blocked storage */ }
}

function recentInsight() {
  try {
    if (!mayAttribute()) return;
    const [slug, expires] = (window.sessionStorage.getItem(LAST_INSIGHT) ?? "").split(":");
    if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && Number(expires) > Date.now()) return slug;
  } catch { /* blocked storage */ }
}

export function trackInsightLink(slug: string, kind: "cta" | "download" | "source" | "related" | "context") {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return;
  try {
    if ((kind === "cta" || kind === "context") && mayAttribute()) {
      window.sessionStorage.setItem(LAST_INSIGHT, slug + ":" + (Date.now() + 30 * 60_000));
    }
  } catch { /* keep navigation working when browser storage is blocked */ }
  track(kind === "cta" ? "insight_cta_click" : kind === "download" ? "insight_download" : "insight_link_click",
    { source_article: slug, link_type: kind });
}
