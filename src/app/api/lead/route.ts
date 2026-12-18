import { json, limited, readJson, appUrl } from "@/lib/api";
import { getReport, saveLead } from "@/lib/database/reports";
import { sendReportEmail } from "@/lib/email/send-report";
import { compactMoney } from "@/lib/format";
import { LIMITS } from "@/lib/security/rate-limit";
import { leadSchema } from "@/lib/validation/workload";

export async function POST(req: Request) {
  const blocked = limited(req, "lead", LIMITS.lead);
  if (blocked) return blocked;

  const body = await readJson(req, 4_000);
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return json({ error: "invalid", message: "Check the email address and try again." }, 400);
  }
  const lead = parsed.data;
  // A filled honeypot gets a normal-looking answer so bots learn nothing.
  if (lead.website) return json({ ok: true, emailSent: false });

  const report = await getReport(lead.reportId);
  if (!report) return json({ error: "not_found", message: "That report no longer exists." }, 404);

  try {
    await saveLead(lead);
  } catch (err) {
    console.error("[api/lead] storage failure:", err instanceof Error ? err.message : err);
    return json({ error: "storage", message: "Could not save your details. Try again." }, 500);
  }

  const email = await sendReportEmail({
    to: lead.email,
    reportUrl: `${appUrl(req)}/r/${report.id}`,
    annualSavingsLabel: compactMoney(report.result.totals.totalSavingsAnnual),
    kind: lead.kind,
  });
  return json({ ok: true, emailSent: email.sent });
}
