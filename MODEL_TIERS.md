# Model tiers

Generated from `src/lib/pricing/tiers.ts`. Tier 1 = frontier, 2 = strong, 3 = capable, 4 = basic.

How the engine uses them: a model may be recommended only if its tier for the task is at or better than what the user asked for.
"Must stay frontier" needs tier 1, "good enough" needs tier 2 or better, "cheapest that works" accepts tier 3. Routing sends easy requests to tier 3 or better.

> **Honesty note (owner: finish this before you submit).** Placements below are grounded in each provider's own
> positioning of its flagship / mid / small models plus the leaderboards linked per provider. I did **not** read
> individual benchmark scores for each of these models when generating this file, so the "Score read" column is blank
> on purpose. Open the linked leaderboard, write the rank or score you actually saw, and change any tier you disagree
> with in `tiers.ts`. Placements marked **judgment** are where public benchmarks do not cleanly separate the models.

## Evidence links per provider
- OpenAI: [OpenAI model docs](https://developers.openai.com/api/docs/models), [Artificial Analysis leaderboard](https://artificialanalysis.ai/leaderboards/models)
- Anthropic: [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview), [SWE-bench](https://www.swebench.com)
- Google (Gemini): [Gemini model docs](https://ai.google.dev/gemini-api/docs/models), [LMArena](https://lmarena.ai/leaderboard)
- Mistral: [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/), [Artificial Analysis leaderboard](https://artificialanalysis.ai/leaderboards/models)
- DeepSeek: [DeepSeek API docs](https://api-docs.deepseek.com), [Artificial Analysis leaderboard](https://artificialanalysis.ai/leaderboards/models)
- Groq (open-weight): [Groq supported models](https://console.groq.com/docs/models), [Berkeley Function Calling Leaderboard (agentic)](https://gorilla.cs.berkeley.edu/leaderboard.html)

## Chat
| Tier | Model | Provider | Evidence | Score read |
|---|---|---|---|---|
| 1 Frontier | Claude Fable 5.2 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 1 Frontier | Claude Opus 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 1 Frontier | Gemini 3.1 Pro (preview) | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) | |
| 1 Frontier | GPT-6.3 Astra | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 2 Strong | Claude Sonnet 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 2 Strong | DeepSeek V4 Pro | DeepSeek | [DeepSeek API docs](https://api-docs.deepseek.com) | |
| 2 Strong | Gemini 3.5 Flash | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) | |
| 2 Strong | GPT-6.2 Sol | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 2 Strong | Kimi K2 (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) | |
| 2 Strong | Mistral Large 3 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) | |
| 2 Strong | Mistral Medium 3.5 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) | |
| 3 Capable | Claude Haiku 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 3 Capable | DeepSeek V4.1 Flash | DeepSeek | [DeepSeek API docs](https://api-docs.deepseek.com) | |
| 3 Capable | Gemini 3.1 Flash-Lite | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) | |
| 3 Capable | GPT-6 Luna | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 3 Capable | gpt-oss-120b (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) | |
| 3 Capable | Mistral Small 4 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) | |
| 4 Basic | gpt-oss-20b (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) | |

## Classification / extraction
| Tier | Model | Provider | Evidence | Score read |
|---|---|---|---|---|
| 1 Frontier | Claude Fable 5.2 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 1 Frontier | Claude Opus 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 1 Frontier | Gemini 3.1 Pro (preview) | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) | |
| 1 Frontier | GPT-6.3 Astra | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 2 Strong | Claude Sonnet 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 2 Strong | DeepSeek V4 Pro | DeepSeek | [DeepSeek API docs](https://api-docs.deepseek.com) | |
| 2 Strong | Gemini 3.5 Flash | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) | |
| 2 Strong | GPT-6.2 Sol | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 2 Strong | gpt-oss-120b (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) **judgment** (per-task override) | |
| 2 Strong | Kimi K2 (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) | |
| 2 Strong | Mistral Large 3 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) | |
| 2 Strong | Mistral Medium 3.5 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) | |
| 3 Capable | Claude Haiku 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 3 Capable | DeepSeek V4.1 Flash | DeepSeek | [DeepSeek API docs](https://api-docs.deepseek.com) | |
| 3 Capable | Gemini 3.1 Flash-Lite | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) | |
| 3 Capable | GPT-6 Luna | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 3 Capable | gpt-oss-20b (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) **judgment** (per-task override) | |
| 3 Capable | Mistral Small 4 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) | |

## Summarisation
| Tier | Model | Provider | Evidence | Score read |
|---|---|---|---|---|
| 1 Frontier | Claude Fable 5.2 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 1 Frontier | Claude Opus 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 1 Frontier | Gemini 3.1 Pro (preview) | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) | |
| 1 Frontier | GPT-6.3 Astra | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 2 Strong | Claude Sonnet 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 2 Strong | DeepSeek V4 Pro | DeepSeek | [DeepSeek API docs](https://api-docs.deepseek.com) | |
| 2 Strong | Gemini 3.5 Flash | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) | |
| 2 Strong | GPT-6.2 Sol | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 2 Strong | Kimi K2 (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) | |
| 2 Strong | Mistral Large 3 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) | |
| 2 Strong | Mistral Medium 3.5 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) | |
| 3 Capable | Claude Haiku 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 3 Capable | DeepSeek V4.1 Flash | DeepSeek | [DeepSeek API docs](https://api-docs.deepseek.com) | |
| 3 Capable | Gemini 3.1 Flash-Lite | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) | |
| 3 Capable | GPT-6 Luna | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 3 Capable | gpt-oss-120b (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) | |
| 3 Capable | gpt-oss-20b (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) **judgment** (per-task override) | |
| 3 Capable | Mistral Small 4 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) | |

## Code generation
| Tier | Model | Provider | Evidence | Score read |
|---|---|---|---|---|
| 1 Frontier | Claude Fable 5.2 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 1 Frontier | Claude Opus 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 1 Frontier | GPT-6.3 Astra | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 2 Strong | Claude Sonnet 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 2 Strong | DeepSeek V4 Pro | DeepSeek | [DeepSeek API docs](https://api-docs.deepseek.com) | |
| 2 Strong | Gemini 3.1 Pro (preview) | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) **judgment** (per-task override) | |
| 2 Strong | Gemini 3.5 Flash | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) | |
| 2 Strong | GPT-6.2 Sol | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 2 Strong | Kimi K2 (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) | |
| 3 Capable | Claude Haiku 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 3 Capable | DeepSeek V4.1 Flash | DeepSeek | [DeepSeek API docs](https://api-docs.deepseek.com) | |
| 3 Capable | gpt-oss-120b (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) | |
| 3 Capable | Mistral Large 3 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) **judgment** (per-task override) | |
| 3 Capable | Mistral Medium 3.5 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) **judgment** (per-task override) | |
| 4 Basic | Gemini 3.1 Flash-Lite | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) **judgment** (per-task override) | |
| 4 Basic | GPT-6 Luna | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) **judgment** (per-task override) | |
| 4 Basic | gpt-oss-20b (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) | |
| 4 Basic | Mistral Small 4 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) **judgment** (per-task override) | |

## RAG / Q&A
| Tier | Model | Provider | Evidence | Score read |
|---|---|---|---|---|
| 1 Frontier | Claude Fable 5.2 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 1 Frontier | Claude Opus 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 1 Frontier | Gemini 3.1 Pro (preview) | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) | |
| 1 Frontier | GPT-6.3 Astra | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 2 Strong | Claude Sonnet 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 2 Strong | DeepSeek V4 Pro | DeepSeek | [DeepSeek API docs](https://api-docs.deepseek.com) | |
| 2 Strong | Gemini 3.5 Flash | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) | |
| 2 Strong | GPT-6.2 Sol | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 2 Strong | Kimi K2 (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) | |
| 2 Strong | Mistral Large 3 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) | |
| 2 Strong | Mistral Medium 3.5 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) | |
| 3 Capable | Claude Haiku 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 3 Capable | DeepSeek V4.1 Flash | DeepSeek | [DeepSeek API docs](https://api-docs.deepseek.com) | |
| 3 Capable | Gemini 3.1 Flash-Lite | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) | |
| 3 Capable | GPT-6 Luna | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 3 Capable | gpt-oss-120b (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) | |
| 3 Capable | Mistral Small 4 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) | |
| 4 Basic | gpt-oss-20b (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) | |

## Agentic / multi-step
| Tier | Model | Provider | Evidence | Score read |
|---|---|---|---|---|
| 1 Frontier | Claude Fable 5.2 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 1 Frontier | Claude Opus 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 1 Frontier | GPT-6.3 Astra | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 2 Strong | Claude Sonnet 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) | |
| 2 Strong | Gemini 3.1 Pro (preview) | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) **judgment** (per-task override) | |
| 2 Strong | GPT-6.2 Sol | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) | |
| 2 Strong | Kimi K2 (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) | |
| 3 Capable | DeepSeek V4 Pro | DeepSeek | [DeepSeek API docs](https://api-docs.deepseek.com) **judgment** (per-task override) | |
| 3 Capable | Gemini 3.5 Flash | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) **judgment** (per-task override) | |
| 3 Capable | Mistral Large 3 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) **judgment** (per-task override) | |
| 3 Capable | Mistral Medium 3.5 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) **judgment** (per-task override) | |
| 4 Basic | Claude Haiku 5.5 | Anthropic | [Anthropic model overview](https://platform.claude.com/docs/en/about-claude/models/overview) **judgment** (per-task override) | |
| 4 Basic | DeepSeek V4.1 Flash | DeepSeek | [DeepSeek API docs](https://api-docs.deepseek.com) **judgment** (per-task override) | |
| 4 Basic | Gemini 3.1 Flash-Lite | Google (Gemini) | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) **judgment** (per-task override) | |
| 4 Basic | GPT-6 Luna | OpenAI | [OpenAI model docs](https://developers.openai.com/api/docs/models) **judgment** (per-task override) | |
| 4 Basic | gpt-oss-120b (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) **judgment** (per-task override) | |
| 4 Basic | gpt-oss-20b (Groq) | Groq (open-weight) | [Groq supported models](https://console.groq.com/docs/models) | |
| 4 Basic | Mistral Small 4 | Mistral | [Mistral model docs](https://docs.mistral.ai/getting-started/models/models_overview/) **judgment** (per-task override) | |

## Where judgment was needed
- Small models (Haiku, Luna, Flash-Lite, Small, DeepSeek Flash) are tier 3 for chat, extraction, summarisation and RAG but tier 4 for code generation and agentic work, because multi-step tool use and long code edits are where small models fall off first on public agentic and coding evals.
- DeepSeek lists no mid-tier model, so V4 Pro is the flagship and V4.1 Flash the small one.
- Mistral Medium 3.5 is priced above Mistral Large 3, so it is labelled "flagship" by price and placed at tier 2 on quality.
- Open-weight models on Groq (Kimi K2, gpt-oss) are placed from their public model cards and the Berkeley function-calling leaderboard for agentic work.
