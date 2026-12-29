import { renderToStaticMarkup } from "react-dom/server";
import { createMemoryRouter, RouterContextProvider, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { apiFetch } from "~/lib/api.server";
import ContactUs, { action } from "./contactUs";

vi.mock("~/lib/api.server", async (importOriginal) => ({
  ...await importOriginal<typeof import("~/lib/api.server")>(),
  apiFetch: vi.fn(),
}));

function renderContact(path: string) {
  const router = createMemoryRouter([{ path: "/contact", Component: ContactUs }], {
    initialEntries: [path],
  });
  return renderToStaticMarkup(<RouterProvider router={router} />);
}

describe("Digital Partnership inquiries", () => {
  const path = "/contact?service=digital-partner#project-details";
  const message = "We lose inquiries after closing.";

  function post(fields: Record<string, string> = {}, link = path) {
    const url = new URL(link, "https://weblaud.com");
    const request = new Request(url, {
      method: "POST",
      body: new URLSearchParams({
        firstName: "Sam", lastName: "Lee", email: "sam@example.com", message,
        renderedAt: String(Date.now() - 5000), captchaToken: "test-token",
        currentTools: "Cliniko", recurringNeeds: "Daily callback review",
        monthlyBudget: "  GBP 850  ", budget: "under_5k", timeline: "asap",
        heardAbout: "referral", ...fields,
      }),
    });
    return action({ request, url, pattern: "/contact", params: {}, context: new RouterContextProvider() });
  }

  it("asks about operations and monthly budget, without project estimates or private details", () => {
    const html = renderContact(path);
    expect(html).toContain("Discuss a digital partnership");
    expect(html).toContain("Discuss ongoing support");
    expect(html).not.toContain("Project scoping");
    expect(html).toContain("patient information");
    expect(html).toContain("Send partnership inquiry");
    for (const field of ["currentTools", "recurringNeeds", "monthlyBudget"]) {
      expect(html).toContain(`name="${field}"`);
      expect(html).toContain(`for="contact-${field}"`);
    }
    expect(html).not.toContain('id="contact-budget"');
    expect(html).not.toContain('id="contact-timeline"');
    expect(renderContact("/contact")).not.toContain("monthlyBudget");
  });

  it("tags a direct lead and ignores stale project qualifiers", async () => {
    await expect(post()).resolves.toEqual({ ok: true });
    expect(apiFetch).toHaveBeenLastCalledWith("/contact/submit", {
      method: "POST", headers: { "X-Captcha-Token": "test-token" },
      body: expect.objectContaining({
        service: "digital-partner", monthlyBudget: "GBP 850", heardAbout: "referral",
        message: message + "\n\nCurrent tools: Cliniko\n\nRecurring needs: Daily callback review",
      }),
    });
    const body = vi.mocked(apiFetch).mock.calls.at(-1)?.[1]?.body;
    expect(body).not.toHaveProperty("budget");
    expect(body).not.toHaveProperty("timeline");
    expect(body).not.toHaveProperty("inquiryType", "agency");
  });

  it("keeps project qualifiers and discards monthly fields on ordinary contacts", async () => {
    await expect(post({}, "/contact")).resolves.toEqual({ ok: true });
    const body = vi.mocked(apiFetch).mock.calls.at(-1)?.[1]?.body;
    expect(body).toMatchObject({ message, budget: "under_5k", timeline: "asap" });
    expect(body).not.toHaveProperty("service");
    expect(body).not.toHaveProperty("monthlyBudget");
  });

  it("preserves bot handling and blocks an empty or oversized brief", async () => {
    vi.mocked(apiFetch).mockClear();
    await expect(post({ website: "bot" })).resolves.toEqual({ ok: true });
    await expect(post({ message: "   " })).resolves.toHaveProperty("error");
    await expect(post({ currentTools: "A".repeat(5000) })).resolves.toHaveProperty("error");
    expect(apiFetch).not.toHaveBeenCalled();
  });
});

describe("cybersecurity quotes", () => {
  it("offers an editable, fixed message and warns against sharing secrets", () => {
    const html = renderContact("/contact?service=cybersecurity&message=untrusted#project-details");
    expect(html).toContain('id="project-details"');
    expect(html).toContain("Request a security quote");
    expect(html).toContain("Discuss a one-time security review or ongoing support");
    expect(html).not.toContain("what a first release could cover");
    expect(html).toContain("passwords, API keys, other credentials and sensitive technical details");
    expect(html).toMatch(/<textarea [^>]*>I’d like a quote for cybersecurity services\.<\/textarea>/);
    expect(html).not.toMatch(/<textarea [^>]*(?:readOnly|disabled)/i);
    expect(html).not.toContain("untrusted");
  });

  it.each(["/contact", "/contact?service=untrusted"])("keeps the ordinary form at %s", (path) => {
    const html = renderContact(path);
    expect(html).toContain("Tell us about your project");
    expect(html).toMatch(/<textarea [^>]*><\/textarea>/);
    expect(html).not.toContain("Request a security quote");
    expect(html).not.toContain("untrusted");
  });

  it("forwards the edited message, original attribution and captcha to the contact endpoint", async () => {
    const url = new URL("https://weblaud.com/contact?service=cybersecurity");
    const message = "I’d like a cybersecurity quote for monthly support for our API.";
    const attribution = { landingPath: "/solutions/cybersecurity", utmSource: "newsletter" };
    const request = new Request(url, {
      method: "POST",
      headers: { Cookie: `wl_ft=${encodeURIComponent(JSON.stringify(attribution))}` },
      body: new URLSearchParams({
        firstName: "Sam", lastName: "Lee", email: "sam@example.com", message,
        renderedAt: String(Date.now() - 5000), captchaToken: "test-token",
      }),
    });
    const result = await action({ request, url, pattern: "/contact", params: {}, context: new RouterContextProvider() });
    expect(result).toEqual({ ok: true });
    expect(apiFetch).toHaveBeenCalledWith("/contact/submit", {
      method: "POST",
      headers: { "X-Captcha-Token": "test-token" },
      body: expect.objectContaining({ message, attribution }),
    });
  });
});
