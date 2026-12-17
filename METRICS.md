# Metrics

## North Star: qualified reports per week

A **qualified report** is a completed report showing at least $1,000 a month of potential savings, from a distinct visitor, where the visitor then leaves an email.

Why this one: Burnrate is a lead-generation asset used a few times a year by any one person, so usage frequency says nothing. What matters is how many people with a real problem hand over a way to contact them. The $1,000 line matches the threshold where the report puts Meterline forward. The email condition makes it a lead, not a view. Counting distinct visitors stops one person re-running the form from inflating it.

## Three input metrics

1. **Visit-to-report rate.** Share of landing visitors who complete a report. Measures whether the form and intake are easy. Healthy: 25% or more. Drops when intake fails or the form is too long.
2. **Qualified share of reports.** Reports at or above $1,000/month, divided by all reports. Measures whether we are reaching the right people. Healthy: 10 to 15%. Falls when traffic is hobbyists, rises when the target user finds us.
3. **Email capture on qualified reports.** Of qualified reports, share that leave an email (and, separately, ask for a call). Measures whether the results page earns trust. Healthy: 20% or more.

Share-link visits per report is tracked as a growth check but is not an input to the North Star: it feeds metric 1 by bringing in more visitors.

## What I would instrument first

In this order, because each one answers a question we cannot otherwise answer:

1. `report_created` with spend band, savings band, verdict, and whether intake was used. Gives metrics 1 and 2.
2. `intake_result` with outcome (`ok`, `invalid`, `daily_cap`, `timeout`, `not_configured`). A rising failure rate silently kills metric 1.
3. `lead_submitted` with kind (`report`, `price_alert`, `call`). Gives metric 3.
4. `share_view` with referrer. Tells us if the share card is a loop or a decoration.
5. `lever_viewed`: which lever sections people open. Tells us what to improve in the report.

Start with these events in a Postgres table or PostHog. Do not add session replay or funnels until there are 500 reports.

## The number that changes direction

After the first 500 reports, if **fewer than 5% are qualified**, the audience is wrong and I change channel (go to the people with big bills: engineering leads in funding-announcement lists, gateway users) before touching the product. If qualified share is healthy but **email capture on qualified reports is under 8%**, the results page does not earn trust, and I would work on sourcing and the call offer. If **intake failure plus cap-hit exceeds 30%** of intake attempts, the AI step is hurting more than helping and the manual form should lead.
