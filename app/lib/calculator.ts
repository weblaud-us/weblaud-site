import { TIMELINE } from "./constants";
import type { CalculatorConfig, RateOption, TimelineSpeed } from "./types";

export interface EstimateSelection {
  projectTypeId: string;
  featureIds: string[];
  speedId: string;
}

export interface EstimateSummary {
  totalWeeks: number;
  costMin: number;
  costMax: number;
}

export interface EstimateResult extends EstimateSummary {
  projectType?: RateOption;
  features: RateOption[];
  speed?: TimelineSpeed;
  availableSpeeds: TimelineSpeed[];
}

export type EstimateEmailStatus = "sent" | "limited" | "unavailable" | "unknown";

export interface EstimateReceipt {
  selection: EstimateSelection;
  result: EstimateSummary;
  emailStatus: EstimateEmailStatus;
}

export type EstimateSubmissionResponse =
  | { submissionId: string; ok: true; receipt?: EstimateReceipt }
  | { submissionId: string; ok: false; error: string };

export const EARLIER_SPEED_ID = "expedited";

const DEFAULT_RANGE_SPREAD_PCT = 0.28;
const DEFAULT_ROUND_TO_NEAREST = 500;

export function estimateSelectionKey({ projectTypeId, featureIds, speedId }: EstimateSelection): string {
  return JSON.stringify([projectTypeId, [...featureIds].sort(), speedId]);
}

export function estimateEmailMessage(status: EstimateEmailStatus): string {
  switch (status) {
    case "sent": return "Check your inbox for a copy of this estimate.";
    case "limited": return "We already emailed an estimate to this address in the last 24 hours. This estimate is available here.";
    case "unavailable": return "We couldn’t email a copy. You can use this estimate or try sending it again.";
    case "unknown": return "Your estimate is available here.";
  }
}

function snap(amount: number, increment: number): number {
  if (!Number.isFinite(increment) || increment <= 0) return Math.round(amount);
  return Math.round(amount / increment) * increment;
}

export function estimateProject(
  config: CalculatorConfig,
  selection: EstimateSelection,
): EstimateResult {
  const projectType =
    config.projectTypes.find((p) => p.id === selection.projectTypeId) ??
    config.projectTypes[0];
  // Preserve the order the admin configured them in, and drop unknown ids.
  const features = config.features.filter((f) =>
    selection.featureIds.includes(f.id),
  );

  const featureWeeks = features.reduce((acc, f) => acc + (f.weeks || 0), 0);
  const featureCostMultiplier = features.reduce(
    (acc, f) => acc + (f.costMultiplier || 0),
    0,
  );

  const scopeWeeks = (projectType?.weeks ?? 0) + featureWeeks;
  const weeksAtSpeed = (option?: TimelineSpeed) =>
    Math.max(TIMELINE.min, Math.round((scopeWeeks + (option?.weeksOffset ?? 0)) * 10) / 10);
  const standardSpeed = config.timelineSpeeds.find(({ id }) => id === "standard")
    ?? config.timelineSpeeds.find(({ id }) => id !== EARLIER_SPEED_ID);
  const availableSpeeds = config.timelineSpeeds.filter((option) => {
    if (option.id !== EARLIER_SPEED_ID) return true;
    if (!standardSpeed) return false;
    const earlierWeeks = weeksAtSpeed(option);
    return earlierWeeks <= TIMELINE.max && earlierWeeks < weeksAtSpeed(standardSpeed);
  });
  const speed = availableSpeeds.find(({ id }) => id === selection.speedId)
    ?? (selection.speedId === EARLIER_SPEED_ID ? standardSpeed : undefined)
    ?? availableSpeeds[0];
  const totalWeeks = weeksAtSpeed(speed);

  const increment = config.roundToNearest ?? DEFAULT_ROUND_TO_NEAREST;
  const spread = config.rangeSpreadPct ?? DEFAULT_RANGE_SPREAD_PCT;

  const rawCost =
    config.baseCost *
    (projectType?.costMultiplier ?? 1) *
    (1 + featureCostMultiplier) *
    (speed?.multiplier ?? 1);

  const costMin = snap(rawCost, increment);
  const costMax = snap(costMin * (1 + spread), increment);

  return { totalWeeks, costMin, costMax, projectType, features, speed, availableSpeeds };
}
