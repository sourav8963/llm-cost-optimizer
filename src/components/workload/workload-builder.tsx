"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Plus, Sparkles, TriangleAlert } from "lucide-react";
import { newLine } from "@/lib/ai/defaults";
import { MAX_DESCRIPTION_CHARS } from "@/lib/ai/prompt";
import { LIMITS, workloadSchema, type WorkloadLine } from "@/lib/validation/workload";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LineEditor } from "./line-editor";
import { useWorkloadStore } from "./use-workload-store";

const EXAMPLE =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

type IntakeResponse =
  | { ok: true; notes: string; lines: Array<WorkloadLine & { inferred: string[] }> }
  | { ok: false; message: string };

export function WorkloadBuilder() {
  const router = useRouter();
  const [state, setState] = useWorkloadStore();
  const [intakeBusy, setIntakeBusy] = useState(false);
  const [intakeMsg, setIntakeMsg] = useState<{ tone: "info" | "warn"; text: string } | null>(null);
  const [calcBusy, setCalcBusy] = useState(false);
  const [calcError, setCalcError] = useState<string | null>(null);

  async function runIntake() {
    setIntakeBusy(true);
    setIntakeMsg(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: state.description }),
      });
      if (res.status === 429) {
        setIntakeMsg({ tone: "warn", text: "You have used the AI helper a lot this hour. The form below works without it." });
        return;
      }
      const data = (await res.json()) as IntakeResponse;
      if (!data.ok) {
        setIntakeMsg({ tone: "warn", text: data.message });
        return;
      }
      setState({
        ...state,
        lines: data.lines.map((l) => {
          const line: WorkloadLine & { inferred?: string[] } = { ...l };
          delete line.inferred;
          return line;
        }),
        inferred: data.lines.map((l) => l.inferred),
        reviewing: true,
      });
      setIntakeMsg({
        tone: "info",
        text: data.notes || "Check each line below. Fields marked “estimated by AI” are guesses: fix anything that is off.",
      });
    } catch {
      setIntakeMsg({ tone: "warn", text: "Could not reach AI intake. Use the form below." });
    } finally {
      setIntakeBusy(false);
    }
  }

  function updateLine(i: number, patch: Partial<WorkloadLine>, touched: string[]) {
    setState({
      ...state,
      lines: state.lines.map((l, idx) => (idx === i ? { ...l, ...patch } : l)),
      // Editing a field means the user now owns that value.
      inferred: state.inferred.map((f, idx) => (idx === i ? f.filter((x) => !touched.includes(x)) : f)),
    });
  }

  async function calculate() {
    setCalcError(null);
    const parsed = workloadSchema.safeParse({ lines: state.lines });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setCalcError(`Line ${Number(issue.path[1]) + 1}: ${issue.path.slice(2).join(".")} ${issue.message}`);
      return;
    }
    setCalcBusy(true);
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as { id?: string; message?: string };
      if (!res.ok || !data.id) {
        setCalcError(data.message ?? "Something went wrong. Try again.");
        return;
      }
      router.push(`/r/${data.id}`);
    } catch {
      setCalcError("Network error. Try again.");
    } finally {
      setCalcBusy(false);
    }
  }

  const tooLong = state.description.length > MAX_DESCRIPTION_CHARS;

  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="intake-h" className="grid gap-x-10 gap-y-4 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Step 1, optional</p>
          <h2 id="intake-h" className="mt-1 font-display text-3xl leading-tight tracking-tight">
            Describe it in your own words
          </h2>
        </div>
        <div>
        <p className="text-sm text-muted-foreground">
          We turn it into the numbers below. You review everything before any cost is calculated.
        </p>
        <Textarea
          className="mt-3 min-h-28 bg-card"
          aria-label="Describe your LLM workload"
          placeholder={EXAMPLE}
          value={state.description}
          maxLength={MAX_DESCRIPTION_CHARS + 200}
          onChange={(e) => setState({ ...state, description: e.target.value })}
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button type="button" onClick={runIntake} disabled={intakeBusy || !state.description.trim() || tooLong}>
            {intakeBusy ? <Loader2 className="animate-spin" /> : <Sparkles />}
            Fill the form for me
          </Button>
          <button
            type="button"
            className="text-sm underline underline-offset-4"
            onClick={() => setState({ ...state, description: EXAMPLE })}
          >
            Use an example
          </button>
          <span className={`ml-auto text-xs num ${tooLong ? "text-destructive" : "text-muted-foreground"}`}>
            {state.description.length}/{MAX_DESCRIPTION_CHARS}
          </span>
        </div>
        <div aria-live="polite">
          {intakeMsg && (
            <p
              className={`mt-3 flex items-start gap-2 rounded-lg px-3 py-2 text-sm ${
                intakeMsg.tone === "warn" ? "bg-destructive/10 text-destructive" : "bg-secondary"
              }`}
            >
              {intakeMsg.tone === "warn" && <TriangleAlert className="mt-0.5 size-4 shrink-0" />}
              {intakeMsg.text}
            </p>
          )}
        </div>
        </div>
      </section>

      <section aria-labelledby="lines-h" className="flex flex-col gap-4 border-t pt-10">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Step 2</p>
            <h2 id="lines-h" className="mt-1 font-display text-3xl leading-tight tracking-tight">
              Your workload
            </h2>
          </div>
          {state.reviewing && <span className="text-sm text-muted-foreground">Review before calculating</span>}
        </div>
        {state.lines.map((line, i) => (
          <LineEditor
            key={i}
            index={i}
            line={line}
            inferred={state.inferred[i] ?? []}
            canRemove={state.lines.length > 1}
            onChange={(patch, touched) => updateLine(i, patch, touched)}
            onRemove={() =>
              setState({
                ...state,
                lines: state.lines.filter((_, idx) => idx !== i),
                inferred: state.inferred.filter((_, idx) => idx !== i),
              })
            }
          />
        ))}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={state.lines.length >= LIMITS.maxLines}
            onClick={() => setState({ ...state, lines: [...state.lines, newLine()], inferred: [...state.inferred, []] })}
          >
            <Plus /> Add another workload
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setState({ description: "", lines: [newLine()], inferred: [[]], reviewing: false })}
          >
            Reset
          </Button>
        </div>
      </section>

      <div className="flex flex-col gap-3 border-t pt-10">
        <Button type="button" size="lg" className="h-12 w-full text-base sm:w-auto sm:self-start sm:px-8" onClick={calculate} disabled={calcBusy}>
          {calcBusy && <Loader2 className="animate-spin" />}
          Calculate my savings
        </Button>
        <div aria-live="polite">{calcError && <p className="text-sm text-destructive">{calcError}</p>}</div>
        <p className="text-xs text-muted-foreground">
          We only ask for your email after you have seen the results.
        </p>
      </div>
    </div>
  );
}
