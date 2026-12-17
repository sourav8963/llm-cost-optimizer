import type { WorkloadLine } from "@/lib/validation/workload";
import type { TaskType } from "@/lib/pricing/tiers";

/** Starting values for a new manual line. Same heuristics the intake prompt uses. */
export const TASK_DEFAULTS: Record<TaskType, Pick<WorkloadLine, "avgInputTokens" | "avgOutputTokens" | "repeatedPrefixPct" | "batchablePct" | "quality">> = {
  chat: { avgInputTokens: 1500, avgOutputTokens: 300, repeatedPrefixPct: 30, batchablePct: 0, quality: "good_enough" },
  classification_extraction: { avgInputTokens: 400, avgOutputTokens: 30, repeatedPrefixPct: 40, batchablePct: 50, quality: "cheapest" },
  summarisation: { avgInputTokens: 3000, avgOutputTokens: 400, repeatedPrefixPct: 10, batchablePct: 30, quality: "good_enough" },
  code_generation: { avgInputTokens: 2500, avgOutputTokens: 800, repeatedPrefixPct: 20, batchablePct: 0, quality: "good_enough" },
  rag_qa: { avgInputTokens: 4000, avgOutputTokens: 350, repeatedPrefixPct: 30, batchablePct: 0, quality: "good_enough" },
  agentic: { avgInputTokens: 6000, avgOutputTokens: 1200, repeatedPrefixPct: 40, batchablePct: 0, quality: "good_enough" },
};

export function newLine(): WorkloadLine {
  return {
    label: "",
    provider: "openai",
    modelId: "gpt-6.2-sol",
    requestsPerMonth: 50_000,
    taskType: "chat",
    alreadyCaching: false,
    alreadyBatching: false,
    ...TASK_DEFAULTS.chat,
  };
}
