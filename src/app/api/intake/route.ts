import { runIntake } from "@/lib/ai/intake";
import { MAX_DESCRIPTION_CHARS } from "@/lib/ai/prompt";
import { json, limited, readJson } from "@/lib/api";
import { getLedger } from "@/lib/database/ledger";
import { LIMITS } from "@/lib/security/rate-limit";

export async function POST(req: Request) {
  const blocked = limited(req, "intake", LIMITS.intake);
  if (blocked) return blocked;

  const body = (await readJson(req, MAX_DESCRIPTION_CHARS * 4 + 500)) as
    | { description?: unknown }
    | undefined;
  if (!body || typeof body.description !== "string") {
    return json({ ok: false, reason: "invalid", message: "Send a text description." }, 400);
  }

  const outcome = await runIntake(body.description, { ledger: getLedger() });
  if (outcome.ok) {
    return json({
      ok: true,
      notes: outcome.notes,
      lines: outcome.lines.map((l) => ({ ...l.line, inferred: l.inferred })),
    });
  }
  // Every failure is a 200-level "use the manual form" signal except abuse limits.
  const status = outcome.reason === "too_long" || outcome.reason === "empty" ? 400 : 200;
  return json({ ok: false, reason: outcome.reason, message: outcome.message }, status);
}
