# Tests

49 automated tests: 47 run by Vitest (and by CI), plus 2 browser tests run by Playwright.

Run them:

```bash
npm test                 # Vitest, all unit and API tests (this is what CI runs)
npm run test:coverage    # same, with coverage for src/lib
npm run test:e2e         # Playwright; starts `npm run dev` itself. Needs `npx playwright install chromium` once
```

CI (`.github/workflows/ci.yml`) runs lint, type-check, `npm test` and a production build on every push to main.

## Cost engine: `src/lib/calculator/engine.test.ts`

| Test | What it covers |
|---|---|
| current cost matches a hand calculation | 100k requests x (2,000 in at $8/M + 300 out at $40/M) = $2,800 |
| lever savings sum exactly to total savings (4 workloads, parametrised) | **proves levers are not double counted**: sum of the five lever savings equals current minus final, for chat, bulk extraction, Anthropic batch and RAG cases; no lever is negative |
| prices caching on the recommended model, not the replaced one | caching saving after a downgrade is a fraction of what caching would have saved on the dropped model |
| 20% commit applies to what is left after the other levers | committed saving = 20% of the optimised cost, less than 20% of list |
| "must stay frontier" only considers tier-1 models and never routes | quality gate and routing gate |
| does not recommend a small model for agentic work when asked for cheapest | tier table is respected per task |
| no caching saving when the prefix is under the provider minimum | cache precondition |
| does not claim caching savings the user already has | `alreadyCaching` |
| batch savings scale with the batchable share | 0%, 50%, 100% |
| no batch saving on a model with no batch API | Mistral |
| tiny already-cheap workload is called efficient | honesty gate: no invented savings |
| verdict thresholds | under $50 or under 5% is efficient; $1,000 or more goes to Meterline |
| never recommends a model costlier than the current one | monotonic |

## LLM output validation: `src/lib/validation/validation.test.ts`, `src/lib/ai/intake.test.ts`

| Test | What it covers |
|---|---|
| accepts a well-formed extraction and keeps inferred markers | happy path |
| rejects a model id not in the catalog | hallucinated model |
| rejects unknown task type or quality | enum safety |
| rejects empty extraction and wrong shape | garbage in |
| clamps absurd numbers and repairs a wrong provider | 9e15 requests, 400% prefix |
| intake: good response returns validated lines | mocked fetch |
| intake: non-JSON text falls back | "Sure! Here you go" |
| intake: JSON that fails the schema falls back | made-up model |
| intake: upstream error and timeout fall back | fail paths |
| intake: no API key means a clear message and no network call | tool works with AI off |
| intake: a Gemini key alone selects the Gemini endpoint and model | env stub |
| intake: JSON wrapped in a markdown fence is accepted | tolerant parsing |
| intake: over-long input refused before spending anything | input cap |

## Form validation: `src/lib/validation/validation.test.ts`

Model/provider mismatch, zero requests, more than 8 lines, percentages over 100, lead email normalisation, report id injection (`../etc`).

## Abuse protection: `src/lib/security/security.test.ts`

Sliding-window rate limit and recovery; daily cap refuses and refunds; unused reservation returned after real usage; cap cannot be configured above $5; intake stops at the cap without calling the provider; worst-case cost formula.

## Catalog and docs: `src/lib/pricing/catalog.test.ts`, `src/lib/calculator/smoke.test.ts`

Six providers with flagship and small models; every model appears in PRICING_SOURCES.md and MODEL_TIERS.md with its URL and a tier for every task; output price is never below input; cache read is below input; the 20% commit constant is defined once.

## API routes: `src/app/api/api.test.ts`

Report is recomputed server-side and returns a 10-character id; invalid workload gives a readable 400; honeypot lead is dropped silently; lead form is rate limited per IP; intake input cap and per-IP limit.

## Browser: `tests/browser/flow.spec.ts` (Playwright)

Form value survives a reload, then manual form to a shareable report page; intake with AI off falls back to the form with a clear message.
