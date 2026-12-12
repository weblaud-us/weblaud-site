import { describe, expect, it } from "vitest";
import { describeShowcaseLink, initialsOf, platformLabels } from "./showcase";

describe("describeShowcaseLink", () => {
  it("shows the bare domain for a client website and keeps the label for screen readers", () => {
    expect(
      describeShowcaseLink({ label: "Visit website", url: "https://www.aparsclassroom.com/" }),
    ).toEqual({
      text: "aparsclassroom.com",
      label: "Visit website",
      url: "https://www.aparsclassroom.com/",
      platform: "web",
    });
  });

  it("recognises store listings and keeps their labels", () => {
    expect(
      describeShowcaseLink({
        label: "Google Play",
        url: "https://play.google.com/store/apps/details?id=com.asgshop.acs",
      }),
    ).toMatchObject({ text: "Google Play", platform: "android" });
    expect(
      describeShowcaseLink({ label: "", url: "https://apps.apple.com/app/id123" }),
    ).toMatchObject({ text: "App Store", platform: "ios" });
  });

  it("treats WebLaud's own pages and unreadable URLs as plain labelled links", () => {
    expect(
      describeShowcaseLink({ label: "Read case study", url: "https://weblaud.com/projects/acs" }),
    ).toMatchObject({ text: "Read case study", platform: null });
    expect(describeShowcaseLink({ label: "Demo", url: "not a url" })).toMatchObject({
      text: "Demo",
      platform: null,
    });
  });
});

describe("platformLabels", () => {
  it("lists each platform once, in a fixed order", () => {
    expect(
      platformLabels([
        { label: "Google Play", url: "https://play.google.com/store/apps/details?id=a" },
        { label: "Visit website", url: "https://bondipathshala.education/" },
        { label: "Mirror", url: "https://www.bondipathshala.education/" },
        { label: "Case study", url: "https://weblaud.com/projects/x" },
      ]),
    ).toEqual(["Website", "Android app"]);
    expect(platformLabels([])).toEqual([]);
  });
});

describe("initialsOf", () => {
  it("keeps a short acronym and otherwise uses the first two initials", () => {
    expect(initialsOf("ACS Group")).toBe("ACS");
    expect(initialsOf("Bondi Pathshala")).toBe("BP");
    expect(initialsOf("Apar’s Classroom")).toBe("AC");
    expect(initialsOf("acme")).toBe("A");
    expect(initialsOf("   ")).toBe("?");
  });
});
