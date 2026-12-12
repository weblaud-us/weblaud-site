import { describe, expect, it } from "vitest";
import { productsForLandingPath } from "~/data/product-links";
import { COMPANY } from "~/lib/constants";
import { buildLandingMeta } from "~/lib/landing-schema";
import { allLandingPages, getSolutionPage } from "./index";
import {
  AI_VOICE_RECEPTIONISTS_PATH,
  AI_WORKFLOW_AUTOMATION_PATH,
  LANDING_LINKS,
  relatedLandingLinks,
} from "./links";

describe("LANDING_LINKS", () => {
  it("lists exactly the pages in the landing catalog", () => {
    expect(LANDING_LINKS.map((l) => l.path).sort()).toEqual(
      allLandingPages.map((p) => p.path).sort(),
    );
  });

  it.each([
    ["ai-workflow-automation", AI_WORKFLOW_AUTOMATION_PATH, "laudeai"],
    ["ai-voice-receptionists", AI_VOICE_RECEPTIONISTS_PATH, "laudline"],
  ])("publishes distinct metadata and related product proof for %s", (slug, path, product) => {
    const page = getSolutionPage(slug);
    expect(page).toBeDefined();
    if (!page) return;

    expect(page.path).toBe(path);
    expect(buildLandingMeta(page)).toContainEqual({
      tagName: "link",
      rel: "canonical",
      href: `${COMPANY.url}${path}`,
    });
    expect(allLandingPages.filter((candidate) => candidate.h1 === page.h1)).toEqual([page]);
    expect(allLandingPages.filter((candidate) => candidate.metaTitle === page.metaTitle)).toEqual([page]);
    expect(allLandingPages.filter((candidate) => candidate.metaDescription === page.metaDescription)).toEqual([page]);
    expect(page.secondaryCtaLink?.to).toBe("/software-development-cost");
    expect(productsForLandingPath(path).map(({ slug }) => slug)).toEqual([product]);
  });
});

describe("relatedLandingLinks", () => {
  it("never links a page to itself and respects the limit", () => {
    for (const { path } of LANDING_LINKS) {
      const related = relatedLandingLinks(path, 6);
      expect(related).toHaveLength(6);
      expect(related.map((l) => l.path)).not.toContain(path);
      expect(new Set(related.map((l) => l.path)).size).toBe(related.length);
    }
  });

  it("leads with siblings and still reaches the other groups", () => {
    const related = relatedLandingLinks("/solutions/saas-mvp", 6);
    expect(related[0].group).toBe("solutions");
    expect(related.some((l) => l.group === "vs")).toBe(true);
    expect(related.some((l) => l.group === "guide")).toBe(true);
  });
});
