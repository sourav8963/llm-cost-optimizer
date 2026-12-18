const ITEMS: Array<{ q: string; a: string }> = [
  {
    q: "Is my data stored?",
    a: "The workload numbers behind a report are stored so the share link works. Your email and company are stored separately and never appear on the public page. The text you type into the plain-English box is sent to an LLM provider to extract numbers and is not saved by us.",
  },
  {
    q: "How accurate is this?",
    a: "The arithmetic is exact for the numbers you enter, using list prices we checked on the date shown on every report. The unknowns are your real token counts, your real cache hit rate and whether a cheaper model works for your task. Treat the output as a shortlist to test, not a guarantee.",
  },
  {
    q: "Why does it recommend models from other providers?",
    a: "Because that is where the savings usually are. Each placement in our quality tiers cites a public benchmark or provider doc, and the report tells you when a switch means a new vendor or a lower tier.",
  },
  {
    q: "What does it cost, and what is the catch?",
    a: "Nothing. Meterline sells discounted committed capacity and a routing gateway, so we show that as an extra 20% on top of the savings you can get on your own. You can ignore it.",
  },
  {
    q: "What if I am already efficient?",
    a: "Then it says so. Under about $50 a month in savings, or under 5% of your spend, we do not invent a number and offer a price-drop alert instead.",
  },
];

export function Faq() {
  return (
    <section aria-labelledby="faq-h" className="mt-20">
      <h2 id="faq-h" className="text-2xl font-semibold tracking-tight">
        Questions
      </h2>
      <div className="mt-4 divide-y surface rounded-2xl border bg-card">
        {ITEMS.map((i) => (
          <details key={i.q} className="group p-5">
            <summary className="cursor-pointer list-none font-medium marker:hidden">{i.q}</summary>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">{i.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
