import type { WorkloadLine } from "@/lib/validation/workload";

export function line(over: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    label: "test",
    provider: "openai",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 100_000,
    avgInputTokens: 2000,
    avgOutputTokens: 300,
    taskType: "chat",
    quality: "good_enough",
    repeatedPrefixPct: 50,
    batchablePct: 0,
    alreadyCaching: false,
    alreadyBatching: false,
    ...over,
  };
}
