import type { ModelPricing } from "./models";

/** 1 = frontier, 2 = strong, 3 = capable small model, 4 = basic. Lower is better. */
export type Tier = 1 | 2 | 3 | 4;

export const TASK_TYPES = [
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  classification_extraction: "Classification / extraction",
  summarisation: "Summarisation",
  code_generation: "Code generation",
  rag_qa: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

export const QUALITY_LEVELS = ["frontier", "good_enough", "cheapest"] as const;
export type Quality = (typeof QUALITY_LEVELS)[number];

export const QUALITY_LABELS: Record<Quality, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

/** Worst tier a model may have to be recommended for a given quality requirement. */
export const REQUIRED_TIER: Record<Quality, Tier> = {
  frontier: 1,
  good_enough: 2,
  cheapest: 3,
};

type TierRow = Record<TaskType, Tier>;
const all = (t: Tier): TierRow => ({
  chat: t, classification_extraction: t, summarisation: t,
  code_generation: t, rag_qa: t, agentic: t,
});

/**
 * Placement per model and task. Rationale and sources live in MODEL_TIERS.md.
 * Entries that are our judgment, not a direct benchmark reading, are listed
 * in JUDGMENT_CALLS so the doc can say so.
 */
export const TIERS: Record<string, TierRow> = {
  "gpt-6.3-astra": all(1),
  "claude-fable-5.2": all(1),
  "claude-opus-5.5": all(1),
  "gemini-3.1-pro": { ...all(1), code_generation: 2, agentic: 2 },
  "kimi-k2-groq": { ...all(2), code_generation: 2, agentic: 2 },
  "deepseek-v4-pro": { ...all(2), agentic: 3 },
  "mistral-medium-3.5": { ...all(2), code_generation: 3, agentic: 3 },
  "gpt-6.2-sol": all(2),
  "claude-sonnet-5.5": { ...all(2), code_generation: 2, agentic: 2 },
  "gemini-3.5-flash": { ...all(2), agentic: 3 },
  "mistral-large-3": { ...all(2), code_generation: 3, agentic: 3 },
  "gpt-oss-120b-groq": { ...all(3), classification_extraction: 2, code_generation: 3, agentic: 4 },
  "gpt-6-luna": { ...all(3), code_generation: 4, agentic: 4 },
  "claude-haiku-5.5": { ...all(3), code_generation: 3, agentic: 4 },
  "gemini-3.1-flash-lite": { ...all(3), code_generation: 4, agentic: 4 },
  "mistral-small-4": { ...all(3), code_generation: 4, agentic: 4 },
  "deepseek-flash": { ...all(3), code_generation: 3, agentic: 4 },
  "gpt-oss-20b-groq": { ...all(4), classification_extraction: 3, summarisation: 3 },
};

export interface TierSource { label: string; url: string }

export const TIER_SOURCES: Record<string, TierSource[]> = {
  openai: [
    { label: "OpenAI model docs", url: "https://developers.openai.com/api/docs/models" },
    { label: "Artificial Analysis leaderboard", url: "https://artificialanalysis.ai/leaderboards/models" },
  ],
  anthropic: [
    { label: "Anthropic model overview", url: "https://platform.claude.com/docs/en/about-claude/models/overview" },
    { label: "SWE-bench", url: "https://www.swebench.com" },
  ],
  google: [
    { label: "Gemini model docs", url: "https://ai.google.dev/gemini-api/docs/models" },
    { label: "LMArena", url: "https://lmarena.ai/leaderboard" },
  ],
  mistral: [
    { label: "Mistral model docs", url: "https://docs.mistral.ai/getting-started/models/models_overview/" },
    { label: "Artificial Analysis leaderboard", url: "https://artificialanalysis.ai/leaderboards/models" },
  ],
  deepseek: [
    { label: "DeepSeek API docs", url: "https://api-docs.deepseek.com" },
    { label: "Artificial Analysis leaderboard", url: "https://artificialanalysis.ai/leaderboards/models" },
  ],
  groq: [
    { label: "Groq supported models", url: "https://console.groq.com/docs/models" },
    { label: "Berkeley Function Calling Leaderboard (agentic)", url: "https://gorilla.cs.berkeley.edu/leaderboard.html" },
  ],
};

export function tierFor(model: ModelPricing | string, task: TaskType): Tier {
  const id = typeof model === "string" ? model : model.id;
  const row = TIERS[id];
  if (!row) throw new Error(`No tier placement for model ${id}`);
  return row[task];
}

export const TIER_LABELS: Record<Tier, string> = {
  1: "Frontier",
  2: "Strong",
  3: "Capable",
  4: "Basic",
};
