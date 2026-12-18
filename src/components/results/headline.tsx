import type { ReportResult } from "@/lib/calculator/types";
import { compactMoney, money, pct } from "@/lib/format";

function Figure({ label, value, sub, accent = false }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="p-5 sm:p-6">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className={`mt-2 font-display text-6xl leading-none num sm:text-7xl ${accent ? "text-brand-ink" : ""}`}>{value}</p>
      {sub && <p className="mt-3 text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}

export function Headline({ result }: { result: ReportResult }) {
  const t = result.totals;
  const efficient = result.verdict === "efficient";
  return (
    <div className="grid divide-y border bg-card md:grid-cols-3 md:divide-x md:divide-y-0">
      <Figure label="You spend today" value={money(t.currentMonthly)} sub="per month, at list price" />
      <Figure
        label="Optimised on your own"
        value={money(t.optimisedMonthly)}
        sub={`per month, saves ${money(t.diySavingsMonthly)}`}
      />
      <Figure
        label={efficient ? "Realistic annual savings" : "Potential savings per year"}
        value={compactMoney(efficient ? t.diySavingsMonthly * 12 : t.totalSavingsAnnual)}
        sub={
          efficient
            ? "You are already close to efficient"
            : `${pct(t.savingsPct)} of spend, including a 20% committed-capacity discount`
        }
        accent
      />
    </div>
  );
}
