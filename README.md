# Burnrate: what should your LLM bill actually be?

Burnrate is a free web app from the fictional company Meterline. An engineer or founder describes their LLM workload in plain English (or fills a form), and gets a sourced cost breakdown: what they spend today, which cheaper models meet their quality bar, which pricing levers (caching, batch, routing) they are missing, and what they could save. Each report has a public share link with a preview image, and high-savings users are offered a call with Meterline.

**Live demo:** https://llm-cost-optimizer-wheat.vercel.app/
**Lighthouse (mobile, deployed URL, run on 2026-12-18 via PageSpeed Insights):** Performance 100 · Accessibility 100 · Best Practices 100 · SEO 100
**Demo video:** TODO(owner): add link

## Screenshots

| Landing and form | AI intake falls back cleanly |
|---|---|
| ![Landing](docs/screenshots/01-landing-form.png) | ![Fallback](docs/screenshots/02-intake-fallback.png) |

| Report headline | Full report | Mobile |
|---|---|---|
| ![Report](docs/screenshots/03-report-top.png) | ![Full](docs/screenshots/04-report-full.png) | ![Mobile](docs/screenshots/05-report-mobile.png) |

## Quick start

Requires Node 22 or newer.

```bash
npm install
cp .env.example .env.local     # every variable is optional for a local demo
ALLOW_MEMORY_STORE=true npm run dev   # keeps reports in memory when Supabase is not set up
```

Open http://localhost:3000. With no `OPENAI_API_KEY` the plain-English box says AI intake is off and the form works as normal.

```bash
npm test               # unit and API tests
npm run lint
npm run type-check
npm run test:e2e       # Playwright
npm run build
npm run docs:generate  # rebuild PRICING_SOURCES.md and MODEL_TIERS.md from the catalog
```

### Deploy

1. Create a Supabase project and run `supabase/migrations/0001_init.sql` in the SQL editor.
2. Import the repo into Vercel (or any Node host). Set the variables below. Do **not** set `ALLOW_MEMORY_STORE`.
3. Set `NEXT_PUBLIC_APP_URL` to the deployed origin, so share links and Open Graph images are absolute.
4. For email, verify a domain in Resend and set `EMAIL_FROM`.

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `OPENAI_API_KEY` | no | Plain-English intake. Without it the form still works |
| `GEMINI_API_KEY` | no | Alternative to `OPENAI_API_KEY`: uses Google's OpenAI-compatible endpoint and `gemini-3.6-flash` |
| `INTAKE_MODEL` | no | Intake model, default `gpt-6-luna` (`gemini-3.6-flash` with a Gemini key) |
| `LLM_DAILY_CAP_USD` | no | Hard daily spend cap, default 2, never above 5 |
| `NEXT_PUBLIC_SUPABASE_URL` | production | Postgres project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | production | Server-only key; never exposed to the browser |
| `RESEND_API_KEY` | no | Transactional email |
| `EMAIL_FROM` | no | Sender, must be on a verified domain |
| `NEXT_PUBLIC_APP_URL` | production | Public origin for share links |

## Decisions

1. **Deterministic engine, LLM only for intake.** The brief wants AI where it helps. Parsing "40k chats a month" is exactly that; arithmetic is not. The engine is a pure function, so every number is testable and explainable, and the AI can fail without breaking the product.
2. **Levers applied in a fixed order as states, not as separate percentages.** Downgrade, route, cache, batch, then the Meterline commit. Each saving is the difference between two full cost calculations, so the parts always add to the whole. Trade-off: the attribution between levers depends on the order, and I chose the order a team would actually do the work in.
3. **Show Meterline's 20% separately from savings you can get alone.** The "already efficient" gate uses only the savings without Meterline. Trade-off: headline numbers are less dramatic, but the tool stays honest enough that people share it.
4. **Hard spend cap in the database, per-IP limits in memory.** The in-memory limiter is a speed bump on serverless; the Postgres ledger is the real guarantee that the key cannot cost more than $5 a day. Trade-off: a determined attacker can exhaust the day's budget and turn AI intake off for everyone until midnight UTC, which degrades to the manual form instead of costing money.
5. **Plain HTML bars instead of a chart library.** The only chart is five bars. Hand-built, it costs no JavaScript, reads correctly in a screen reader, and keeps mobile performance near 100. Trade-off: no hover tooltips.

## Project docs

[ARCHITECTURE](ARCHITECTURE.md) · [BUILD_LOG](BUILD_LOG.md) · [RETRO](RETRO.md) · [TESTS](TESTS.md) · [PRICING_SOURCES](PRICING_SOURCES.md) · [MODEL_TIERS](MODEL_TIERS.md) · [PROMPTS](PROMPTS.md) · [GTM](GTM.md) · [UNIT_ECONOMICS](UNIT_ECONOMICS.md) · [CUSTOMER_CONVERSATIONS](CUSTOMER_CONVERSATIONS.md) · [LANDING_COPY](LANDING_COPY.md) · [METRICS](METRICS.md)

Meterline is a fictional company created for this assignment.
