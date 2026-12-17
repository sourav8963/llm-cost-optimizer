export function money(n: number): string {
  if (!Number.isFinite(n)) return "$0";
  const abs = Math.abs(n);
  const digits = abs >= 1000 ? 0 : abs >= 100 ? 0 : 2;
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function compactMoney(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 10_000) return `$${Math.round(n / 1000)}k`;
  return money(n);
}

export function pct(n: number): string {
  const v = Math.round(n * 100);
  // Never print 100% for a saving that is merely very large.
  return `${n < 1 && v >= 100 ? 99 : v}%`;
}

export function int(n: number): string {
  return n.toLocaleString("en-US");
}
