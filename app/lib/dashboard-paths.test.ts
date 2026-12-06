import { describe, expect, it } from "vitest";
import { isDashboardPath } from "./dashboard-paths";

describe("isDashboardPath", () => {
  it("matches the dashboard app's paths", () => {
    expect(isDashboardPath("/portal")).toBe(true);
    expect(isDashboardPath("/portal/login")).toBe(true);
    expect(isDashboardPath("/cpadmin/login?reset=1")).toBe(true);
    expect(isDashboardPath("/sign/abc")).toBe(true);
    expect(isDashboardPath("/email-preferences/unsubscribe")).toBe(true);
  });

  it("leaves marketing paths alone, including look-alike prefixes", () => {
    expect(isDashboardPath("/")).toBe(false);
    expect(isDashboardPath("/projects")).toBe(false);
    expect(isDashboardPath("/portfolio")).toBe(false);
    expect(isDashboardPath("/signup")).toBe(false);
    expect(isDashboardPath("/contact#portal")).toBe(false);
  });
});
