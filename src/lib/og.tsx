import { ImageResponse } from "next/og";
import type { ReportResult } from "@/lib/calculator/types";
import { compactMoney, money, pct } from "@/lib/format";

export const OG_SIZE = { width: 1200, height: 630 } as const;

/** The image people see when a report link is shared. One big number, nothing to read twice. */
export function renderOg(result: ReportResult | null) {
  const efficient = result?.verdict === "efficient";
  const headline = !result
    ? "What should your LLM bill be?"
    : efficient
      ? "Already efficient"
      : `${compactMoney(result.totals.totalSavingsAnnual)} a year`;
  const sub = !result
    ? "Free LLM cost check"
    : efficient
      ? "Burnrate found no meaningful savings"
      : `saved on a ${money(result.totals.currentMonthly)}/mo LLM bill (${pct(result.totals.savingsPct)})`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f7f4ee",
          color: "#1c1917",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 34, fontWeight: 700 }}>
          <div style={{ width: 28, height: 28, borderRadius: 14, background: "#d9480f", marginRight: 16 }} />
          Burnrate
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 40, color: "#57534e", marginBottom: 12 }}>
            {efficient ? "LLM cost report" : "I could be saving"}
          </div>
          <div style={{ fontSize: efficient ? 110 : 150, fontWeight: 800, letterSpacing: -4, color: efficient ? "#1c1917" : "#0f7b4f", lineHeight: 1 }}>
            {headline}
          </div>
          <div style={{ fontSize: 38, color: "#57534e", marginTop: 20 }}>{sub}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#57534e" }}>
          <span>Check yours: free, no login</span>
          <span>by Meterline</span>
        </div>
      </div>
    ),
    { ...OG_SIZE },
  );
}
