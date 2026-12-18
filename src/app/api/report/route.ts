import { analyseWorkload } from "@/lib/calculator/engine";
import { json, limited, readJson } from "@/lib/api";
import { saveReport } from "@/lib/database/reports";
import { LIMITS } from "@/lib/security/rate-limit";
import { workloadSchema } from "@/lib/validation/workload";

export async function POST(req: Request) {
  const blocked = limited(req, "report", LIMITS.report);
  if (blocked) return blocked;

  const body = await readJson(req, 40_000);
  const parsed = workloadSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return json(
      { error: "invalid", message: `${issue.path.join(".") || "workload"}: ${issue.message}` },
      400,
    );
  }
  // The result is recomputed server-side: never trust numbers posted by the client.
  const result = analyseWorkload(parsed.data);
  try {
    const id = await saveReport(parsed.data, result);
    return json({ id });
  } catch (err) {
    // Server log only: the cause (missing env, missing table, bad key) must not reach the client.
    console.error("[api/report] storage failure:", err instanceof Error ? err.message : err);
    return json({ error: "storage", message: "Could not save the report. Try again." }, 500);
  }
}
