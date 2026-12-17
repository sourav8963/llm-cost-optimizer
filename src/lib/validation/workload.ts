import { z } from "zod";
import { MODEL_IDS, getModel, PROVIDERS } from "@/lib/pricing/models";
import { QUALITY_LEVELS, TASK_TYPES } from "@/lib/pricing/tiers";

export const LIMITS = {
  maxLines: 8,
  maxRequestsPerMonth: 10_000_000_000,
  maxTokens: 2_000_000,
  maxLabel: 80,
} as const;

export const workloadLineSchema = z
  .object({
    label: z.string().trim().max(LIMITS.maxLabel).default(""),
    provider: z.enum(PROVIDERS as [string, ...string[]]),
    modelId: z.enum(MODEL_IDS),
    requestsPerMonth: z.number().int().min(1).max(LIMITS.maxRequestsPerMonth),
    avgInputTokens: z.number().int().min(1).max(LIMITS.maxTokens),
    avgOutputTokens: z.number().int().min(0).max(LIMITS.maxTokens),
    taskType: z.enum(TASK_TYPES),
    quality: z.enum(QUALITY_LEVELS),
    /** Percent (0-100) of input tokens that is a repeated prefix. */
    repeatedPrefixPct: z.number().min(0).max(100),
    /** Percent (0-100) of requests that can wait up to 24h. */
    batchablePct: z.number().min(0).max(100),
    /** The user already caches / batches today, so we must not count those savings again. */
    alreadyCaching: z.boolean().default(false),
    alreadyBatching: z.boolean().default(false),
  })
  .refine((l) => getModel(l.modelId)?.provider === l.provider, {
    message: "Model does not belong to the selected provider",
    path: ["modelId"],
  });

export type WorkloadLine = z.infer<typeof workloadLineSchema>;

export const workloadSchema = z.object({
  lines: z.array(workloadLineSchema).min(1).max(LIMITS.maxLines),
});
export type Workload = z.infer<typeof workloadSchema>;

export const leadSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(80).optional(),
  spendBand: z
    .enum(["<1k", "1k-10k", "10k-50k", "50k+"])
    .optional(),
  reportId: z.string().regex(/^[a-z0-9]{10}$/),
  kind: z.enum(["report", "price_alert", "call"]).default("report"),
  /** Honeypot: real users never fill this in. */
  website: z.string().max(500).optional(),
});
export type LeadInput = z.infer<typeof leadSchema>;
