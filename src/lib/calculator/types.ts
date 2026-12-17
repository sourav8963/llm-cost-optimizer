import type { Tier } from "@/lib/pricing/tiers";

export type LeverKey = "downgrade" | "routing" | "caching" | "batch" | "committed";

export interface LeverSaving {
  lever: LeverKey;
  /** USD per month saved by this lever, applied in the documented order. */
  savings: number;
  applied: boolean;
  detail: string;
}

export interface ModelOption {
  modelId: string;
  name: string;
  providerLabel: string;
  tier: Tier;
  /** Monthly cost for this line if moved to this model with the line's current caching and batch setup. */
  monthlyCost: number;
  /** Cost relative to the current model (1 = same). */
  costRatio: number;
  tradeoff: string;
}

export interface LineResult {
  index: number;
  label: string;
  currentModelId: string;
  currentModelName: string;
  currentMonthly: number;
  recommendedModelId: string;
  recommendedModelName: string;
  routingTargetId: string | null;
  routingShare: number;
  /** Monthly cost after levers 1-4 (no Meterline commit). */
  optimisedMonthly: number;
  /** Monthly cost after the 20% committed-capacity discount. */
  withCommitMonthly: number;
  levers: LeverSaving[];
  diySavings: number;
  totalSavings: number;
  reason: string;
  options: ModelOption[];
  warnings: string[];
}

export type Verdict = "meterline" | "worthwhile" | "efficient";

export interface ReportResult {
  lines: LineResult[];
  totals: {
    currentMonthly: number;
    optimisedMonthly: number;
    withCommitMonthly: number;
    diySavingsMonthly: number;
    totalSavingsMonthly: number;
    totalSavingsAnnual: number;
    savingsPct: number;
    leverTotals: Record<LeverKey, number>;
  };
  verdict: Verdict;
  pricingCheckedOn: string;
}
