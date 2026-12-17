import type { ReportResult } from "@/lib/calculator/types";
import { compactMoney, money, pct } from "@/lib/format";

function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "good" }) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-xs">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={`mt-1 text-4xl font-semibold tracking-tight num sm:text-5xl ${tone === "good" ? "text-chart-2" : ""}`}>
        {value}
      </p>
      {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}

export function Headline({ result }: { result: ReportResult }) {
  const t = result.totals;
  const efficient = result.verdict === "efficient";
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Stat label="You spend today" value={money(t.currentMonthly)} sub="per month, at list price" />
      <Stat
        label="Optimised on your own"
        value={money(t.optimisedMonthly)}
        sub={`per month · saves ${money(t.diySavingsMonthly)}`}
      />
      <Stat
        label={efficient ? "Realistic annual savings" : "Potential savings per year"}
        value={compactMoney(efficient ? t.diySavingsMonthly * 12 : t.totalSavingsAnnual)}
        sub={
          efficient
            ? "You are already close to efficient"
            : `${pct(t.savingsPct)} of spend, incl. a 20% committed-capacity discount`
        }
        tone="good"
      />
    </div>
  );
}
