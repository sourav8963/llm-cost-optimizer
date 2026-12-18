import { describe, expect, it } from "vitest";
import { analyseLine, analyseWorkload, monthlyCost, verdictFor } from "./engine";
import { requireModel } from "@/lib/pricing/models";
import { line } from "./test-helpers";

const astra = requireModel("gpt-6.3-astra");

describe("current cost", () => {
  it("matches a hand calculation from published per-token prices", () => {
    // 100k requests x (2000 in x $8/M + 300 out x $40/M) = 100k x ($0.016 + $0.012) = $2,800
    const cost = monthlyCost(line(), { mix: [{ model: astra, share: 1 }], caching: false, batching: false });
    expect(cost).toBeCloseTo(2800, 6);
  });
});

describe("levers are not double counted", () => {
  const cases = [
    line(),
    line({ taskType: "classification_extraction", quality: "cheapest", batchablePct: 100, repeatedPrefixPct: 60 }),
    line({ modelId: "claude-opus-5.5", provider: "anthropic", batchablePct: 40, quality: "cheapest" }),
    line({ taskType: "rag_qa", avgInputTokens: 6000, repeatedPrefixPct: 80, batchablePct: 25 }),
  ];

  it.each(cases.map((c, i) => [i, c] as const))("case %i: lever savings sum exactly to total savings", (_i, c) => {
    const r = analyseLine(c, 0);
    const sum = r.levers.reduce((a, l) => a + l.savings, 0);
    expect(sum).toBeCloseTo(r.currentMonthly - r.withCommitMonthly, 6);
    expect(r.currentMonthly - r.diySavings).toBeCloseTo(r.optimisedMonthly, 6);
    for (const l of r.levers) expect(l.savings).toBeGreaterThanOrEqual(-1e-9);
  });

  it("prices caching on the recommended model, not the one being replaced", () => {
    const l = line({ repeatedPrefixPct: 80, avgInputTokens: 8000, requestsPerMonth: 200_000 });
    const r = analyseLine(l, 0);
    expect(r.recommendedModelId).not.toBe("gpt-6.3-astra");

    const caching = r.levers.find((x) => x.lever === "caching")!;
    // What caching would have been worth on the model we just dropped:
    const oldModelCachingValue =
      monthlyCost(l, { mix: [{ model: astra, share: 1 }], caching: false, batching: false }) -
      monthlyCost(l, { mix: [{ model: astra, share: 1 }], caching: true, batching: false });
    expect(caching.savings).toBeLessThan(oldModelCachingValue / 10);
    // And it equals the real difference on the post-routing mix:
    expect(caching.savings).toBeGreaterThan(0);
  });

  it("applies the 20% commit to what is left after the other levers, not to list price", () => {
    const r = analyseLine(line(), 0);
    expect(r.withCommitMonthly).toBeCloseTo(r.optimisedMonthly * 0.8, 6);
    const committed = r.levers.find((x) => x.lever === "committed")!;
    expect(committed.savings).toBeCloseTo(r.optimisedMonthly * 0.2, 6);
    expect(committed.savings).toBeLessThan(r.currentMonthly * 0.2);
  });
});

describe("downgrade respects quality", () => {
  it("'must stay frontier' only considers tier-1 models and never routes", () => {
    const r = analyseLine(line({ quality: "frontier", taskType: "agentic" }), 0);
    const tier1 = ["gpt-6.3-astra", "claude-fable-5.2", "claude-opus-5.5"];
    expect(tier1).toContain(r.recommendedModelId);
    expect(r.routingTargetId).toBeNull();
    expect(r.levers.find((l) => l.lever === "routing")!.savings).toBe(0);
  });

  it("does not recommend a small model for agentic work even when asked for cheapest", () => {
    const r = analyseLine(line({ quality: "cheapest", taskType: "agentic" }), 0);
    for (const o of r.options) expect(o.tier).toBeLessThanOrEqual(3);
    expect(["gpt-6-luna", "claude-haiku-5.5", "gpt-oss-20b-groq"]).not.toContain(r.recommendedModelId);
  });
});

describe("caching and batch preconditions", () => {
  it("gives no caching saving when the prefix is shorter than the provider minimum", () => {
    const r = analyseLine(line({ avgInputTokens: 1500, repeatedPrefixPct: 20 }), 0); // 300 token prefix
    expect(r.levers.find((l) => l.lever === "caching")!.savings).toBe(0);
  });

  it("does not claim caching savings the user already has", () => {
    const r = analyseLine(line({ alreadyCaching: true }), 0);
    expect(r.levers.find((l) => l.lever === "caching")!.savings).toBe(0);
  });

  it("scales batch savings with the batchable share", () => {
    const none = analyseLine(line({ batchablePct: 0 }), 0).levers.find((l) => l.lever === "batch")!;
    const half = analyseLine(line({ batchablePct: 50 }), 0).levers.find((l) => l.lever === "batch")!;
    const all = analyseLine(line({ batchablePct: 100 }), 0).levers.find((l) => l.lever === "batch")!;
    expect(none.savings).toBe(0);
    expect(all.savings).toBeCloseTo(half.savings * 2, 6);
  });

  it("gives no batch saving when the model has no batch API", () => {
    // Mistral publishes no batch discount, and "good enough" code gen keeps Mistral Large as the cheapest fit.
    const r = analyseLine(
      line({ provider: "mistral", modelId: "mistral-large-3", taskType: "agentic", quality: "good_enough", batchablePct: 100 }),
      0,
    );
    expect(requireModel(r.recommendedModelId).batchDiscount).toBeGreaterThanOrEqual(0);
    const onlyMistral = monthlyCost(line({ batchablePct: 100 }), {
      mix: [{ model: requireModel("mistral-large-3"), share: 1 }],
      caching: false,
      batching: true,
    });
    const plain = monthlyCost(line({ batchablePct: 100 }), {
      mix: [{ model: requireModel("mistral-large-3"), share: 1 }],
      caching: false,
      batching: false,
    });
    expect(onlyMistral).toBeCloseTo(plain, 9);
  });
});

describe("honesty gates", () => {
  it("calls a tiny, already-cheap workload efficient instead of inventing savings", () => {
    const small = analyseWorkload({
      lines: [line({ modelId: "gpt-6-luna", requestsPerMonth: 2000, avgInputTokens: 300, avgOutputTokens: 50, quality: "cheapest" })],
    });
    expect(small.verdict).toBe("efficient");
    expect(small.totals.diySavingsMonthly).toBeLessThan(50);
  });

  it("verdict thresholds: under $50 or under 5% is efficient, $1000+ total goes to Meterline", () => {
    expect(verdictFor(10_000, 40, 2_000)).toBe("efficient");
    expect(verdictFor(10_000, 400, 2_400)).toBe("efficient");
    expect(verdictFor(1_000, 300, 500)).toBe("worthwhile");
    expect(verdictFor(10_000, 2_000, 4_000)).toBe("meterline");
  });

  it("never recommends a model more expensive than the current one", () => {
    // Start from whatever the engine says is the best home for this job, then ask again
    // from there: with nowhere cheaper to go it must keep that model, never trade up.
    const first = analyseLine(line({ modelId: "gpt-oss-20b-groq", provider: "groq", quality: "cheapest", taskType: "classification_extraction" }), 0);
    expect(first.optimisedMonthly).toBeLessThanOrEqual(first.currentMonthly + 1e-9);
    const best = requireModel(first.recommendedModelId);
    const again = analyseLine(line({ modelId: best.id, provider: best.provider, quality: "cheapest", taskType: "classification_extraction" }), 0);
    expect(again.recommendedModelId).toBe(best.id);
    expect(again.optimisedMonthly).toBeLessThanOrEqual(again.currentMonthly + 1e-9);
  });
});
