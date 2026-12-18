import { hasDatabase, supabaseAdmin } from "@/lib/database/supabase-admin";

// Temporary deploy diagnostic. Reports only whether config exists and the database's own
// error text for a trivial read. It never returns keys or URLs. Delete once storage works.
export const dynamic = "force-dynamic";

export async function GET() {
  const env = {
    NEXT_PUBLIC_SUPABASE_URL: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    SUPABASE_SERVICE_ROLE_KEY: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    OPENAI_API_KEY: Boolean(process.env.OPENAI_API_KEY),
    GEMINI_API_KEY: Boolean(process.env.GEMINI_API_KEY),
    RESEND_API_KEY: Boolean(process.env.RESEND_API_KEY),
  };
  if (!hasDatabase()) {
    return Response.json({ env, database: "not_configured" });
  }
  const tables: Record<string, string> = {};
  for (const t of ["reports", "leads", "llm_spend"]) {
    try {
      const { error } = await supabaseAdmin().from(t).select("*", { head: true, count: "exact" });
      tables[t] = error ? `error: ${error.message}` : "ok";
    } catch (e) {
      tables[t] = `threw: ${e instanceof Error ? e.message : String(e)}`;
    }
  }
  return Response.json({ env, database: "configured", tables });
}
