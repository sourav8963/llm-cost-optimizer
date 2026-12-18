import { ArrowRight, TriangleAlert } from "lucide-react";
import type { LineResult } from "@/lib/calculator/types";
import { TASK_LABELS, TIER_LABELS, type TaskType } from "@/lib/pricing/tiers";
import { money } from "@/lib/format";
import type { WorkloadLine } from "@/lib/validation/workload";
import { Badge } from "@/components/ui/badge";

export function LineCard({ line, input }: { line: LineResult; input: WorkloadLine }) {
  const moved = line.recommendedModelId !== line.currentModelId;
  return (
    <article className="surface rounded-2xl border bg-card p-5 shadow-xs">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{line.label}</h3>
          <p className="text-sm text-muted-foreground">
            {TASK_LABELS[input.taskType as TaskType]} · {input.requestsPerMonth.toLocaleString("en-US")} requests/mo ·{" "}
            {input.avgInputTokens.toLocaleString("en-US")} in / {input.avgOutputTokens.toLocaleString("en-US")} out tokens
          </p>
        </div>
        <Badge variant="secondary" className="num">
          saves {money(line.diySavings)}/mo
        </Badge>
      </header>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <div>
          <p className="font-medium">{line.currentModelName}</p>
          <p className="text-muted-foreground num">{money(line.currentMonthly)}/mo</p>
        </div>
        <ArrowRight aria-label="becomes" className="size-4 text-muted-foreground" />
        <div>
          <p className="font-medium">
            {line.recommendedModelName}
            {line.routingTargetId && <span className="font-normal text-muted-foreground"> + routing</span>}
          </p>
          <p className="text-chart-2 num">{money(line.optimisedMonthly)}/mo</p>
        </div>
        {!moved && <Badge variant="outline">no model change</Badge>}
      </div>

      <p className="mt-3 text-sm">{line.reason}</p>

      {line.warnings.map((w) => (
        <p key={w} className="mt-3 flex items-start gap-2 rounded-lg bg-secondary px-3 py-2 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          {w}
        </p>
      ))}

      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-medium underline-offset-4 hover:underline">
          Top options and what each lever did
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <caption className="sr-only">Top model options for {line.label}</caption>
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="pb-2 font-medium">Model</th>
                <th scope="col" className="pb-2 font-medium">Quality tier</th>
                <th scope="col" className="pb-2 text-right font-medium">Monthly</th>
                <th scope="col" className="pb-2 pl-4 font-medium">Trade-off</th>
              </tr>
            </thead>
            <tbody>
              {line.options.map((o) => (
                <tr key={o.modelId} className="border-t align-top">
                  <th scope="row" className="py-2 pr-2 font-medium">
                    {o.name}
                    <span className="block text-xs font-normal text-muted-foreground">{o.providerLabel}</span>
                  </th>
                  <td className="py-2 pr-2">{TIER_LABELS[o.tier]}</td>
                  <td className="py-2 text-right num">{money(o.monthlyCost)}</td>
                  <td className="py-2 pl-4 text-muted-foreground">{o.tradeoff}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="mt-4 flex flex-col gap-1.5 text-sm">
          {line.levers.map((l) => (
            <li key={l.lever} className="flex justify-between gap-4">
              <span className={l.applied ? "" : "text-muted-foreground"}>{l.detail}</span>
              <span className="num shrink-0">{l.savings > 0 ? money(l.savings) : "-"}</span>
            </li>
          ))}
        </ul>
      </details>
    </article>
  );
}
