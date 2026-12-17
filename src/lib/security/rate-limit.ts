/**
 * Sliding-window limiter keyed by an arbitrary string (we use route + IP).
 * State is per server instance: on serverless this is a speed bump, not a wall.
 * The hard cost guarantee comes from spend-guard.ts, which is backed by the database.
 */
export interface RateLimitConfig {
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSec: number;
}

const buckets = new Map<string, number[]>();
const MAX_KEYS = 10_000;

export function rateLimit(
  key: string,
  cfg: RateLimitConfig,
  now: number = Date.now(),
): RateLimitResult {
  const windowStart = now - cfg.windowMs;
  const hits = (buckets.get(key) ?? []).filter((t) => t > windowStart);
  if (hits.length >= cfg.limit) {
    buckets.set(key, hits);
    return {
      ok: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((hits[0] + cfg.windowMs - now) / 1000)),
    };
  }
  hits.push(now);
  if (!buckets.has(key) && buckets.size >= MAX_KEYS) {
    // Drop the oldest key so a flood of unique IPs cannot grow memory without bound.
    const oldest = buckets.keys().next().value;
    if (oldest !== undefined) buckets.delete(oldest);
  }
  buckets.set(key, hits);
  return { ok: true, remaining: cfg.limit - hits.length, retryAfterSec: 0 };
}

export function resetRateLimits(): void {
  buckets.clear();
}

export const LIMITS = {
  intake: { limit: 6, windowMs: 60 * 60 * 1000 },
  report: { limit: 30, windowMs: 60 * 60 * 1000 },
  lead: { limit: 5, windowMs: 60 * 60 * 1000 },
} satisfies Record<string, RateLimitConfig>;
