# Retro

> **Owner: only Q4 has a starting draft, and even that needs your edits.** The other answers have to come from your week: the brief asks for the actual bug, the actual reversal, the actual prompt failure. Each answer must be 150 to 400 words. Delete this note when done.

## 1. The hardest bug you hit, and how you found it

TODO. What you suspected, what you tried, what worked. Notes you might use if they match what happened to you: the in-memory report store being invisible to the report page because Next bundles route handlers and pages separately (symptom: report created, page 404; fix: pin the store to `globalThis`); `.gitignore` excluding `.env.example` through the `.env*` pattern. Only write about bugs you actually hit.

## 2. A decision you reversed during the week, and what changed your mind

TODO.

## 3. How your intake prompt evolved: one input that broke an early version

TODO. This needs a real run against a live model. See the test inputs at the bottom of PROMPTS.md.

## 4. How you used AI coding tools

*Draft, edit to match what really happened.*

I used Claude (Anthropic) as a coding assistant for most of the implementation: scaffolding the engine, API routes, UI components, the test suite, and drafting the first versions of the documentation. I made the product decisions: the six-lever order, what counts as "already efficient", the quality-tier definitions, and which of the assistant's drafted assumptions to keep. TODO: say which decisions were yours and which you changed.

What I did not trust it with: prices and benchmark placements. The assistant collected prices by fetching official pages, but I opened each source URL myself and corrected anything that did not match (TODO: only keep this sentence if you did). Customer conversations, the build log, the retro answers and the git history are mine, because they describe my week, not code.

One time it was wrong and I caught it: TODO. Write a real one. Candidates only if they happened to you: an assistant-drafted number in a doc that did not match the catalog; a test that asserted something trivially true; a price from a third-party site rather than the provider.

## 5. Self-rating

| Area | Score (1-10) | One sentence of reasoning |
|---|---|---|
| Discipline | TODO | TODO |
| Code quality | TODO | TODO |
| Design sense | TODO | TODO |
| Problem-solving | TODO | TODO |
| Product thinking | TODO | TODO |
