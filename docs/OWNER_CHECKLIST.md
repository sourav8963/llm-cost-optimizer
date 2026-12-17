# What is still yours to do

The code, tests, CI file and most documents are done. These items cannot honestly be done by anyone but you, and the brief rejects submissions that skip them.

## Must do (automatic rejection if missing)
- [ ] **CUSTOMER_CONVERSATIONS.md**: have three real 10-15 minute conversations and write them up. Do this first: the answers should change the product, and you need a commit that shows it.
- [ ] **BUILD_LOG.md**: one honest entry per day, written that day. Do not backfill.
- [ ] **RETRO.md**: all five answers, 150-400 words each. Q1-Q3 need things that really happened this week.
- [ ] **Git history**: commits on at least 5 different calendar days. Commit in small steps with Conventional Commit messages. Do not squash everything into one commit.
- [ ] **Deploy**: Vercel + a Supabase project (run `supabase/migrations/0001_init.sql`), set the env vars in README. Then put the URL in README.
- [ ] **Green CI on your latest commit** (`.github/workflows/ci.yml` is ready).
- [ ] **Demo video** link in README.
- [ ] **Google Form** with repo URL, live URL.

## Verify before you submit
- [ ] **Prices.** Open each URL in PRICING_SOURCES.md and confirm every number. Groq prices came from a third-party summary and are the most likely to be wrong. Update `src/lib/pricing/models.ts`, then run `npm run docs:generate`.
- [ ] **Quality tiers.** MODEL_TIERS.md has a blank "Score read" column. Open the linked leaderboards, write down what you saw, and change any tier in `src/lib/pricing/tiers.ts` that the evidence does not support.
- [ ] **Intake prompt on a real model.** It has only been tested with mocked replies. Run the five inputs at the bottom of PROMPTS.md with your key, fix what breaks, and write the "what didn't work" section from the real failures.
- [ ] **Lighthouse on the deployed URL.** Local mobile runs scored 98/100/96 (home) and 99/100/96 (report). Re-run on production; the target is 85/90/90.
- [ ] **Model ids.** The intake request sends `gpt-6-luna` by default. Confirm that id and that it supports `json_schema` output on your account, or set `INTAKE_MODEL`.
- [ ] **GTM.md and UNIT_ECONOMICS.md are drafts.** The margin assumption (Meterline buys 35% below list) drives the whole economics file. Change it if you have a better argument, and be ready to defend it.
- [ ] **Screenshots in docs/screenshots** were taken locally; retake from the deployed site if you prefer.

## Rules to remember
- The brief requires disclosing AI coding tools in RETRO.md Q4. The draft there says so; keep it truthful.
- Never commit `.env.local` (it is gitignored). If a real key ever reached the repo, rotate it.
