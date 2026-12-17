import { describe, expect, it } from "vitest";
import { parseIntake } from "./intake";
import { leadSchema, workloadSchema } from "./workload";
import { line } from "@/lib/calculator/test-helpers";

const raw = (over: Record<string, unknown> = {}) => ({
  label: "Support bot",
  provider: "openai",
  modelId: "gpt-6.2-sol",
  requestsPerMonth: 40000,
  avgInputTokens: 3500,
  avgOutputTokens: 300,
  taskType: "chat",
  quality: "good_enough",
  repeatedPrefixPct: 60,
  batchablePct: 0,
  inferred: ["avgInputTokens", "modelId"],
  ...over,
});

describe("LLM output validation", () => {
  it("accepts a well-formed extraction and keeps the inferred markers", () => {
    const r = parseIntake({ notes: "", lines: [raw()] });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.lines[0].inferred).toEqual(["avgInputTokens", "modelId"]);
      expect(r.lines[0].line.alreadyCaching).toBe(false);
    }
  });

  it("rejects a model id that is not in the catalog", () => {
    const r = parseIntake({ notes: "", lines: [raw({ modelId: "gpt-4-turbo" })] });
    expect(r.ok).toBe(false);
  });

  it("rejects an unknown task type or quality value", () => {
    expect(parseIntake({ notes: "", lines: [raw({ taskType: "poetry" })] }).ok).toBe(false);
    expect(parseIntake({ notes: "", lines: [raw({ quality: "premium" })] }).ok).toBe(false);
  });

  it("rejects an empty extraction and a wrong shape", () => {
    expect(parseIntake({ notes: "", lines: [] }).ok).toBe(false);
    expect(parseIntake({ lines: "nope" }).ok).toBe(false);
    expect(parseIntake(null).ok).toBe(false);
  });

  it("clamps absurd numbers instead of trusting them, and repairs a wrong provider", () => {
    const r = parseIntake({
      notes: "",
      lines: [raw({ requestsPerMonth: 9e15, repeatedPrefixPct: 400, batchablePct: -5, provider: "anthropic" })],
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      const l = r.lines[0].line;
      expect(l.requestsPerMonth).toBe(10_000_000_000);
      expect(l.repeatedPrefixPct).toBe(100);
      expect(l.batchablePct).toBe(0);
      expect(l.provider).toBe("openai");
      expect(r.lines[0].inferred).toContain("provider");
    }
  });
});

describe("form validation", () => {
  it("rejects a model that does not belong to the chosen provider", () => {
    expect(workloadSchema.safeParse({ lines: [line({ provider: "anthropic" })] }).success).toBe(false);
  });

  it("rejects zero requests, too many lines and out-of-range percentages", () => {
    expect(workloadSchema.safeParse({ lines: [line({ requestsPerMonth: 0 })] }).success).toBe(false);
    expect(workloadSchema.safeParse({ lines: Array.from({ length: 9 }, () => line()) }).success).toBe(false);
    expect(workloadSchema.safeParse({ lines: [line({ batchablePct: 120 })] }).success).toBe(false);
  });

  it("normalises and validates lead emails", () => {
    const ok = leadSchema.safeParse({ email: "  Ada@Example.COM ", reportId: "abcdefghij" });
    expect(ok.success && ok.data.email).toBe("ada@example.com");
    expect(leadSchema.safeParse({ email: "nope", reportId: "abcdefghij" }).success).toBe(false);
    expect(leadSchema.safeParse({ email: "a@b.co", reportId: "../etc" }).success).toBe(false);
  });
});
