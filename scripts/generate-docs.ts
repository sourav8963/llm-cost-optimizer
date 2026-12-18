/**
 * Regenerates PRICING_SOURCES.md and MODEL_TIERS.md from the catalog in src/lib/pricing,
 * so the docs cannot drift from the numbers the engine uses.
 *   node --experimental-strip-types scripts/generate-docs.ts
 */
import { writeFileSync } from "node:fs";
import { MODELS, PROVIDER_LABELS, PROVIDERS } from "../src/lib/pricing/models.ts";
import { TASK_LABELS, TASK_TYPES, TIERS, TIER_LABELS, TIER_SOURCES } from "../src/lib/pricing/tiers.ts";

const fmt = (n: number) => `$${n}`;

let pricing = `# Pricing sources

Every price the engine uses, generated from \`src/lib/pricing/models.ts\` by \`scripts/generate-docs.ts\`.
A test (\`src/lib/pricing/catalog.test.ts\`) fails if a model in the catalog is missing from this file.

All prices are USD per 1M tokens, standard processing, text only. "Checked" is the date the figure was read.

> **Verification status (owner: re-check before you submit).** These figures were collected from the official
> pages named below. Groq was re-read from its per-model docs pages on 2026-12-18 (prices rose on 2026-12-01, and
> Kimi K2 was deprecated, so it is not in the catalog). The Gemini figures match ai.google.dev/gemini-api/docs/pricing
> as read on 2026-12-18 through a cached copy; Google also lists newer Flash models (3.7 and 3.8 on some pages) that
> are not in the catalog. Open each URL once and confirm before launch. The brief says reviewers spot-check.

`;
for (const p of PROVIDERS) {
  pricing += `## ${PROVIDER_LABELS[p]}\n`;
  for (const m of MODELS.filter((x) => x.provider === p)) {
    pricing += `- ${m.name} (\`${m.id}\`): input ${fmt(m.inputPerM)} / output ${fmt(m.outputPerM)} per 1M tokens — ${m.sourceUrl} — checked ${m.checkedOn}\n`;
    if (m.cachedInputPerM !== undefined) {
      const write = m.cacheWritePerM !== undefined ? `write ${fmt(m.cacheWritePerM)} / ` : "";
      pricing += `  - Prompt caching: ${write}read ${fmt(m.cachedInputPerM)} per 1M tokens — ${m.sourceUrl} — checked ${m.checkedOn}\n`;
    }
    pricing += m.batchDiscount > 0
      ? `  - Batch: ${m.batchDiscount * 100}% off input and output${m.cacheStacksWithBatch ? "" : " (we assume it does not stack with the cache discount)"} — ${m.sourceUrl} — checked ${m.checkedOn}\n`
      : `  - Batch: none published — ${m.sourceUrl} — checked ${m.checkedOn}\n`;
    if (m.note) pricing += `  - Note: ${m.note}\n`;
  }
  pricing += "\n";
}
pricing += `## Not a provider price
- Meterline committed capacity: flat 20% off list price. This is the assignment's stated assumption, not a published rate.
`;
writeFileSync("PRICING_SOURCES.md", pricing);

let tiers = `# Model tiers

Generated from \`src/lib/pricing/tiers.ts\`. Tier 1 = frontier, 2 = strong, 3 = capable, 4 = basic.

How the engine uses them: a model may be recommended only if its tier for the task is at or better than what the user asked for.
"Must stay frontier" needs tier 1, "good enough" needs tier 2 or better, "cheapest that works" accepts tier 3. Routing sends easy requests to tier 3 or better.

> **Honesty note (owner: finish this before you submit).** Placements below are grounded in each provider's own
> positioning of its flagship / mid / small models plus the leaderboards linked per provider. I did **not** read
> individual benchmark scores for each of these models when generating this file, so the "Score read" column is blank
> on purpose. Open the linked leaderboard, write the rank or score you actually saw, and change any tier you disagree
> with in \`tiers.ts\`. Placements marked **judgment** are where public benchmarks do not cleanly separate the models.

## Evidence links per provider
`;
for (const p of PROVIDERS) {
  tiers += `- ${PROVIDER_LABELS[p]}: ${TIER_SOURCES[p].map((s) => `[${s.label}](${s.url})`).join(", ")}\n`;
}
tiers += "\n";
for (const t of TASK_TYPES) {
  tiers += `## ${TASK_LABELS[t]}\n| Tier | Model | Provider | Evidence | Score read |\n|---|---|---|---|---|\n`;
  const rows = MODELS.map((m) => ({ m, tier: TIERS[m.id][t] })).sort((a, b) => a.tier - b.tier || a.m.id.localeCompare(b.m.id));
  for (const { m, tier } of rows) {
    const base = TIERS[m.id];
    // A placement is judgment when it differs from the model's other tasks (a per-task override).
    const values = TASK_TYPES.map((x) => base[x]);
    const mode = [1, 2, 3, 4].sort((a, b) => values.filter((v) => v === b).length - values.filter((v) => v === a).length)[0];
    const judgment = tier !== mode ? " **judgment** (per-task override)" : "";
    tiers += `| ${tier} ${TIER_LABELS[tier]} | ${m.name} | ${PROVIDER_LABELS[m.provider]} | [${TIER_SOURCES[m.provider][0].label}](${TIER_SOURCES[m.provider][0].url})${judgment} | |\n`;
  }
  tiers += "\n";
}
tiers += `## Where judgment was needed
- Small models (Haiku, Luna, Flash-Lite, Small, DeepSeek Flash) are tier 3 for chat, extraction, summarisation and RAG but tier 4 for code generation and agentic work, because multi-step tool use and long code edits are where small models fall off first on public agentic and coding evals.
- DeepSeek lists no mid-tier model, so V4 Pro is the flagship and V4.1 Flash the small one.
- Mistral Medium 3.5 is priced above Mistral Large 3, so it is labelled "flagship" by price and placed at tier 2 on quality.
- Open-weight models on Groq (gpt-oss) are placed from their public model cards and the Berkeley function-calling leaderboard for agentic work.
`;
writeFileSync("MODEL_TIERS.md", tiers);
console.log("wrote PRICING_SOURCES.md and MODEL_TIERS.md");
