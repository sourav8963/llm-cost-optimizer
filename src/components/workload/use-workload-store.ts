"use client";

import { useSyncExternalStore } from "react";
import { newLine } from "@/lib/ai/defaults";
import type { WorkloadLine } from "@/lib/validation/workload";

export interface BuilderState {
  description: string;
  lines: WorkloadLine[];
  /** Field names per line that came from the AI rather than the user. */
  inferred: string[][];
  /** Shown after an AI extraction until the user dismisses it. */
  reviewing: boolean;
}

const KEY = "burnrate:workload:v1";
const SERVER_STATE: BuilderState = {
  description: "",
  lines: [newLine()],
  inferred: [[]],
  reviewing: false,
};

let current: BuilderState | null = null;
const listeners = new Set<() => void>();

function load(): BuilderState {
  if (current) return current;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BuilderState;
      if (Array.isArray(parsed.lines) && parsed.lines.length > 0) {
        current = {
          ...SERVER_STATE,
          ...parsed,
          inferred: parsed.lines.map((_, i) => parsed.inferred?.[i] ?? []),
        };
        return current;
      }
    }
  } catch {
    // Corrupt or blocked storage: start fresh.
  }
  current = SERVER_STATE;
  return current;
}

export function setBuilderState(next: BuilderState): void {
  current = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or quota: the form still works, it just will not survive a reload.
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useWorkloadStore(): [BuilderState, (s: BuilderState) => void] {
  const state = useSyncExternalStore(subscribe, load, () => SERVER_STATE);
  return [state, setBuilderState];
}
