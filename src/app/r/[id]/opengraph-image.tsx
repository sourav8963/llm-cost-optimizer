import { getReport } from "@/lib/database/reports";
import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "LLM cost savings report";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(id);
  return renderOg(report?.result ?? null);
}
