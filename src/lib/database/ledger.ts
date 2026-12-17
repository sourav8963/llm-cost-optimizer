import "server-only";
import { MemoryLedger, type SpendLedger } from "@/lib/security/spend-guard";
import { hasDatabase, supabaseAdmin } from "./supabase-admin";

class SupabaseLedger implements SpendLedger {
  async add(day: string, amount: number): Promise<number> {
    const { data, error } = await supabaseAdmin().rpc("add_llm_spend", {
      p_day: day,
      p_amount: amount,
    });
    if (error) throw new Error(`spend ledger failed: ${error.message}`);
    return Number(data);
  }
}

const g = globalThis as unknown as { __burnrateLedger?: MemoryLedger };
const memory = (g.__burnrateLedger ??= new MemoryLedger());

export function getLedger(): SpendLedger {
  return hasDatabase() ? new SupabaseLedger() : memory;
}
