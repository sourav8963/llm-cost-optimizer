# Build log

> **Owner: this file is not filled in, on purpose.** The brief compares it with your git history, rewards honest entries, and says invented ones are easy to spot. Write each day's entry at the end of that day, in the exact format below, with the real date and the real hours. Do not backfill. If you took a day off, keep the entry and write `Hours worked: 0` plus a reason. Delete this note when done.

## Day 1 — YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 2 — YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 3 — YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 4 — YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 5 — YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 6 — YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

---

## Assumptions made where the brief was ambiguous

The brief says not to ask questions and to record assumptions here. These are the ones built into the code, so they are true as of the first full version.

1. **Quality tiers.** Four tiers (1 frontier, 2 strong, 3 capable, 4 basic) per task type. "Must stay frontier" needs tier 1, "good enough" needs tier 2 or better, "cheapest that works" accepts tier 3. Tier 4 is never recommended.
2. **What "today" costs.** List price with no caching and no batching, unless the user ticks "I already use caching / batch". Otherwise we would claim savings people already have.
3. **Cache hit rate.** 90% at 50k+ requests a month, 60% at 9k+, 25% below. A 5-minute cache cannot stay warm on sparse traffic. Cache misses pay the write price where the provider charges one.
4. **Routing split.** Share of easy requests by task: chat 40%, summarisation and RAG 30%, code 15%, agentic 10%, extraction 0% (the downgrade already covers it). Multiplied by 1.25 for "cheapest", 0 for "frontier", capped at 60%. Reason: extraction is already uniform, agentic and code have long tail difficulty, chat has the widest spread of easy and hard.
5. **Batch.** Applies only to the share the user says can wait, only on models with a published batch discount. Mistral and DeepSeek publish none, so none is assumed. Batch is assumed not to stack with cache discount on Google and Groq (conservative).
6. **DeepSeek.** Peak-hour prices are used (off-peak is half). It lists no mid-tier model, so it has a flagship and a small one.
7. **Open-weight provider.** Groq, with gpt-oss-120b (flagship) and gpt-oss-20b (small). Kimi K2 was in the first version but Groq deprecated it on 2026-04-15, so it was removed. Groq has no public mid-tier model. Prices come from the Groq model pages as of 2026-12-18.
8. **Meterline commit.** Flat 20% off list, applied last to the cost left after the other levers.
9. **"Already efficient".** Under $50 a month or under 5% of spend in savings you could get without Meterline.
10. **Intake model.** A cheap model with strict JSON schema output, default `gpt-6-luna`, configurable. Daily cap defaults to $2, clamped to $5.
11. **Storage.** Supabase Postgres, reports and leads in separate tables, no user accounts.
