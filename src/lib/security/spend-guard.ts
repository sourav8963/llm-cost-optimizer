/**
 * Hard daily cap on LLM spend. Before every LLM call we reserve the worst-case
 * cost of that call; if the day's total would pass the cap the call is refused.
 * The ledger is Postgres in production and memory in local dev.
 */
export interface SpendLedger {
  /** Atomically add `amount` to `day`'s total and return the new total. */
  add(day: string, amount: number): Promise<number>;
}

export class MemoryLedger implements SpendLedger {
  private totals = new Map<string, number>();
  async add(day: string, amount: number): Promise<number> {
    const next = (this.totals.get(day) ?? 0) + amount;
    this.totals.set(day, next);
    return next;
  }
}

export interface ReservationOk {
  ok: true;
  reserved: number;
}
export interface ReservationRefused {
  ok: false;
  reason: "daily_cap";
}

export const DEFAULT_DAILY_CAP_USD = 2;

export function dailyCapUsd(): number {
  const raw = Number(process.env.LLM_DAILY_CAP_USD);
  // Never let configuration lift the cap above the $5/day the brief allows.
  if (Number.isFinite(raw) && raw > 0) return Math.min(raw, 5);
  return DEFAULT_DAILY_CAP_USD;
}

export function utcDay(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export async function reserveSpend(
  ledger: SpendLedger,
  worstCaseUsd: number,
  capUsd: number = dailyCapUsd(),
  now: Date = new Date(),
): Promise<ReservationOk | ReservationRefused> {
  const day = utcDay(now);
  const total = await ledger.add(day, worstCaseUsd);
  if (total > capUsd) {
    // Give the reservation back so refused calls do not eat the budget.
    await ledger.add(day, -worstCaseUsd);
    return { ok: false, reason: "daily_cap" };
  }
  return { ok: true, reserved: worstCaseUsd };
}

/** Return the unused part of a reservation once the real usage is known. */
export async function settleSpend(
  ledger: SpendLedger,
  reserved: number,
  actualUsd: number,
  now: Date = new Date(),
): Promise<void> {
  const diff = reserved - actualUsd;
  if (diff > 0) await ledger.add(utcDay(now), -diff);
}

/** Upper bound on one intake call: all input tokens plus the full output allowance. */
export function worstCaseCostUsd(
  inputTokens: number,
  maxOutputTokens: number,
  inputPerM: number,
  outputPerM: number,
): number {
  // Pad 25% for tokenizer drift between our estimate and the provider's count.
  return (
    ((inputTokens * inputPerM + maxOutputTokens * outputPerM) / 1_000_000) * 1.25
  );
}
