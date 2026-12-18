import { getModel } from "@/lib/pricing/models";
import {
  reserveSpend,
  settleSpend,
  worstCaseCostUsd,
  type SpendLedger,
} from "@/lib/security/spend-guard";
import { parseIntake, type IntakeLine } from "@/lib/validation/intake";
import {
  buildUserMessage,
  INTAKE_JSON_SCHEMA,
  INTAKE_SYSTEM_PROMPT,
  MAX_DESCRIPTION_CHARS,
  MAX_OUTPUT_TOKENS,
} from "./prompt";

export type IntakeFailure =
  | "too_long"
  | "empty"
  | "not_configured"
  | "daily_cap"
  | "timeout"
  | "upstream"
  | "invalid";

export type IntakeOutcome =
  | { ok: true; lines: IntakeLine[]; notes: string }
  | { ok: false; reason: IntakeFailure; message: string };

const MESSAGES: Record<IntakeFailure, string> = {
  too_long: `That description is longer than ${MAX_DESCRIPTION_CHARS} characters. Shorten it or use the form below.`,
  empty: "Describe your workload first, or use the form below.",
  not_configured: "AI intake is switched off right now. Use the form below: it works the same.",
  daily_cap: "AI intake hit its daily budget. Use the form below, or try again tomorrow.",
  timeout: "AI intake took too long. Use the form below.",
  upstream: "AI intake is unavailable right now. Use the form below.",
  invalid: "We could not read a reliable workload from that text. Use the form below.",
};

export interface IntakeDeps {
  ledger: SpendLedger;
  fetchImpl?: typeof fetch;
  apiKey?: string;
  baseUrl?: string;
  model?: string;
  timeoutMs?: number;
  dailyCapUsd?: number;
}

const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai";

/** Some providers wrap JSON in a markdown fence or add a sentence around it. */
function extractJson(content: string): string {
  const t = content.trim();
  if (t.startsWith("{")) return t;
  const a = t.indexOf("{");
  const b = t.lastIndexOf("}");
  return a >= 0 && b > a ? t.slice(a, b + 1) : t;
}

function fail(reason: IntakeFailure): IntakeOutcome {
  return { ok: false, reason, message: MESSAGES[reason] };
}

export async function runIntake(description: string, deps: IntakeDeps): Promise<IntakeOutcome> {
  const text = description.trim();
  if (!text) return fail("empty");
  if (text.length > MAX_DESCRIPTION_CHARS) return fail("too_long");

  // Any OpenAI-compatible provider works. A bare GEMINI_API_KEY selects Google's compatible
  // endpoint and a Gemini model, so one variable is enough to turn intake on.
  const geminiOnly = !deps.apiKey && !process.env.OPENAI_API_KEY && Boolean(process.env.GEMINI_API_KEY);
  const apiKey = deps.apiKey || process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) return fail("not_configured");

  const modelName =
    deps.model ?? process.env.INTAKE_MODEL ?? (geminiOnly ? "gemini-3.6-flash" : "gpt-6-luna");
  const base = (
    deps.baseUrl ??
    process.env.OPENAI_BASE_URL ??
    (geminiOnly ? GEMINI_BASE_URL : "https://api.openai.com/v1")
  ).replace(/\/$/, "");
  const isGemini = base.includes("generativelanguage.googleapis.com");
  // Gemini counts its hidden thinking tokens against the output limit, so it needs more headroom
  // or the JSON gets cut off mid-object. The cap below still reserves the worst case.
  const outputBudget = isGemini ? MAX_OUTPUT_TOKENS * 3 : MAX_OUTPUT_TOKENS;
  const priced = getModel(modelName);
  // Unknown model: assume expensive so the cap still protects us.
  const inPrice = priced?.inputPerM ?? 5;
  const outPrice = priced?.outputPerM ?? 25;
  const approxInputTokens = Math.ceil((INTAKE_SYSTEM_PROMPT.length + text.length) / 3);
  const worst = worstCaseCostUsd(approxInputTokens, outputBudget, inPrice, outPrice);

  const reservation = await reserveSpend(deps.ledger, worst, deps.dailyCapUsd);
  if (!reservation.ok) return fail("daily_cap");

  const doFetch = deps.fetchImpl ?? fetch;
  try {
    const res = await doFetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: modelName,
        max_completion_tokens: outputBudget,
        // Gemini 3 "thinks" by default and thinking tokens would eat the small output budget.
        ...(isGemini ? { reasoning_effort: "low" } : {}),
        response_format: { type: "json_schema", json_schema: INTAKE_JSON_SCHEMA },
        messages: [
          { role: "system", content: INTAKE_SYSTEM_PROMPT },
          { role: "user", content: buildUserMessage(text) },
        ],
      }),
      signal: AbortSignal.timeout(deps.timeoutMs ?? 15_000),
    });
    if (!res.ok) {
      // Provider error bodies describe the request (bad model, quota), never our key.
      console.error("[intake] provider returned", res.status, (await res.text().catch(() => "")).slice(0, 300));
      return fail("upstream");
    }
    const body = (await res.json()) as {
      choices?: Array<{ message?: { content?: string | null }; finish_reason?: string | null }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };

    if (body.usage) {
      const actual =
        ((body.usage.prompt_tokens ?? 0) * inPrice + (body.usage.completion_tokens ?? 0) * outPrice) /
        1_000_000;
      await settleSpend(deps.ledger, reservation.reserved, actual);
    }

    const content = body.choices?.[0]?.message?.content;
    if (!content) {
      console.error("[intake] empty content from provider");
      return fail("invalid");
    }
    let json: unknown;
    try {
      json = JSON.parse(extractJson(content));
    } catch {
      console.error(
        "[intake] provider returned non-JSON, length",
        content.length,
        "finish_reason",
        body.choices?.[0]?.finish_reason,
        "start:",
        content.slice(0, 60).replace(/\s+/g, " "),
      );
      return fail("invalid");
    }
    const parsed = parseIntake(json);
    if (!parsed.ok) {
      console.error("[intake] response failed validation");
      return fail("invalid");
    }
    return { ok: true, lines: parsed.lines, notes: parsed.notes };
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    console.error("[intake] request failed:", name, err instanceof Error ? err.message : "");
    return fail(name === "TimeoutError" || name === "AbortError" ? "timeout" : "upstream");
  }
}
