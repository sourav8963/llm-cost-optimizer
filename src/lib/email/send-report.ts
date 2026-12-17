import "server-only";

export interface EmailResult {
  sent: boolean;
  reason?: "not_configured" | "provider_error";
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string,
  );
}

export async function sendReportEmail(opts: {
  to: string;
  reportUrl: string;
  annualSavingsLabel: string;
  kind: "report" | "price_alert" | "call";
}): Promise<EmailResult> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { sent: false, reason: "not_configured" };
  const from = process.env.EMAIL_FROM ?? "Meterline <onboarding@resend.dev>";
  const subject =
    opts.kind === "price_alert"
      ? "You're on the Meterline price-drop list"
      : `Your LLM cost report: ${opts.annualSavingsLabel} a year on the table`;
  const url = escapeHtml(opts.reportUrl);
  const html = `<div style="font-family:system-ui,sans-serif;max-width:480px">
<p>Here is your saved report.</p>
<p><a href="${url}" style="font-weight:600">${url}</a></p>
<p style="color:#666;font-size:13px">Prices were checked on the date shown on the report. Meterline is a fictional company created for an assignment.</p>
</div>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [opts.to], subject, html }),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? { sent: true } : { sent: false, reason: "provider_error" };
  } catch {
    return { sent: false, reason: "provider_error" };
  }
}
