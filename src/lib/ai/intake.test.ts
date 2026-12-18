import { describe, expect, it, vi } from "vitest";
import { runIntake } from "./intake";
import { MemoryLedger } from "@/lib/security/spend-guard";

const goodBody = {
  notes: "",
  lines: [
    {
      label: "Support bot", provider: "openai", modelId: "gpt-6.2-sol", requestsPerMonth: 40000,
      avgInputTokens: 3500, avgOutputTokens: 300, taskType: "chat", quality: "good_enough",
      repeatedPrefixPct: 60, batchablePct: 0, inferred: ["avgInputTokens"],
    },
  ],
};

function reply(content: unknown, ok = true) {
  return vi.fn(async () =>
    new Response(
      JSON.stringify({
        choices: [{ message: { content: typeof content === "string" ? content : JSON.stringify(content) } }],
        usage: { prompt_tokens: 900, completion_tokens: 200 },
      }),
      { status: ok ? 200 : 500 },
    ),
  ) as unknown as typeof fetch;
}

const base = () => ({ ledger: new MemoryLedger(), apiKey: "test-key" });

describe("intake fallback", () => {
  it("returns validated lines on a good response", async () => {
    const r = await runIntake("40k chats a month", { ...base(), fetchImpl: reply(goodBody) });
    expect(r.ok).toBe(true);
  });

  it("accepts JSON wrapped in a markdown fence", async () => {
    const fenced = "```json\n" + JSON.stringify(goodBody) + "\n```";
    const r = await runIntake("40k chats a month", { ...base(), fetchImpl: reply(fenced) });
    expect(r.ok).toBe(true);
  });

  it("falls back when the model returns text that is not JSON", async () => {
    const r = await runIntake("40k chats", { ...base(), fetchImpl: reply("Sure! Here you go") });
    expect(r).toMatchObject({ ok: false, reason: "invalid" });
  });

  it("falls back when JSON is valid but fails the schema", async () => {
    const bad = { ...goodBody, lines: [{ ...goodBody.lines[0], modelId: "made-up-model" }] };
    const r = await runIntake("40k chats", { ...base(), fetchImpl: reply(bad) });
    expect(r).toMatchObject({ ok: false, reason: "invalid" });
  });

  it("falls back on an upstream error and on a timeout", async () => {
    const down = await runIntake("40k chats", { ...base(), fetchImpl: reply({}, false) });
    expect(down).toMatchObject({ ok: false, reason: "upstream" });
    const slow = vi.fn(async () => {
      throw Object.assign(new Error("slow"), { name: "TimeoutError" });
    }) as unknown as typeof fetch;
    const timeout = await runIntake("40k chats", { ...base(), fetchImpl: slow });
    expect(timeout).toMatchObject({ ok: false, reason: "timeout" });
  });

  it("works with AI off: no key means a clear message, no network call", async () => {
    const f = reply(goodBody);
    const r = await runIntake("40k chats", { ledger: new MemoryLedger(), apiKey: "", fetchImpl: f });
    expect(r).toMatchObject({ ok: false, reason: "not_configured" });
    expect(f).not.toHaveBeenCalled();
  });

  it("uses Google's endpoint and a Gemini model when only GEMINI_API_KEY is set", async () => {
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("GEMINI_API_KEY", "gem-test");
    try {
      const f = reply(goodBody);
      const r = await runIntake("40k chats", { ledger: new MemoryLedger(), fetchImpl: f });
      expect(r.ok).toBe(true);
      const [url, init] = (f as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit];
      expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions");
      expect(JSON.parse(init.body as string)).toMatchObject({ model: "gemini-3.6-flash", reasoning_effort: "low" });
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("refuses over-long input before spending anything", async () => {
    const f = reply(goodBody);
    const r = await runIntake("x".repeat(5000), { ...base(), fetchImpl: f });
    expect(r).toMatchObject({ ok: false, reason: "too_long" });
    expect(f).not.toHaveBeenCalled();
  });
});
