import { afterEach, expect, it, vi } from "vitest";
import { clearInsightAttribution, track, trackInsightLink } from "./analytics";

afterEach(() => vi.unstubAllGlobals());

it("credits successful leads with a recent public slug only when attribution is allowed", () => {
  const state = new Map<string, string>();
  const gtag = vi.fn();
  vi.stubGlobal("document", { cookie: "wl_consent=denied" });
  vi.stubGlobal("window", { gtag, sessionStorage: {
    setItem: (key: string, value: string) => state.set(key, value),
    getItem: (key: string) => state.get(key),
    removeItem: (key: string) => state.delete(key),
  } });
  trackInsightLink("abc", "cta");
  expect(state.size).toBe(0);
  document.cookie = "wl_ft=ok; wl_consent=granted";
  trackInsightLink("abc?name=hidden", "cta");
  expect(state.size).toBe(0);
  trackInsightLink("agency-guide", "cta");
  trackInsightLink("agency-guide", "download");
  expect(gtag).toHaveBeenCalledWith("event", "insight_download", { source_article: "agency-guide", link_type: "download" });
  track("generate_lead", { form: "contact" });
  expect(gtag).toHaveBeenLastCalledWith("event", "generate_lead", { form: "contact", source_article: "agency-guide" });
  clearInsightAttribution();
  track("generate_lead", { form: "contact" });
  expect(gtag).toHaveBeenLastCalledWith("event", "generate_lead", { form: "contact" });
});
