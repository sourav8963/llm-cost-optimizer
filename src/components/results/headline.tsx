import type { ReportResult } from "@/lib/calculator/types";
import { compactMoney, money, pct } from "@/lib/format";

type Tone = "plain" | "dark" | "brand";

const TONES: Record<Tone, { box: string; label: string; value: string; sub: string }> = {
  plain: { box: "border bg-card", label: "text-muted-foreground", value: "", sub: "text-muted-foreground" },
  dark: { box: "bg-black text-white dark:border dark:border-white/20", label: "text-white/75", value: "text-white", sub: "text-white/75" },
  brand: { box: "bg-brand text-black", label: "text-black/80", value: "text-black", sub: "text-black/80" },
};

function Stat({ label, value, sub, tone = "plain" }: { label: string; value: string; sub?: string; tone?: Tone }) {
  const t = TONES[tone];
  return (
    <div className={`rounded-2xl p-5 shadow-xs ${t.box}`}>
      <p className={`text-sm ${t.label}`}>{label}</p>
      <p className={`mt-1 text-4xl font-semibold tracking-tight num sm:text-5xl ${t.value}`}>{value}</p>
      {sub && <p className={`mt-1 text-sm ${t.sub}`}>{sub}</p>}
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
        tone="dark"
      />
      <Stat
        label={efficient ? "Realistic annual savings" : "Potential savings per year"}
        value={compactMoney(efficient ? t.diySavingsMonthly * 12 : t.totalSavingsAnnual)}
        sub={
          efficient
            ? "You are already close to efficient"
            : `${pct(t.savingsPct)} of spend, incl. a 20% committed-capacity discount`
        }
        tone="brand"
      />
    </div>
  );
}
