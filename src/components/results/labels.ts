import type { LeverKey } from "@/lib/calculator/types";

export const LEVER_LABELS: Record<LeverKey, string> = {
  downgrade: "Cheaper model",
  routing: "Route easy requests",
  caching: "Prompt caching",
  batch: "Batch API",
  committed: "Meterline commit (20%)",
};

export const LEVER_ORDER: LeverKey[] = ["downgrade", "routing", "caching", "batch", "committed"];

export const LEVER_COLORS: Record<LeverKey, string> = {
  downgrade: "var(--chart-1)",
  routing: "var(--chart-4)",
  caching: "var(--chart-3)",
  batch: "var(--chart-2)",
  committed: "var(--chart-5)",
};
