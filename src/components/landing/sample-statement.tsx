const fmt = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// A worked example, not live data. The figures are what the engine returns for the default
// workload (50k requests a month, 1,500 in / 300 out tokens, GPT-6.2 Sol).
const ROWS: Array<{ label: string; amount: number }> = [
  { label: "Cheaper model", amount: -240 },
  { label: "Route easy requests", amount: -18 },
  { label: "Meterline commit (20%)", amount: -8.4 },
];

export function SampleStatement() {
  return (
    <aside aria-label="Example result" className="border bg-card p-5">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">Example, not your data</p>
      <p className="mt-1 text-sm">Support bot, 50,000 requests a month</p>
      <dl className="mt-5 space-y-2 text-sm">
        <div className="ledger-row">
          <dt>Today, at list price</dt>
          <span className="leader" aria-hidden />
          <dd className="num font-medium">{fmt(300)}</dd>
        </div>
        {ROWS.map((r) => (
          <div key={r.label} className="ledger-row text-muted-foreground">
            <dt>{r.label}</dt>
            <span className="leader" aria-hidden />
            <dd className="num">−{fmt(Math.abs(r.amount))}</dd>
          </div>
        ))}
        <div className="ledger-row border-t pt-3">
          <dt className="font-medium">Per month after</dt>
          <span className="leader" aria-hidden />
          <dd className="num font-medium">{fmt(33.6)}</dd>
        </div>
      </dl>
      <p className="mt-5 border-t pt-4 text-sm text-muted-foreground">Saved per year</p>
      <p className="font-display text-5xl leading-none text-brand-ink num">$3,197</p>
    </aside>
  );
}
