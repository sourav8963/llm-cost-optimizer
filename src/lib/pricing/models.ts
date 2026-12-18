/**
 * Price catalog. Every number here must also appear in PRICING_SOURCES.md
 * (a test enforces that every model id is documented there).
 * All prices are USD per 1M tokens, standard (non-priority) processing.
 */
export type Provider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type ModelClass = "flagship" | "mid" | "small";

export interface ModelPricing {
  id: string;
  provider: Provider;
  name: string;
  class: ModelClass;
  inputPerM: number;
  outputPerM: number;
  /** Price for input tokens served from the prompt cache. Undefined = no caching lever. */
  cachedInputPerM?: number;
  /** Price to write a prefix to the cache, where the provider charges more than input. */
  cacheWritePerM?: number;
  /** Fraction taken off input and output for asynchronous batch jobs. 0 = no batch API. */
  batchDiscount: number;
  /** Whether the cached-input price is also halved on batch. */
  cacheStacksWithBatch: boolean;
  /** Shortest prefix the provider will cache. */
  minCacheTokens: number;
  sourceUrl: string;
  checkedOn: string;
  note?: string;
}

export const PROVIDER_LABELS: Record<Provider, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google (Gemini)",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (open-weight)",
};

const CHECKED = "2026-12-17";
const OPENAI_URL = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC_URL = "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE_URL = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL_URL = "https://docs.mistral.ai/models/pricing";
const DEEPSEEK_URL = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ_URL = "https://console.groq.com/docs/models";

export const MODELS: readonly ModelPricing[] = [
  // OpenAI
  {
    id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", class: "flagship",
    inputPerM: 8, outputPerM: 40, cachedInputPerM: 0.4, batchDiscount: 0.5,
    cacheStacksWithBatch: true, minCacheTokens: 1024, sourceUrl: OPENAI_URL, checkedOn: CHECKED,
  },
  {
    id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", class: "mid",
    inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, batchDiscount: 0.5,
    cacheStacksWithBatch: true, minCacheTokens: 1024, sourceUrl: OPENAI_URL, checkedOn: CHECKED,
  },
  {
    id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", class: "small",
    inputPerM: 0.1, outputPerM: 0.5, cachedInputPerM: 0.01, batchDiscount: 0.5,
    cacheStacksWithBatch: true, minCacheTokens: 1024, sourceUrl: OPENAI_URL, checkedOn: CHECKED,
  },
  // Anthropic
  {
    id: "claude-fable-5.2", provider: "anthropic", name: "Claude Fable 5.2", class: "flagship",
    inputPerM: 8, outputPerM: 40, cachedInputPerM: 0.2, cacheWritePerM: 10, batchDiscount: 0.5,
    cacheStacksWithBatch: true, minCacheTokens: 1024, sourceUrl: ANTHROPIC_URL, checkedOn: CHECKED,
    note: "Cache write is the 5-minute TTL rate.",
  },
  {
    id: "claude-opus-5.5", provider: "anthropic", name: "Claude Opus 5.5", class: "flagship",
    inputPerM: 4, outputPerM: 20, cachedInputPerM: 0.2, cacheWritePerM: 5, batchDiscount: 0.5,
    cacheStacksWithBatch: true, minCacheTokens: 1024, sourceUrl: ANTHROPIC_URL, checkedOn: CHECKED,
  },
  {
    id: "claude-sonnet-5.5", provider: "anthropic", name: "Claude Sonnet 5.5", class: "mid",
    inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, cacheWritePerM: 2.5, batchDiscount: 0.5,
    cacheStacksWithBatch: true, minCacheTokens: 1024, sourceUrl: ANTHROPIC_URL, checkedOn: CHECKED,
  },
  {
    id: "claude-haiku-5.5", provider: "anthropic", name: "Claude Haiku 5.5", class: "small",
    inputPerM: 0.1, outputPerM: 0.5, cachedInputPerM: 0.01, cacheWritePerM: 0.125, batchDiscount: 0.5,
    cacheStacksWithBatch: true, minCacheTokens: 2048, sourceUrl: ANTHROPIC_URL, checkedOn: CHECKED,
    note: "Rate for prompts up to 100K tokens. Minimum cacheable prefix of 2048 is our assumption: confirm in the prompt caching docs.",
  },
  // Google
  {
    id: "gemini-3.1-pro", provider: "google", name: "Gemini 3.1 Pro (preview)", class: "flagship",
    inputPerM: 2, outputPerM: 12, cachedInputPerM: 0.2, batchDiscount: 0.5,
    cacheStacksWithBatch: false, minCacheTokens: 1024, sourceUrl: GOOGLE_URL, checkedOn: CHECKED,
    note: "Prompts up to 200K tokens. Cache storage fees are ignored (we assume implicit caching).",
  },
  {
    id: "gemini-3.5-flash", provider: "google", name: "Gemini 3.5 Flash", class: "mid",
    inputPerM: 1.5, outputPerM: 9, cachedInputPerM: 0.15, batchDiscount: 0.5,
    cacheStacksWithBatch: false, minCacheTokens: 1024, sourceUrl: GOOGLE_URL, checkedOn: CHECKED,
  },
  {
    id: "gemini-3.1-flash-lite", provider: "google", name: "Gemini 3.1 Flash-Lite", class: "small",
    inputPerM: 0.25, outputPerM: 1.5, cachedInputPerM: 0.025, batchDiscount: 0.5,
    cacheStacksWithBatch: false, minCacheTokens: 1024, sourceUrl: GOOGLE_URL, checkedOn: CHECKED,
  },
  // Mistral
  {
    id: "mistral-medium-3.5", provider: "mistral", name: "Mistral Medium 3.5", class: "flagship",
    inputPerM: 1.5, outputPerM: 7.5, cachedInputPerM: 0.15, batchDiscount: 0,
    cacheStacksWithBatch: false, minCacheTokens: 1024, sourceUrl: MISTRAL_URL, checkedOn: CHECKED,
    note: "Mistral's most expensive listed model. No batch discount is published on the pricing page.",
  },
  {
    id: "mistral-large-3", provider: "mistral", name: "Mistral Large 3", class: "mid",
    inputPerM: 0.5, outputPerM: 1.5, cachedInputPerM: 0.05, batchDiscount: 0,
    cacheStacksWithBatch: false, minCacheTokens: 1024, sourceUrl: MISTRAL_URL, checkedOn: CHECKED,
  },
  {
    id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", class: "small",
    inputPerM: 0.15, outputPerM: 0.6, cachedInputPerM: 0.015, batchDiscount: 0,
    cacheStacksWithBatch: false, minCacheTokens: 1024, sourceUrl: MISTRAL_URL, checkedOn: CHECKED,
  },
  // DeepSeek (peak-hour rates, off-peak is half)
  {
    id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", class: "flagship",
    inputPerM: 1.32, outputPerM: 3.96, cachedInputPerM: 0.044, batchDiscount: 0,
    cacheStacksWithBatch: false, minCacheTokens: 1024, sourceUrl: DEEPSEEK_URL, checkedOn: CHECKED,
    note: "Peak-hour rate. Off-peak (outside 01-04 and 06-10 UTC weekdays) is half. No batch API.",
  },
  {
    id: "deepseek-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", class: "small",
    inputPerM: 0.3, outputPerM: 1.2, cachedInputPerM: 0.006, batchDiscount: 0,
    cacheStacksWithBatch: false, minCacheTokens: 1024, sourceUrl: DEEPSEEK_URL, checkedOn: CHECKED,
    note: "Peak-hour rate. Off-peak is half. DeepSeek lists no mid-tier model.",
  },
  // Open-weight models hosted on Groq
  {
    id: "kimi-k2-groq", provider: "groq", name: "Kimi K2 (Groq)", class: "flagship",
    inputPerM: 1, outputPerM: 3, cachedInputPerM: 0.5, batchDiscount: 0.5,
    cacheStacksWithBatch: false, minCacheTokens: 1024, sourceUrl: GROQ_URL, checkedOn: CHECKED,
    note: "Open-weight. Verify against console.groq.com before launch: current page was not directly fetchable.",
  },
  {
    id: "gpt-oss-120b-groq", provider: "groq", name: "gpt-oss-120b (Groq)", class: "mid",
    inputPerM: 0.15, outputPerM: 0.6, cachedInputPerM: 0.075, batchDiscount: 0.5,
    cacheStacksWithBatch: false, minCacheTokens: 1024, sourceUrl: GROQ_URL, checkedOn: CHECKED,
    note: "Open-weight. UNCONFIRMED: several third-party pages list these prices, but pricingsaas.com reports Groq raised gpt-oss prices on 2026-12-01 (120B to $0.33/$0.71, 20B to $0.17/$0.36). No official Groq page was readable from our tooling. Check console.groq.com/docs/models and update before submitting.",
  },
  {
    id: "gpt-oss-20b-groq", provider: "groq", name: "gpt-oss-20b (Groq)", class: "small",
    inputPerM: 0.075, outputPerM: 0.3, cachedInputPerM: 0.0375, batchDiscount: 0.5,
    cacheStacksWithBatch: false, minCacheTokens: 1024, sourceUrl: GROQ_URL, checkedOn: CHECKED,
    note: "Open-weight. UNCONFIRMED: several third-party pages list these prices, but pricingsaas.com reports Groq raised gpt-oss prices on 2026-12-01 (120B to $0.33/$0.71, 20B to $0.17/$0.36). No official Groq page was readable from our tooling. Check console.groq.com/docs/models and update before submitting.",
  },
];

const BY_ID = new Map(MODELS.map((m) => [m.id, m]));

export function getModel(id: string): ModelPricing | undefined {
  return BY_ID.get(id);
}

export function requireModel(id: string): ModelPricing {
  const m = BY_ID.get(id);
  if (!m) throw new Error(`Unknown model id: ${id}`);
  return m;
}

export const MODEL_IDS = MODELS.map((m) => m.id) as [string, ...string[]];

export const PROVIDERS = Object.keys(PROVIDER_LABELS) as Provider[];

export function modelsForProvider(p: Provider): ModelPricing[] {
  return MODELS.filter((m) => m.provider === p);
}

/** Meterline's committed-capacity discount: flat 20% off list, per the brief. */
export const COMMITTED_DISCOUNT = 0.2;
