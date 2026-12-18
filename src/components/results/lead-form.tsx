"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldShell, SelectField } from "@/components/workload/fields";
import type { Verdict } from "@/lib/calculator/types";

type Kind = "report" | "price_alert" | "call";

const BANDS = [
  { value: "", label: "Prefer not to say" },
  { value: "<1k", label: "Under $1k" },
  { value: "1k-10k", label: "$1k to $10k" },
  { value: "10k-50k", label: "$10k to $50k" },
  { value: "50k+", label: "$50k+" },
];

export function LeadForm({ reportId, verdict }: { reportId: string; verdict: Verdict }) {
  const efficient = verdict === "efficient";
  const wantsCall = verdict === "meterline";
  const defaultKind: Kind = efficient ? "price_alert" : "report";
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [band, setBand] = useState("");
  const [trap, setTrap] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ emailSent: boolean; kind: Kind } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const kind: Kind = submitter?.value === "call" ? "call" : defaultKind;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company: company || undefined,
          role: role || undefined,
          spendBand: band || undefined,
          reportId,
          kind,
          website: trap,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; emailSent?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setError(data.message ?? "Something went wrong. Try again.");
        return;
      }
      setDone({ emailSent: Boolean(data.emailSent), kind });
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div role="status" className="flex items-start gap-3 surface rounded-2xl border bg-card p-5">
        <CheckCircle2 className="mt-0.5 size-5 text-chart-2" />
        <div>
          <p className="font-medium">
            {done.kind === "call"
              ? "Got it. Someone from Meterline will reach out."
              : done.kind === "price_alert"
                ? "You are on the list."
                : "Saved."}
          </p>
          <p className="text-sm text-muted-foreground">
            {done.emailSent
              ? "Check your inbox for the link to this report."
              : "We could not send the email just now, but your details are saved. Bookmark this page to keep the report."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="relative surface rounded-2xl border bg-card p-5 shadow-xs">
      <h2 className="text-lg font-semibold tracking-tight">
        {efficient ? "Tell me when prices drop for my stack" : "Save this report"}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {efficient
          ? "We will email you if a provider price change makes a switch worth it. No spam."
          : "We email you the link. Your email never appears on the public share page."}
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <EmailField value={email} onChange={setEmail} />
        <FieldShell label="Company (optional)" htmlFor="lead-company">
          <Input id="lead-company" autoComplete="organization" maxLength={120} value={company} onChange={(e) => setCompany(e.target.value)} />
        </FieldShell>
        <FieldShell label="Role (optional)" htmlFor="lead-role">
          <Input id="lead-role" autoComplete="organization-title" maxLength={80} value={role} onChange={(e) => setRole(e.target.value)} />
        </FieldShell>
        <SelectField label="Monthly LLM spend (optional)" value={band} options={BANDS} onChange={setBand} />
      </div>
      {/* Honeypot: hidden from people and screen readers, bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />}
          {efficient ? "Notify me" : "Email me this report"}
        </Button>
        {wantsCall && (
          <Button type="submit" variant="outline" disabled={busy} value="call">
            Email me and book a call
          </Button>
        )}
      </div>
      <div aria-live="polite">{error && <p className="mt-3 text-sm text-destructive">{error}</p>}</div>
    </form>
  );
}

function EmailField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <FieldShell label="Email" htmlFor="lead-email">
      <Input
        id="lead-email"
        type="email"
        required
        autoComplete="email"
        maxLength={254}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </FieldShell>
  );
}
