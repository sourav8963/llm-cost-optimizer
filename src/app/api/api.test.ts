import { beforeEach, describe, expect, it } from "vitest";
import { resetRateLimits } from "@/lib/security/rate-limit";
import { POST as report } from "./report/route";
import { POST as lead } from "./lead/route";
import { POST as intake } from "./intake/route";
import { line } from "@/lib/calculator/test-helpers";

const post = (body: unknown, ip = "1.2.3.4") =>
  new Request("http://localhost/api", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

beforeEach(() => resetRateLimits());

describe("API routes", () => {
  it("recomputes the report server-side and returns a public id", async () => {
    const res = await report(post({ lines: [line()] }));
    expect(res.status).toBe(200);
    expect((await res.json()).id).toMatch(/^[a-z0-9]{10}$/);
  });

  it("rejects an invalid workload with a readable message", async () => {
    const res = await report(post({ lines: [line({ requestsPerMonth: -1 })] }));
    expect(res.status).toBe(400);
    expect((await res.json()).message).toContain("requestsPerMonth");
  });

  it("silently drops honeypot submissions without storing anything", async () => {
    const saved = await (await report(post({ lines: [line()] }))).json();
    const res = await lead(post({ email: "bot@example.com", reportId: saved.id, website: "http://spam" }));
    expect(await res.json()).toEqual({ ok: true, emailSent: false });
  });

  it("rate-limits the lead form per IP", async () => {
    const saved = await (await report(post({ lines: [line()] }))).json();
    const codes: number[] = [];
    for (let i = 0; i < 7; i++) codes.push((await lead(post({ email: "a@b.co", reportId: saved.id }, "9.9.9.9"))).status);
    expect(codes.slice(0, 5)).toEqual([200, 200, 200, 200, 200]);
    expect(codes[6]).toBe(429);
  });

  it("caps intake input length and the number of AI calls per IP", async () => {
    const long = await intake(post({ description: "x".repeat(4000) }));
    expect(long.status).toBe(400);
    const statuses: number[] = [];
    for (let i = 0; i < 8; i++) statuses.push((await intake(post({ description: "40k chats" }, "7.7.7.7"))).status);
    expect(statuses[7]).toBe(429);
  });
});
