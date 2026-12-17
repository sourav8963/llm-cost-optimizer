import { z } from "zod";
import { getModel } from "@/lib/pricing/models";
import { workloadLineSchema, LIMITS, type WorkloadLine } from "./workload";

export const INFERRABLE_FIELDS = [
  "provider", "modelId", "requestsPerMonth", "avgInputTokens", "avgOutputTokens",
  "taskType", "quality", "repeatedPrefixPct", "batchablePct",
] as const;
export type InferrableField = (typeof INFERRABLE_FIELDS)[number];

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/**
 * Shape the LLM is allowed to return. Loose on numbers (we clamp), strict on enums:
 * anything that is not a catalog model or a known task type is rejected outright.
 */
export const rawIntakeSchema = z.object({
  notes: z.string().max(500).default(""),
  lines: z.array(z.object({
    label: z.string().max(200).default(""),
    provider: z.string(),
    modelId: z.string(),
    requestsPerMonth: z.number(),
    avgInputTokens: z.number(),
    avgOutputTokens: z.number(),
    taskType: z.string(),
    quality: z.string(),
    repeatedPrefixPct: z.number(),
    batchablePct: z.number(),
    inferred: z.array(z.enum(INFERRABLE_FIELDS)).default([]),
  })).max(LIMITS.maxLines),
});

export interface IntakeLine {
  line: WorkloadLine;
  inferred: InferrableField[];
}

export type IntakeParse =
  | { ok: true; lines: IntakeLine[]; notes: string }
  | { ok: false; reason: "invalid"; detail: string };

/** Turn the raw model output into validated workload lines, or say why not. */
export function parseIntake(json: unknown): IntakeParse {
  const raw = rawIntakeSchema.safeParse(json);
  if (!raw.success) {
    return { ok: false, reason: "invalid", detail: raw.error.issues[0]?.message ?? "bad shape" };
  }
  if (raw.data.lines.length === 0) {
    return { ok: false, reason: "invalid", detail: "no workload found in the description" };
  }
  const lines: IntakeLine[] = [];
  for (const [i, r] of raw.data.lines.entries()) {
    const model = getModel(r.modelId);
    if (!model) return { ok: false, reason: "invalid", detail: `line ${i + 1}: unknown model ${r.modelId}` };
    const candidate = {
      label: r.label.trim().slice(0, LIMITS.maxLabel),
      // The model id is the source of truth; repair a mismatched provider rather than reject.
      provider: model.provider,
      modelId: r.modelId,
      requestsPerMonth: clamp(Math.round(r.requestsPerMonth), 1, LIMITS.maxRequestsPerMonth),
      avgInputTokens: clamp(Math.round(r.avgInputTokens), 1, LIMITS.maxTokens),
      avgOutputTokens: clamp(Math.round(r.avgOutputTokens), 0, LIMITS.maxTokens),
      taskType: r.taskType,
      quality: r.quality,
      repeatedPrefixPct: clamp(r.repeatedPrefixPct, 0, 100),
      batchablePct: clamp(r.batchablePct, 0, 100),
      alreadyCaching: false,
      alreadyBatching: false,
    };
    const checked = workloadLineSchema.safeParse(candidate);
    if (!checked.success) {
      return {
        ok: false,
        reason: "invalid",
        detail: `line ${i + 1}: ${checked.error.issues[0]?.path.join(".")} ${checked.error.issues[0]?.message}`,
      };
    }
    const inferred = new Set<InferrableField>(r.inferred);
    if (model.provider !== r.provider) inferred.add("provider");
    lines.push({ line: checked.data, inferred: [...inferred] });
  }
  return { ok: true, lines, notes: raw.data.notes };
}
