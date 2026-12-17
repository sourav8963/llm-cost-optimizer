import { describe, expect, it, vi } from "vitest";
import { rateLimit, resetRateLimits } from "./rate-limit";
import {
  MemoryLedger,
  dailyCapUsd,
  reserveSpend,
  settleSpend,
  worstCaseCostUsd,
} from "./spend-guard";
import { runIntake } from "@/lib/ai/intake";

describe("rate limiting", () => {
  it("blocks after the limit and recovers when the window passes", () => {
    resetRateLimits();
    const cfg = { limit: 3, windowMs: 1000 };
    expect([1, 2, 3].map((i) => rateLimit("ip", cfg, i).ok)).toEqual([true, true, true]);
    const blocked = rateLimit("ip", cfg, 10);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
    expect(rateLimit("other", cfg, 10).ok).toBe(true);
    expect(rateLimit("ip", cfg, 1500).ok).toBe(true);
  });
});

describe("daily spend cap", () => {
  it("refuses calls once reserved spend would pass the cap, and gives the reservation back", async () => {
    const ledger = new MemoryLedger();
    const now = new Date("2026-12-17T10:00:00Z");
    expect((await reserveSpend(ledger, 0.6, 1, now)).ok).toBe(true);
    expect((await reserveSpend(ledger, 0.3, 1, now)).ok).toBe(true);
    expect((await reserveSpend(ledger, 0.3, 1, now)).ok).toBe(false);
    // The refused call did not eat budget: 0.1 still fits.
    expect((await reserveSpend(ledger, 0.1, 1, now)).ok).toBe(true);
    // A new UTC day starts fresh.
    expect((await reserveSpend(ledger, 0.9, 1, new Date("2026-12-18T00:00:01Z"))).ok).toBe(true);
  });

  it("returns unused budget after the real usage is known", async () => {
    const ledger = new MemoryLedger();
    const now = new Date("2026-12-17T10:00:00Z");
    await reserveSpend(ledger, 0.5, 1, now);
    await settleSpend(ledger, 0.5, 0.01, now);
    expect(await ledger.add("2026-12-17", 0)).toBeCloseTo(0.01, 9);
  });

  it("cannot be configured above the $5/day ceiling", () => {
    vi.stubEnv("LLM_DAILY_CAP_USD", "500");
    expect(dailyCapUsd()).toBe(5);
    vi.stubEnv("LLM_DAILY_CAP_USD", "");
    expect(dailyCapUsd()).toBe(2);
    vi.unstubAllEnvs();
  });

  it("stops intake calls at the cap and tells the user to use the form", async () => {
    const ledger = new MemoryLedger();
    const fetchImpl = vi.fn() as unknown as typeof fetch;
    const r = await runIntake("40k chats a month", { ledger, apiKey: "k", fetchImpl, dailyCapUsd: 0.0000001 });
    expect(r).toMatchObject({ ok: false, reason: "daily_cap" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("worst-case estimate includes a safety margin", () => {
    // 1000 in x $1/M + 900 out x $2/M = 0.0028, x1.25 = 0.0035
    expect(worstCaseCostUsd(1000, 900, 1, 2)).toBeCloseTo(0.0035, 8);
  });
});
