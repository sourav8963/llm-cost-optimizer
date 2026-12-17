import {
  MODELS,
  PROVIDER_LABELS,
  requireModel,
  type ModelPricing,
} from "@/lib/pricing/models";
import {
  REQUIRED_TIER,
  tierFor,
  type Tier,
} from "@/lib/pricing/tiers";
import type { Workload, WorkloadLine } from "@/lib/validation/workload";
import { ASSUMPTIONS, cacheHitRateFor } from "./assumptions";
import type {
  LeverKey,
  LeverSaving,
  LineResult,
  ModelOption,
  ReportResult,
  Verdict,
} from "./types";

const PER_M = 1_000_000;

interface MixPart {
  model: ModelPricing;
  /** Share of the line's requests sent to this model (0-1). */
  share: number;
}

/** A complete description of how a line is served. Cost is a pure function of this. */
export interface ServingState {
  mix: MixPart[];
  caching: boolean;
  batching: boolean;
}

function inputCostPerRequest(
  line: WorkloadLine,
  model: ModelPricing,
  useCache: boolean,
  batch: boolean,
): number {
  const input = line.avgInputTokens;
  const prefix = input * (line.repeatedPrefixPct / 100);
  const canCache =
    useCache &&
    model.cachedInputPerM !== undefined &&
    prefix >= model.minCacheTokens &&
    !(batch && !model.cacheStacksWithBatch);
  if (!canCache) return (input * model.inputPerM) / PER_M;
  const hit = cacheHitRateFor(line.requestsPerMonth);
  const writePrice = model.cacheWritePerM ?? model.inputPerM;
  const cachedPart =
    prefix * (hit * (model.cachedInputPerM as number) + (1 - hit) * writePrice);
  return ((input - prefix) * model.inputPerM + cachedPart) / PER_M;
}

function costPerRequest(
  line: WorkloadLine,
  model: ModelPricing,
  useCache: boolean,
  batch: boolean,
): number {
  const base =
    inputCostPerRequest(line, model, useCache, batch) +
    (line.avgOutputTokens * model.outputPerM) / PER_M;
  return batch ? base * (1 - model.batchDiscount) : base;
}

/** Monthly cost (USD, list price) of serving a line in the given state. */
export function monthlyCost(line: WorkloadLine, state: ServingState): number {
  let total = 0;
  for (const part of state.mix) {
    const requests = line.requestsPerMonth * part.share;
    const batchShare =
      state.batching && part.model.batchDiscount > 0 ? line.batchablePct / 100 : 0;
    total +=
      requests * (1 - batchShare) * costPerRequest(line, part.model, state.caching, false);
    total +=
      requests * batchShare * costPerRequest(line, part.model, state.caching, true);
  }
  return total;
}

function eligibleModels(line: WorkloadLine): ModelPricing[] {
  const required = REQUIRED_TIER[line.quality];
  return MODELS.filter((m) => tierFor(m, line.taskType) <= required);
}

function single(model: ModelPricing, line: WorkloadLine): ServingState {
  return {
    mix: [{ model, share: 1 }],
    caching: line.alreadyCaching,
    batching: line.alreadyBatching,
  };
}

function routingShare(line: WorkloadLine): number {
  const raw =
    ASSUMPTIONS.routingEasyShare[line.taskType] *
    ASSUMPTIONS.routingQualityMultiplier[line.quality];
  return Math.min(raw, ASSUMPTIONS.routingMaxShare);
}

function tradeoff(current: ModelPricing, option: ModelPricing, tier: Tier, currentTier: Tier): string {
  const parts: string[] = [];
  if (option.id === current.id) return "Your current model. No migration needed.";
  parts.push(
    option.provider === current.provider
      ? "Same vendor, no new integration."
      : "New vendor: new SDK and billing, prompts may need retuning.",
  );
  if (tier > currentTier) parts.push("Lower quality tier: run your own evals before switching.");
  else if (tier === currentTier) parts.push("Same quality tier.");
  else parts.push("Higher quality tier.");
  return parts.join(" ");
}

const usd = (n: number) =>
  n >= 100 ? `$${Math.round(n).toLocaleString("en-US")}` : `$${n.toFixed(2)}`;

export function analyseLine(line: WorkloadLine, index: number): LineResult {
  const current = requireModel(line.modelId);
  const currentTier = tierFor(current, line.taskType);
  const required = REQUIRED_TIER[line.quality];
  const warnings: string[] = [];

  const s0 = single(current, line);
  const c0 = monthlyCost(line, s0);

  if (currentTier > required) {
    warnings.push(
      `${current.name} sits below the quality tier you asked for on this task. We did not recommend an upgrade because the engine only looks for savings.`,
    );
  }

  // Lever 1: downgrade. Cheapest eligible model, ranked with today's caching/batch setup.
  const ranked = eligibleModels(line)
    .map((m) => ({ model: m, cost: monthlyCost(line, single(m, line)) }))
    .sort((a, b) => a.cost - b.cost || a.model.id.localeCompare(b.model.id));
  const best = ranked[0];
  const worthMoving =
    best !== undefined &&
    best.model.id !== current.id &&
    best.cost <= c0 * (1 - ASSUMPTIONS.minCostImprovement);
  const recommended = worthMoving ? best.model : current;
  const s1 = single(recommended, line);
  const c1 = monthlyCost(line, s1);

  // Lever 2: routing. Easy requests go to a small model; the rest stay on `recommended`.
  const recTier = tierFor(recommended, line.taskType);
  const r = recTier >= 3 ? 0 : routingShare(line);
  let routingTarget: ModelPricing | null = null;
  if (r > 0) {
    const recCost = c1;
    const candidate = MODELS.filter((m) => tierFor(m, line.taskType) <= 3)
      .map((m) => ({ model: m, cost: monthlyCost(line, single(m, line)) }))
      .sort((a, b) => a.cost - b.cost || a.model.id.localeCompare(b.model.id))[0];
    if (
      candidate &&
      candidate.model.id !== recommended.id &&
      candidate.cost <= recCost * (1 - ASSUMPTIONS.minCostImprovement)
    ) {
      routingTarget = candidate.model;
    }
  }
  const s2: ServingState = routingTarget
    ? {
        mix: [
          { model: recommended, share: 1 - r },
          { model: routingTarget, share: r },
        ],
        caching: s1.caching,
        batching: s1.batching,
      }
    : s1;
  const c2 = monthlyCost(line, s2);

  // Lever 3: prompt caching, priced on the models we now actually use.
  const s3Try: ServingState = { ...s2, caching: true };
  const c3Try = monthlyCost(line, s3Try);
  const cachingApplies = !s2.caching && c3Try < c2 - 1e-9;
  const s3 = cachingApplies ? s3Try : s2;
  const c3 = cachingApplies ? c3Try : c2;

  // Lever 4: batch pricing on the share of traffic that can wait.
  const s4Try: ServingState = { ...s3, batching: true };
  const c4Try = monthlyCost(line, s4Try);
  const batchApplies = !s3.batching && c4Try < c3 - 1e-9;
  const c4 = batchApplies ? c4Try : c3;

  // Lever 5: Meterline committed capacity, flat discount on what is left.
  const c5 = c4 * (1 - ASSUMPTIONS.committedDiscount);

  const levers: LeverSaving[] = [
    {
      lever: "downgrade",
      savings: c0 - c1,
      applied: recommended.id !== current.id,
      detail:
        recommended.id !== current.id
          ? `Move to ${recommended.name}.`
          : "No cheaper model meets your quality requirement by a meaningful margin.",
    },
    {
      lever: "routing",
      savings: c1 - c2,
      applied: routingTarget !== null,
      detail: routingTarget
        ? `Send about ${Math.round(r * 100)}% of easy requests to ${routingTarget.name}.`
        : r === 0
          ? "Routing is not applied for this task or quality requirement."
          : "No small model is cheap enough to make routing worthwhile.",
    },
    {
      lever: "caching",
      savings: c2 - c3,
      applied: cachingApplies,
      detail: cachingApplies
        ? `Cache the repeated prefix at roughly ${Math.round(cacheHitRateFor(line.requestsPerMonth) * 100)}% hit rate.`
        : line.alreadyCaching
          ? "You told us you already cache."
          : "Prefix too short or caching not cheaper on these models.",
    },
    {
      lever: "batch",
      savings: c3 - c4,
      applied: batchApplies,
      detail: batchApplies
        ? `Batch the ${Math.round(line.batchablePct)}% of traffic that can wait 24 hours.`
        : line.alreadyBatching
          ? "You told us you already batch."
          : "No batchable traffic, or these models have no batch discount.",
    },
    {
      lever: "committed",
      savings: c4 - c5,
      applied: true,
      detail: `Meterline committed capacity at a flat ${ASSUMPTIONS.committedDiscount * 100}% off list.`,
    },
  ];

  const options: ModelOption[] = ranked.slice(0, 3).map(({ model, cost }) => ({
    modelId: model.id,
    name: model.name,
    providerLabel: PROVIDER_LABELS[model.provider],
    tier: tierFor(model, line.taskType),
    monthlyCost: cost,
    costRatio: c0 > 0 ? cost / c0 : 1,
    tradeoff: tradeoff(current, model, tierFor(model, line.taskType), currentTier),
  }));

  const diy = c0 - c4;
  let reason: string;
  if (diy < 1e-9) {
    reason = `${current.name} is already about the cheapest way to meet your quality bar; the remaining saving is Meterline's commit discount.`;
  } else {
    const steps: string[] = [];
    if (levers[0].applied) steps.push(`switch to ${recommended.name}`);
    if (levers[1].applied && routingTarget) steps.push(`route easy requests to ${routingTarget.name}`);
    if (levers[2].applied) steps.push("cache the repeated prefix");
    if (levers[3].applied) steps.push("batch what can wait");
    reason = `${steps.join(", ")} to cut ${usd(c0)} to ${usd(c4)} a month.`;
    reason = reason.charAt(0).toUpperCase() + reason.slice(1);
  }

  return {
    index,
    label: line.label || `Line ${index + 1}`,
    currentModelId: current.id,
    currentModelName: current.name,
    currentMonthly: c0,
    recommendedModelId: recommended.id,
    recommendedModelName: recommended.name,
    routingTargetId: routingTarget?.id ?? null,
    routingShare: routingTarget ? r : 0,
    optimisedMonthly: c4,
    withCommitMonthly: c5,
    levers,
    diySavings: diy,
    totalSavings: c0 - c5,
    reason,
    options,
    warnings,
  };
}

const LEVER_KEYS: LeverKey[] = ["downgrade", "routing", "caching", "batch", "committed"];

export function verdictFor(
  current: number,
  diySavings: number,
  totalSavings: number,
): Verdict {
  if (
    diySavings < ASSUMPTIONS.efficientBelowUsd ||
    diySavings < current * ASSUMPTIONS.efficientBelowPct
  ) {
    return "efficient";
  }
  return totalSavings >= ASSUMPTIONS.meterlineAboveUsd ? "meterline" : "worthwhile";
}

export function analyseWorkload(workload: Workload): ReportResult {
  const lines = workload.lines.map((l, i) => analyseLine(l, i));
  const sum = (f: (l: LineResult) => number) => lines.reduce((a, l) => a + f(l), 0);

  const currentMonthly = sum((l) => l.currentMonthly);
  const optimisedMonthly = sum((l) => l.optimisedMonthly);
  const withCommitMonthly = sum((l) => l.withCommitMonthly);
  const leverTotals = Object.fromEntries(
    LEVER_KEYS.map((k) => [
      k,
      sum((l) => l.levers.find((x) => x.lever === k)?.savings ?? 0),
    ]),
  ) as Record<LeverKey, number>;

  const diySavingsMonthly = currentMonthly - optimisedMonthly;
  const totalSavingsMonthly = currentMonthly - withCommitMonthly;

  return {
    lines,
    totals: {
      currentMonthly,
      optimisedMonthly,
      withCommitMonthly,
      diySavingsMonthly,
      totalSavingsMonthly,
      totalSavingsAnnual: totalSavingsMonthly * 12,
      savingsPct: currentMonthly > 0 ? totalSavingsMonthly / currentMonthly : 0,
      leverTotals,
    },
    verdict: verdictFor(currentMonthly, diySavingsMonthly, totalSavingsMonthly),
    pricingCheckedOn: MODELS[0].checkedOn,
  };
}
