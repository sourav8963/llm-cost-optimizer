# Architecture

## System diagram

```mermaid
flowchart LR
  V[Visitor] --> W[Next.js app: form + intake box]
  W -- "plain-English text (<=1200 chars)" --> I[/api/intake/]
  I -- rate limit per IP --> RL[(in-memory limiter)]
  I -- reserve worst-case cost --> SG[(Postgres: llm_spend)]
  I -- "json_schema request, 15s timeout" --> LLM[LLM provider]
  LLM --> I
  I -- "zod validation, clamp, repair" --> W
  W -- "user reviews + edits lines" --> R[/api/report/]
  R -- "deterministic engine" --> E[calculator/engine.ts]
  E --- P[pricing/models.ts + tiers.ts]
  R -- "workload + result" --> DB[(Postgres: reports)]
  R --> RP[/r/id page/]
  RP --> OG[opengraph-image: next/og]
  RP -- email + optional fields --> L[/api/lead/]
  L --> LT[(Postgres: leads)]
  L --> M[Resend email with link]
```

## Data flow: plain English to final report

1. The visitor types a description. The client sends it to `POST /api/intake`.
2. The route checks the per-IP rate limit, rejects input over 1,200 characters, and reserves the worst-case cost of the call against the daily spend ledger. If the ledger is over the cap it refuses and the UI says to use the form.
3. One LLM call with strict `json_schema` output returns lines plus an `inferred` list per line.
4. `parseIntake` validates with zod: model ids must exist in the catalog, enums must match, numbers are clamped, a wrong provider is repaired from the model id. Anything else fails the whole extraction. Every failure path ends in the same place: a plain message and the manual form.
5. The client shows each extracted line in the editable form. Fields the model guessed carry an "estimated by AI" badge until the user edits them. Nothing is priced yet.
6. The user presses Calculate. `POST /api/report` re-validates the lines, runs the engine on the server (never trusting numbers from the browser), stores workload plus result, and returns an id.
7. `/r/[id]` renders the stored result. The Open Graph and Twitter images are generated from the same row. Email and company live only in `leads`, so the public page cannot leak them.

## Why this stack

- **Next.js (App Router) + TypeScript.** One repo for the page, the API routes and the OG image generator. The report page is server-rendered so link previews have real metadata on first byte, which a client-only SPA cannot give crawlers. Strict types on the engine inputs catch unit mistakes (percent vs fraction) at compile time.
- **Plain HTML bars for the lever chart.** No chart library: zero client JS for the chart, readable by screen readers, and it keeps mobile Lighthouse performance near 100.
- **Postgres via Supabase.** Reports, leads and the spend ledger need transactions (the cap must be atomic), and RLS-with-no-policies means the browser can never read leads.
- **No LLM in the math.** The engine is a pure function of the workload and the price table. That makes it testable, explainable and free to run.

## How LLM cost and latency stay bounded

| Control | Value | What happens at the limit |
|---|---|---|
| Max input | 1,200 characters, checked in the client, the route and the call | 400 with a message |
| Max output | 900 tokens, plus a strict schema | cannot ramble |
| Model | a small model (`INTAKE_MODEL`, default `gpt-6-luna`) | n/a |
| Per-IP rate limit | 6 intake calls/hour | 429 with Retry-After |
| Daily spend cap | `LLM_DAILY_CAP_USD`, default $2, hard-clamped to $5 | intake returns "daily budget reached", form still works |
| Reservation | worst-case cost (all input + full output + 25%) is reserved before the call and refunded after | concurrent requests cannot jointly overshoot |
| Timeout | 15 s | falls back to the form |
| Retries | none | a retry is a second charge |

A single call costs roughly $0.0003 at current prices, so the $2 default cap allows several thousand intake calls a day while the worst a bot can cost is $5.

## Cost engine in one paragraph

Cost is a pure function of a *serving state*: which models serve what share of requests, whether the cached prefix is used, whether batch is used. Levers are applied in a fixed order (cheaper model, routing, caching, batch, Meterline commit) and each lever's saving is the difference between consecutive states, so the savings telescope to the total and cannot be double counted. Caching is priced on the models that remain after downgrade and routing, never on the model that was replaced. All tunable numbers (cache hit rates by traffic, easy-request share by task, thresholds) are in `src/lib/calculator/assumptions.ts`.

## What I would change for 10,000 reports a day

10,000 reports a day is about 0.12 requests per second on average, so compute is not the problem. These are:

1. **Rate limiting.** The limiter is per server instance. Move it to Redis (Upstash) or a Postgres counter so limits hold across serverless instances. Add Cloudflare Turnstile on the lead form.
2. **LLM budget.** At 10k reports with roughly 40% using intake, spend is about $1-2 a day, so the $2 cap would start refusing real users. Raise it deliberately, alert at 50%, and give signed-in or returning users priority.
3. **OG images.** Rendering on every crawl is wasteful. Set long `Cache-Control` on the image route and put it behind the CDN, or render once at report creation and store the PNG.
4. **Database.** Index `leads(report_id)` and `reports(created_at)`, partition or archive reports older than 90 days that have no lead, and move the spend ledger to a counter table sharded by hour if contention appears.
5. **Email.** Send through a queue with retries instead of inline in the request, and handle bounces.
6. **Prices.** Replace the hand-maintained catalog with a daily job that fetches pricing pages, diffs them, and opens a PR. That also powers price-drop alerts.
7. **Abuse.** Add per-report-id read limits and bot scoring on `/r/*` so scrapers cannot enumerate ids (ids are 10 random characters, about 2^50).
