# Unit economics

> Every number here is an assumption I chose to make the model run, not a fact I measured. They are labelled so you can swap them. Check the margin assumption first: it drives everything.

## What a converted customer is worth

Meterline sells committed capacity at a flat 20% off list price (the assignment's assumption).

- Typical qualified customer: **$10,000/month at list**, so Meterline bills $8,000/month. That is **$96,000 a year in revenue**.
- Assumed wholesale cost: Meterline buys at **35% off list** under its own large commitments. Gross profit is 15% of list = **$1,500/month = $18,000/year**, or 18.75% of revenue.
- Assumed retention: 75% a year, so expected life is 4 years but I cap it at 2: **LTV = $36,000 gross profit**.

## CAC by channel (30-day plan from GTM.md)

My time is valued at $50/hour, since there is no paid budget.

| Channel | Hours | Cost | Users | Cost per user |
|---|---|---|---|---|
| Hand-built replies on X and Reddit | 30 | $1,500 | 25 | $60 |
| Show HN | 15 | $750 | 40 | $19 |
| Pricing-change posts (4) | 24 | $1,200 | 40 | $30 |
| Programmatic compare pages | 20 | $1,000 | 15 | $67 |

Blended: $4,450 for 120 users, **$37 per user**. Cost per *customer* is that divided by report-to-customer conversion, below.

## Conversion needed to be profitable

Funnel assumption: report, then email, then call booked, then paying.

| Step | Assumed rate | Cumulative from 1,000 reports |
|---|---|---|
| Report to email | 15% | 150 |
| Email to call booked | 10% | 15 |
| Call to paying customer | 12% | 1.8 |

So **0.18% of reports become customers**. At $37 per user, cost per customer is about **$20,500**. Against $36,000 LTV that is a 1.8x LTV:CAC, which is thin. It works only because most of the cost is my own time and falls as the share loop and search pages pay back. Break-even on first-year gross profit ($18,000) needs call-to-paying of at least **14%** or email-to-call of at least **12%**. The lever with the most room is qualification: sending only reports above $1,000/month of savings to the call form should lift email-to-call to 20% on that subset.

## What has to be true for $1M ARR in 18 months

ARR here means annualised revenue (billed capacity), not gross profit.

- $1,000,000 / $96,000 = **about 11 customers** at $10k/month list.
- At 0.18% report-to-customer, that is **6,100 reports** over 18 months, roughly 340 a month. Week-1 targets in GTM.md imply 150 a week, so the volume is plausible.
- If conversion is a pessimistic 0.05%: **22,000 reports**, about 1,200 a month, which needs the search pages and share loop to work.
- If the average customer is $3k/month at list, 35 customers are needed and the same reports give about $0.3M. **Customer size matters more than report volume**, which is why the tool should be tuned to find $10k+ spenders, not to maximise reports.

Things that must also be true: wholesale cost really is 35% below list (if it is 25%, gross profit per customer halves); customers actually move volume (a committed discount is useless if they cannot migrate); and 75% retention holds once a customer discovers a cheaper model than the one they committed to.
