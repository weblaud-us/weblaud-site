import { describe, expect, it } from "vitest";
import { estimateProject, estimateSelectionKey } from "./calculator";
import { DEFAULT_CALCULATOR_CONFIG, presentCalculatorConfig } from "./calculator-defaults";
import { TIMELINE } from "./constants";
import type { CalculatorConfig } from "./types";

/**
 * Kept byte-for-byte in step with the fixture in
 * backend/src/modules/estimates/estimate.util.spec.ts so the two
 * implementations of the pricing arithmetic are provably identical.
 */
const CONFIG: CalculatorConfig = {
  baseCost: 4500,
  rangeSpreadPct: 0.28,
  roundToNearest: 500,
  projectTypes: [
    { id: "operations", title: "Operations", desc: "", weeks: 6, costMultiplier: 1.0 },
    { id: "webapp", title: "Web App", desc: "", weeks: 8, costMultiplier: 1.25 },
    { id: "ai", title: "AI Engine", desc: "", weeks: 10, costMultiplier: 1.5 },
  ],
  features: [
    { id: "auth", title: "Auth", desc: "", weeks: 1, costMultiplier: 0.1 },
    { id: "payments", title: "Payments", desc: "", weeks: 1, costMultiplier: 0.15 },
    { id: "ai_integration", title: "AI", desc: "", weeks: 2, costMultiplier: 0.25 },
  ],
  timelineSpeeds: [
    { id: "standard", label: "Standard", multiplier: 1.0, weeksOffset: 0 },
    { id: "expedited", label: "Expedited", multiplier: 1.25, weeksOffset: -2 },
  ],
};

const base = { projectTypeId: "operations", featureIds: [], speedId: "standard" };

describe("estimateProject", () => {
  it("computes the base case with no features", () => {
    const r = estimateProject(CONFIG, base);
    expect(r.totalWeeks).toBe(6);
    expect(r.costMin).toBe(4500); // 4500 * 1.0 * 1 * 1.0
    expect(r.costMax).toBe(6000); // 4500 * 1.28 = 5760, snapped to 500
  });

  it("stacks feature weeks and cost multipliers additively", () => {
    const r = estimateProject(CONFIG, {
      ...base,
      featureIds: ["auth", "payments"],
    });
    expect(r.totalWeeks).toBe(8); // 6 + 1 + 1
    expect(r.costMin).toBe(5500); // 4500 * 1.25 = 5625 -> 5500
    expect(r.features.map((f) => f.id)).toEqual(["auth", "payments"]);
  });

  it("applies the project type and speed multipliers", () => {
    const r = estimateProject(CONFIG, {
      projectTypeId: "webapp",
      featureIds: [],
      speedId: "expedited",
    });
    expect(r.totalWeeks).toBe(6); // 8 + 0 - 2
    expect(r.costMin).toBe(7000); // 4500 * 1.25 * 1.25 = 7031.25 -> 7000
  });

  it("keeps the four-week minimum and preserves durations above the typical window", () => {
    const long = estimateProject(
      {
        ...CONFIG,
        projectTypes: [{ id: "x", title: "X", desc: "", weeks: 40, costMultiplier: 1 }],
      },
      { ...base, projectTypeId: "x" },
    );
    expect(long.totalWeeks).toBe(40);

    const short = estimateProject(
      {
        ...CONFIG,
        projectTypes: [{ id: "x", title: "X", desc: "", weeks: 1, costMultiplier: 1 }],
      },
      { ...base, projectTypeId: "x" },
    );
    expect(short.totalWeeks).toBe(TIMELINE.min);
  });

  it("falls back to standard for large scopes and at the four-week floor", () => {
    const long = estimateProject(DEFAULT_CALCULATOR_CONFIG, {
      projectTypeId: "ai",
      featureIds: DEFAULT_CALCULATOR_CONFIG.features.map(({ id }) => id),
      speedId: "expedited",
    });
    expect(long).toMatchObject({ totalWeeks: 19, costMin: 14000, costMax: 18000 });
    expect(long.availableSpeeds.map(({ id }) => id)).toEqual(["standard"]);
    expect(long.speed?.id).toBe("standard");

    const short = estimateProject({
      ...CONFIG,
      projectTypes: [{ ...CONFIG.projectTypes[0], weeks: 4 }],
    }, { ...base, speedId: "expedited" });
    expect(short).toMatchObject({ totalWeeks: 4, costMin: 4500 });
    expect(short.speed?.id).toBe("standard");
  });

  it("offers no paid earlier target without another configured timeline to compare", () => {
    const estimate = estimateProject({
      ...CONFIG,
      timelineSpeeds: CONFIG.timelineSpeeds.filter(({ id }) => id === "expedited"),
    }, { ...base, speedId: "expedited" });
    expect(estimate.availableSpeeds).toEqual([]);
    expect(estimate.speed).toBeUndefined();
  });

  it("honours a configured rounding increment and range spread", () => {
    const r = estimateProject(
      { ...CONFIG, roundToNearest: 1000, rangeSpreadPct: 0.5 },
      base,
    );
    expect(r.costMin).toBe(5000); // 4500 -> nearest 1000
    expect(r.costMax).toBe(8000); // 7500 -> nearest 1000
  });

  it("falls back to plain rounding when the increment is unusable", () => {
    const r = estimateProject({ ...CONFIG, roundToNearest: 0 }, base);
    expect(r.costMin).toBe(4500);
  });

  it("ignores unknown feature ids and falls back for unknown type/speed ids", () => {
    const r = estimateProject(CONFIG, {
      projectTypeId: "nope",
      featureIds: ["nope", "auth"],
      speedId: "nope",
    });
    expect(r.features.map((f) => f.id)).toEqual(["auth"]);
    expect(r.projectType?.id).toBe("operations");
    expect(r.speed?.id).toBe("standard");
  });

  it("survives an empty config without throwing", () => {
    const r = estimateProject(
      {
        baseCost: 4500,
        rangeSpreadPct: 0.28,
        roundToNearest: 500,
        projectTypes: [],
        features: [],
        timelineSpeeds: [],
      },
      base,
    );
    expect(r.totalWeeks).toBe(TIMELINE.min);
    expect(r.costMin).toBe(4500);
    expect(r.features).toEqual([]);
  });
});

it("matches a receipt only to the same project, features and delivery pace", () => {
  const selection = { ...base, featureIds: ["auth", "payments"] };
  expect(estimateSelectionKey(selection)).toBe(
    estimateSelectionKey({ ...selection, featureIds: ["payments", "auth"] }),
  );
  expect(estimateSelectionKey(selection)).not.toBe(estimateSelectionKey(base));
  expect(estimateSelectionKey(selection)).not.toBe(
    estimateSelectionKey({ ...selection, speedId: "expedited" }),
  );
});

describe("presentCalculatorConfig", () => {
  it.each([
    "Regular agile iterations (4–14 weeks total)",
    "Regular agile iterations; the total length follows the selected scope",
    "Milestones planned around the selected scope",
  ])("presents the seeded and reviewed timeline copy without changing the estimate", (description) => {
    const config: CalculatorConfig = {
      ...DEFAULT_CALCULATOR_CONFIG,
      projectTypes: [{
        ...DEFAULT_CALCULATOR_CONFIG.projectTypes[0],
        title: "Operations Platform / Admin Portal",
        desc: "Internal dashboards, permissions, records and approval workflows.",
      }],
      features: [{
        ...DEFAULT_CALCULATOR_CONFIG.features[0],
        title: "User Auth & Multi-Role RBAC",
        desc: "SSO, OAuth, granular permissions",
      }],
      timelineSpeeds: [
        {
          ...DEFAULT_CALCULATOR_CONFIG.timelineSpeeds[0],
          label: "Standard Sprint Pace",
          desc: description,
        },
        {
          ...DEFAULT_CALCULATOR_CONFIG.timelineSpeeds[1],
          label: "Accelerated delivery",
          desc: "Additional engineering capacity, subject to scope and availability",
        },
      ],
    };
    const before = structuredClone(config);
    const presented = presentCalculatorConfig(config);

    expect(presented.projectTypes[0]).toEqual(DEFAULT_CALCULATOR_CONFIG.projectTypes[0]);
    expect(presented.features[0]).toEqual(DEFAULT_CALCULATOR_CONFIG.features[0]);
    expect(presented.timelineSpeeds).toEqual(DEFAULT_CALCULATOR_CONFIG.timelineSpeeds);
    expect(estimateProject(presented, base)).toMatchObject({ costMin: 4500, costMax: 6000, totalWeeks: 6 });
    expect(config).toEqual(before);
  });

  it("keeps custom values for stock IDs and leaves custom options in place", () => {
    const config: CalculatorConfig = {
      ...DEFAULT_CALCULATOR_CONFIG,
      projectTypes: [{
        ...DEFAULT_CALCULATOR_CONFIG.projectTypes[0],
        title: "Private operations tool",
        desc: "Internal dashboards, permissions, records and approval workflows.",
        weeks: 7,
      }],
      features: [
        { ...DEFAULT_CALCULATOR_CONFIG.features[0], title: "User Auth & Multi-Role RBAC", desc: "Login with our directory" },
        { id: "backfill", title: "Migrate records", desc: "Import warehouse records", weeks: 2, costMultiplier: 0.3 },
      ],
      timelineSpeeds: [{
        ...DEFAULT_CALCULATOR_CONFIG.timelineSpeeds[0],
        label: "Standard delivery",
        desc: "Release after the annual inventory count",
        weeksOffset: 2,
      }],
    };
    const presented = presentCalculatorConfig(config);

    expect(presented.projectTypes[0]).toMatchObject({
      title: "Private operations tool",
      desc: DEFAULT_CALCULATOR_CONFIG.projectTypes[0].desc,
      weeks: 7,
    });
    expect(presented.features[0]).toMatchObject({ title: "Accounts and permissions", desc: "Login with our directory" });
    expect(presented.features[1]).toEqual(config.features[1]);
    expect(presented.timelineSpeeds[0]).toMatchObject({
      label: "Standard timeline",
      desc: "Release after the annual inventory count",
      weeksOffset: 2,
    });
  });
});
