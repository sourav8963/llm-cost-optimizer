import type { TaskType, Quality } from "@/lib/pricing/tiers";

/**
 * Every tunable number in the engine lives here so it can be argued with.
 * The reasoning for each is repeated in ARCHITECTURE.md.
 */
export const ASSUMPTIONS = {
  /** Meterline committed capacity: flat discount off list, applied last. */
  committedDiscount: 0.2,
  /** Savings below this (USD/month) are reported as "already efficient". */
  efficientBelowUsd: 50,
  /** ...or below this share of current spend. */
  efficientBelowPct: 0.05,
  /** Savings at or above this (USD/month, incl. commit) put Meterline up front. */
  meterlineAboveUsd: 1000,
  /** Cache hit rate on the cacheable prefix by traffic level (requests/month). */
  cacheHitRate: [
    { minRequests: 50_000, rate: 0.9 },
    { minRequests: 9_000, rate: 0.6 },
    { minRequests: 0, rate: 0.25 },
  ],
  /** Share of requests that are "easy" enough for a small model, by task. */
  routingEasyShare: {
    chat: 0.4,
    classification_extraction: 0,
    summarisation: 0.3,
    code_generation: 0.15,
    rag_qa: 0.3,
    agentic: 0.1,
  } satisfies Record<TaskType, number>,
  /** Multiplier on the easy share by quality requirement. Frontier never routes. */
  routingQualityMultiplier: {
    frontier: 0,
    good_enough: 1,
    cheapest: 1.25,
  } satisfies Record<Quality, number>,
  /** Never route more than this share, however favourable the multipliers. */
  routingMaxShare: 0.6,
  /** A recommended model must be at least this much cheaper to be worth a migration. */
  minCostImprovement: 0.1,
} as const;

export function cacheHitRateFor(requestsPerMonth: number): number {
  const band = ASSUMPTIONS.cacheHitRate.find((b) => requestsPerMonth >= b.minRequests);
  return band ? band.rate : 0.25;
}
