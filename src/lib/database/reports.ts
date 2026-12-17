import "server-only";
import { randomBytes } from "node:crypto";
import type { ReportResult } from "@/lib/calculator/types";
import type { LeadInput, Workload } from "@/lib/validation/workload";
import { hasDatabase, supabaseAdmin } from "./supabase-admin";

export interface StoredReport {
  id: string;
  workload: Workload;
  result: ReportResult;
  createdAt: string;
}

const ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";

export function newReportId(): string {
  const bytes = randomBytes(10);
  let id = "";
  for (const b of bytes) id += ALPHABET[b % ALPHABET.length];
  return id;
}

function memoryStoreAllowed(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.ALLOW_MEMORY_STORE === "true";
}

// Local-dev fallback so the app runs end to end with no Supabase project.
// Pinned to globalThis because Next bundles route handlers and pages separately.
const g = globalThis as unknown as {
  __burnrateReports?: Map<string, StoredReport>;
  __burnrateLeads?: Array<LeadInput & { createdAt: string }>;
};
const memReports = (g.__burnrateReports ??= new Map());
const memLeads = (g.__burnrateLeads ??= []);

export async function saveReport(
  workload: Workload,
  result: ReportResult,
): Promise<string> {
  const id = newReportId();
  const createdAt = new Date().toISOString();
  if (!hasDatabase()) {
    if (!memoryStoreAllowed()) throw new Error("Database not configured");
    memReports.set(id, { id, workload, result, createdAt });
    return id;
  }
  const { error } = await supabaseAdmin().from("reports").insert({
    id,
    workload,
    result,
    annual_savings: result.totals.totalSavingsAnnual,
  });
  if (error) throw new Error(`saveReport failed: ${error.message}`);
  return id;
}

export async function getReport(id: string): Promise<StoredReport | null> {
  if (!/^[a-z0-9]{10}$/.test(id)) return null;
  if (!hasDatabase()) return memReports.get(id) ?? null;
  const { data, error } = await supabaseAdmin()
    .from("reports")
    .select("id, workload, result, created_at")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return {
    id: data.id,
    workload: data.workload as Workload,
    result: data.result as ReportResult,
    createdAt: data.created_at,
  };
}

export async function saveLead(lead: LeadInput): Promise<void> {
  if (!hasDatabase()) {
    if (!memoryStoreAllowed()) throw new Error("Database not configured");
    memLeads.push({ ...lead, createdAt: new Date().toISOString() });
    return;
  }
  const { error } = await supabaseAdmin().from("leads").insert({
    report_id: lead.reportId,
    email: lead.email,
    company: lead.company ?? null,
    role: lead.role ?? null,
    spend_band: lead.spendBand ?? null,
    kind: lead.kind,
  });
  if (error) throw new Error(`saveLead failed: ${error.message}`);
}
