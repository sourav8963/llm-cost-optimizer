"use client";

import { Trash2 } from "lucide-react";
import { useId } from "react";
import {
  PROVIDER_LABELS,
  PROVIDERS,
  modelsForProvider,
  type Provider,
} from "@/lib/pricing/models";
import {
  QUALITY_LABELS,
  QUALITY_LEVELS,
  TASK_LABELS,
  TASK_TYPES,
  type TaskType,
} from "@/lib/pricing/tiers";
import type { WorkloadLine } from "@/lib/validation/workload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldShell, NumberField, SelectField } from "./fields";

export function LineEditor({
  index,
  line,
  inferred,
  canRemove,
  onChange,
  onRemove,
}: {
  index: number;
  line: WorkloadLine;
  inferred: string[];
  canRemove: boolean;
  onChange: (patch: Partial<WorkloadLine>, touched: string[]) => void;
  onRemove: () => void;
}) {
  const labelId = useId();
  const was = (f: string) => inferred.includes(f);
  const models = modelsForProvider(line.provider as Provider);

  return (
    <fieldset className="surface rounded-2xl border bg-card p-5 shadow-xs">
      <legend className="sr-only">Workload line {index + 1}</legend>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div className="flex-1">
          <FieldShell label={`Line ${index + 1} name (optional)`} htmlFor={labelId}>
            <Input
              id={labelId}
              maxLength={80}
              placeholder="e.g. Support chatbot"
              value={line.label}
              onChange={(e) => onChange({ label: e.target.value }, [])}
            />
          </FieldShell>
        </div>
        {canRemove && (
          <Button type="button" variant="ghost" size="icon" onClick={onRemove} aria-label={`Remove line ${index + 1}`}>
            <Trash2 />
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SelectField
          label="Provider"
          value={line.provider as Provider}
          inferred={was("provider")}
          options={PROVIDERS.map((p) => ({ value: p, label: PROVIDER_LABELS[p] }))}
          onChange={(p) => {
            const first = modelsForProvider(p).find((m) => m.class === "mid") ?? modelsForProvider(p)[0];
            onChange({ provider: p, modelId: first.id }, ["provider", "modelId"]);
          }}
        />
        <SelectField
          label="Model you use today"
          value={line.modelId}
          inferred={was("modelId")}
          options={models.map((m) => ({ value: m.id, label: m.name }))}
          onChange={(modelId) => onChange({ modelId }, ["modelId"])}
        />
        <SelectField
          label="Task type"
          value={line.taskType as TaskType}
          inferred={was("taskType")}
          options={TASK_TYPES.map((t) => ({ value: t, label: TASK_LABELS[t] }))}
          onChange={(taskType) => onChange({ taskType }, ["taskType"])}
        />
        <NumberField
          label="Requests per month"
          value={line.requestsPerMonth}
          min={1}
          inferred={was("requestsPerMonth")}
          onChange={(n) => onChange({ requestsPerMonth: Math.round(n) }, ["requestsPerMonth"])}
        />
        <NumberField
          label="Avg input tokens"
          value={line.avgInputTokens}
          min={1}
          inferred={was("avgInputTokens")}
          suffix="tok"
          hint="Roughly 750 words is 1,000 tokens."
          onChange={(n) => onChange({ avgInputTokens: Math.round(n) }, ["avgInputTokens"])}
        />
        <NumberField
          label="Avg output tokens"
          value={line.avgOutputTokens}
          min={0}
          inferred={was("avgOutputTokens")}
          suffix="tok"
          onChange={(n) => onChange({ avgOutputTokens: Math.round(n) }, ["avgOutputTokens"])}
        />
        <SelectField
          label="Quality requirement"
          value={line.quality}
          inferred={was("quality")}
          options={QUALITY_LEVELS.map((q) => ({ value: q, label: QUALITY_LABELS[q] }))}
          onChange={(quality) => onChange({ quality }, ["quality"])}
        />
        <NumberField
          label="Repeated prefix"
          value={line.repeatedPrefixPct}
          min={0}
          max={100}
          suffix="%"
          inferred={was("repeatedPrefixPct")}
          hint="Share of input that is the same system prompt or context every time."
          onChange={(n) => onChange({ repeatedPrefixPct: Math.min(100, n) }, ["repeatedPrefixPct"])}
        />
        <NumberField
          label="Can wait 24 hours"
          value={line.batchablePct}
          min={0}
          max={100}
          suffix="%"
          inferred={was("batchablePct")}
          hint="Share of requests that are not user-facing in real time."
          onChange={(n) => onChange({ batchablePct: Math.min(100, n) }, ["batchablePct"])}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            className="size-4 accent-[var(--chart-1)]"
            checked={line.alreadyCaching}
            onChange={(e) => onChange({ alreadyCaching: e.target.checked }, [])}
          />
          I already use prompt caching here
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            className="size-4 accent-[var(--chart-1)]"
            checked={line.alreadyBatching}
            onChange={(e) => onChange({ alreadyBatching: e.target.checked }, [])}
          />
          I already use the batch API here
        </label>
      </div>
    </fieldset>
  );
}
