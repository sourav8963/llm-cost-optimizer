import { siteUrl } from "@/lib/site-url";
import { NextResponse } from "next/server";
import { clientIp } from "@/lib/security/client-ip";
import { rateLimit, type RateLimitConfig } from "@/lib/security/rate-limit";

export function json(body: unknown, status = 200, headers?: Record<string, string>) {
  return NextResponse.json(body, { status, headers });
}

/** Returns a 429 response if the caller is over the limit, otherwise null. */
export function limited(req: Request, route: string, cfg: RateLimitConfig) {
  const r = rateLimit(`${route}:${clientIp(req.headers)}`, cfg);
  if (r.ok) return null;
  return json(
    { error: "rate_limited", message: "Too many requests. Try again later." },
    429,
    { "Retry-After": String(r.retryAfterSec) },
  );
}

/** Read a JSON body but refuse anything bigger than maxBytes. */
export async function readJson(req: Request, maxBytes: number): Promise<unknown | undefined> {
  const text = await req.text();
  if (text.length > maxBytes) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export function appUrl(req: Request): string {
  if (process.env.NEXT_PUBLIC_APP_URL) return siteUrl();
  return new URL(req.url).origin;
}
