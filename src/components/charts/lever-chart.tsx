import { money } from "@/lib/format";
import type { LeverKey } from "@/lib/calculator/types";
import { LEVER_COLORS, LEVER_LABELS, LEVER_ORDER } from "@/components/results/labels";

/** Horizontal bars in plain HTML: no chart library, no client JS, readable by screen readers. */
export function LeverChart({ totals }: { totals: Record<LeverKey, number> }) {
  const max = Math.max(...LEVER_ORDER.map((k) => totals[k]), 1);
  return (
    <figure>
      <figcaption className="sr-only">Monthly savings by lever, in the order they are applied</figcaption>
      <ol className="flex flex-col gap-3">
        {LEVER_ORDER.map((k, i) => {
          const v = Math.max(totals[k], 0);
          return (
            <li key={k} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[11rem_1fr_6.5rem]">
              <span className="text-sm">
                <span className="mr-1.5 text-muted-foreground num">{i + 1}.</span>
                {LEVER_LABELS[k]}
              </span>
              <span className="order-3 col-span-2 sm:order-none sm:col-span-1" aria-hidden>
                <span className="block h-3 rounded-full bg-secondary">
                  <span
                    className="lever-bar block h-3 rounded-full"
                    style={{ width: `${Math.max((v / max) * 100, v > 0 ? 1.5 : 0)}%`, background: LEVER_COLORS[k] }}
                  />
                </span>
              </span>
              <span className="text-right text-sm font-medium num">{v > 0 ? `${money(v)}/mo` : "n/a"}</span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
