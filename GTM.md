# Go-to-market

> Draft written without talking to anyone. The numbers and channel choices are hypotheses until your three customer conversations (see CUSTOMER_CONVERSATIONS.md) confirm or kill them. Edit anything you disagree with: you will be asked to defend it in the interview.

## Exact target user

A **backend or founding engineer, or the CTO, at a seed to Series A startup with 5 to 40 engineers** whose product calls an LLM API in production and whose monthly API bill is between $2,000 and $30,000. Below that the savings are too small to chase; above it they usually already have a platform team and a vendor conversation going. Secondary: the finance or ops lead who forwards that bill to the engineer with the word "why".

## The moment they need it

The invoice arrives and it is up 40% on last month, or a board member asks for gross margin per customer, or a new cheaper model ships and someone in Slack says "should we switch?" and nobody has time to find out. They search: "reduce OpenAI API costs", "GPT vs Claude cost per request", "prompt caching savings", "is Haiku good enough for classification", "LLM cost calculator".

## Where they are

- Hacker News (Show HN, and the comment threads under every model-pricing announcement)
- r/OpenAI, r/ClaudeAI, r/LocalLLaMA, r/ChatGPTCoding, Indie Hackers
- Latent Space (newsletter and Discord), MLOps Community Slack, LangChain Discord
- X: replies under people complaining about API bills; AI-engineering lists
- Newsletters that cover model launches: TLDR AI, Ben's Bites

## First 100 users in 30 days, no paid budget

1. **Days 1-3: do it by hand for 20 people.** Search X and Reddit for posts about LLM bills from the last 30 days. Reply with a Burnrate report built from their own numbers, not a link to the homepage. Target 20 replies a day, expect 3 to 5 to use the tool and share it: about 25 users.
2. **Day 7: Show HN** on a Tuesday morning US Eastern. The post is the tool plus one real finding ("we ran 40 made-up but typical workloads; cache and batch are missed in most of them"). Target 40 users even if it does not reach the front page.
3. **Weekly: a pricing-change post.** Every time a provider changes prices or ships a model, publish "what this does to a typical support bot" with 2 report links. Reports are the content. Target 10 users per post, 4 posts.
4. **Programmatic pages**: `/compare/<modelA>-vs-<modelB>` pages rendered from the same engine with default workloads, each with a "run with your numbers" form. Target 15 users from search by day 30.
5. **Ask every interviewee and every emailed user to forward one report to a teammate.** The share page ends with "Run your own".

## A channel only Meterline can use

Meterline runs a routing gateway, so it sees real request mixes (anonymised and aggregated, with consent) that nobody else has. It can publish a monthly "what teams actually spend per task" index, and show gateway customers an in-dashboard Burnrate report pre-filled from their own traffic. No competitor without traffic data can make that claim.

## What good week-1 numbers look like

| Metric | Target |
|---|---|
| Visitors | 600 |
| Reports completed (visit to report) | 25% = 150 |
| Emails captured (report to email) | 15% = 22 |
| Reports showing $1,000+/month savings | 12% = 18 |
| Calls booked | 3 |
| Share-link visits per report | 0.15 |

If reports are above 100 but qualified reports are under 5, the traffic is hobbyists. Change the channel, not the tool.
