# Pricing sources

Every price the engine uses, generated from `src/lib/pricing/models.ts` by `scripts/generate-docs.ts`.
A test (`src/lib/pricing/catalog.test.ts`) fails if a model in the catalog is missing from this file.

All prices are USD per 1M tokens, standard processing, text only. "Checked" is the date the figure was read.

> **Verification status (owner: re-check before you submit).** These figures were collected on the checked date
> by fetching the official pages named below. Two caveats are called out per line: the Groq open-weight prices came
> from a third-party summary of the Groq console because groq.com/pricing now redirects, and the Gemini page was
> read through a truncated fetch. Open each URL once and confirm before launch. The brief says reviewers spot-check.

## OpenAI
- GPT-6.3 Astra (`gpt-6.3-astra`): input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Prompt caching: read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Batch: 50% off input and output — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- GPT-6.2 Sol (`gpt-6.2-sol`): input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Prompt caching: read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Batch: 50% off input and output — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- GPT-6 Luna (`gpt-6-luna`): input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Prompt caching: read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
  - Batch: 50% off input and output — https://developers.openai.com/api/docs/pricing — checked 2026-12-17

## Anthropic
- Claude Fable 5.2 (`claude-fable-5.2`): input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Prompt caching: write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Batch: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Note: Cache write is the 5-minute TTL rate.
- Claude Opus 5.5 (`claude-opus-5.5`): input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Prompt caching: write $5 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Batch: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Claude Sonnet 5.5 (`claude-sonnet-5.5`): input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Batch: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Claude Haiku 5.5 (`claude-haiku-5.5`): input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Batch: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
  - Note: Rate for prompts up to 100K tokens. Minimum cacheable prefix of 2048 is our assumption: confirm in the prompt caching docs.

## Google (Gemini)
- Gemini 3.1 Pro (preview) (`gemini-3.1-pro`): input $2 / output $12 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
  - Prompt caching: read $0.2 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
  - Batch: 50% off input and output (we assume it does not stack with the cache discount) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
  - Note: Prompts up to 200K tokens. Cache storage fees are ignored (we assume implicit caching).
- Gemini 3.5 Flash (`gemini-3.5-flash`): input $1.5 / output $9 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
  - Prompt caching: read $0.15 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
  - Batch: 50% off input and output (we assume it does not stack with the cache discount) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Gemini 3.1 Flash-Lite (`gemini-3.1-flash-lite`): input $0.25 / output $1.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
  - Prompt caching: read $0.025 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
  - Batch: 50% off input and output (we assume it does not stack with the cache discount) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17

## Mistral
- Mistral Medium 3.5 (`mistral-medium-3.5`): input $1.5 / output $7.5 per 1M tokens — https://docs.mistral.ai/models/pricing — checked 2026-12-17
  - Prompt caching: read $0.15 per 1M tokens — https://docs.mistral.ai/models/pricing — checked 2026-12-17
  - Batch: none published — https://docs.mistral.ai/models/pricing — checked 2026-12-17
  - Note: Mistral's most expensive listed model. No batch discount is published on the pricing page.
- Mistral Large 3 (`mistral-large-3`): input $0.5 / output $1.5 per 1M tokens — https://docs.mistral.ai/models/pricing — checked 2026-12-17
  - Prompt caching: read $0.05 per 1M tokens — https://docs.mistral.ai/models/pricing — checked 2026-12-17
  - Batch: none published — https://docs.mistral.ai/models/pricing — checked 2026-12-17
- Mistral Small 4 (`mistral-small-4`): input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/models/pricing — checked 2026-12-17
  - Prompt caching: read $0.015 per 1M tokens — https://docs.mistral.ai/models/pricing — checked 2026-12-17
  - Batch: none published — https://docs.mistral.ai/models/pricing — checked 2026-12-17

## DeepSeek
- DeepSeek V4 Pro (`deepseek-v4-pro`): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
  - Prompt caching: read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
  - Batch: none published — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
  - Note: Peak-hour rate. Off-peak (outside 01-04 and 06-10 UTC weekdays) is half. No batch API.
- DeepSeek V4.1 Flash (`deepseek-flash`): input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
  - Prompt caching: read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
  - Batch: none published — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
  - Note: Peak-hour rate. Off-peak is half. DeepSeek lists no mid-tier model.

## Groq (open-weight)
- Kimi K2 (Groq) (`kimi-k2-groq`): input $1 / output $3 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
  - Prompt caching: read $0.5 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
  - Batch: 50% off input and output (we assume it does not stack with the cache discount) — https://console.groq.com/docs/models — checked 2026-12-17
  - Note: Open-weight. Verify against console.groq.com before launch: current page was not directly fetchable.
- gpt-oss-120b (Groq) (`gpt-oss-120b-groq`): input $0.15 / output $0.6 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
  - Prompt caching: read $0.075 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
  - Batch: 50% off input and output (we assume it does not stack with the cache discount) — https://console.groq.com/docs/models — checked 2026-12-17
  - Note: Open-weight. UNCONFIRMED: several third-party pages list these prices, but pricingsaas.com reports Groq raised gpt-oss prices on 2026-12-01 (120B to $0.33/$0.71, 20B to $0.17/$0.36). No official Groq page was readable from our tooling. Check console.groq.com/docs/models and update before submitting.
- gpt-oss-20b (Groq) (`gpt-oss-20b-groq`): input $0.075 / output $0.3 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
  - Prompt caching: read $0.0375 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
  - Batch: 50% off input and output (we assume it does not stack with the cache discount) — https://console.groq.com/docs/models — checked 2026-12-17
  - Note: Open-weight. UNCONFIRMED: several third-party pages list these prices, but pricingsaas.com reports Groq raised gpt-oss prices on 2026-12-01 (120B to $0.33/$0.71, 20B to $0.17/$0.36). No official Groq page was readable from our tooling. Check console.groq.com/docs/models and update before submitting.

## Not a provider price
- Meterline committed capacity: flat 20% off list price. This is the assignment's stated assumption, not a published rate.
