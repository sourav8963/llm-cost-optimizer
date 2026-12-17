import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LeverChart } from "@/components/charts/lever-chart";
import { Headline } from "@/components/results/headline";
import { LeadForm } from "@/components/results/lead-form";
import { LineCard } from "@/components/results/line-card";
import { ShareBar } from "@/components/results/share-bar";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import { ASSUMPTIONS } from "@/lib/calculator/assumptions";
import { getReport } from "@/lib/database/reports";
import { compactMoney, money } from "@/lib/format";
import { cn } from "@/lib/utils";

const siteUrl = () => (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

export async function generateMetadata({ params }: PageProps<"/r/[id]">): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) return { title: "Report not found", robots: { index: false } };
  const t = report.result.totals;
  const efficient = report.result.verdict === "efficient";
  const title = efficient
    ? "This LLM setup is already efficient"
    : `${compactMoney(t.totalSavingsAnnual)}/year in LLM savings found`;
  const description = efficient
    ? "Burnrate checked the workload and found no meaningful savings."
    : `From ${money(t.currentMonthly)}/mo down to ${money(t.withCommitMonthly)}/mo. Check your own LLM bill free.`;
  return {
    title,
    description,
    alternates: { canonical: `${siteUrl()}/r/${id}` },
    openGraph: { title, description, url: `${siteUrl()}/r/${id}`, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ReportPage({ params }: PageProps<"/r/[id]">) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) notFound();
  const { result, workload } = report;
  const t = result.totals;
  const url = `${siteUrl()}/r/${id}`;

  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-5">
        <section>
          <p className="text-sm text-muted-foreground">
            Prices checked {result.pricingCheckedOn} · {result.lines.length} workload{result.lines.length > 1 ? "s" : ""}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            {result.verdict === "efficient" ? "You are already close to efficient." : "Here is where your LLM money goes."}
          </h1>
        </section>

        <Headline result={result} />

        {result.verdict === "meterline" && (
          <section className="rounded-2xl border-2 border-chart-1 bg-card p-6">
            <h2 className="text-xl font-semibold tracking-tight">
              {money(t.totalSavingsMonthly)} a month is worth a conversation
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              The levers above you can pull yourself. Meterline adds committed-capacity pricing at a flat 20% off list and a
              gateway that routes each request to the cheapest model that can handle it, so you capture the savings without
              rewriting your integration.
            </p>
            <a href="#save" className={cn(buttonVariants({ size: "lg" }), "mt-4 h-10 px-5")}>
              Talk to Meterline
            </a>
          </section>
        )}

        {result.verdict === "efficient" && (
          <section className="rounded-2xl border bg-secondary p-6">
            <h2 className="text-lg font-semibold tracking-tight">We are not going to invent savings.</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Your setup is under {money(ASSUMPTIONS.efficientBelowUsd)} a month from optimal by our numbers, or within{" "}
              {Math.round(ASSUMPTIONS.efficientBelowPct * 100)}% of your spend. Prices change often, so the useful thing to do is
              get told when a drop would change the answer.
            </p>
          </section>
        )}

        <section aria-labelledby="levers-h">
          <h2 id="levers-h" className="text-xl font-semibold tracking-tight">
            Where the savings come from
          </h2>
          <p className="mb-4 mt-1 text-sm text-muted-foreground">
            Applied in this order so nothing is counted twice: each lever is priced on the setup the previous one left you with.
          </p>
          <div className="rounded-2xl border bg-card p-5">
            <LeverChart totals={t.leverTotals} />
          </div>
        </section>

        <section aria-labelledby="lines-h" className="flex flex-col gap-4">
          <h2 id="lines-h" className="text-xl font-semibold tracking-tight">
            Line by line
          </h2>
          {result.lines.map((l) => (
            <LineCard key={l.index} line={l} input={workload.lines[l.index]} />
          ))}
        </section>

        <section id="save" aria-labelledby="save-h" className="scroll-mt-6">
          <h2 id="save-h" className="sr-only">
            Save this report
          </h2>
          <LeadForm reportId={id} verdict={result.verdict} />
        </section>

        <section aria-labelledby="share-h" className="flex flex-col gap-3">
          <h2 id="share-h" className="text-lg font-semibold tracking-tight">
            Share it
          </h2>
          <p className="text-sm text-muted-foreground">
            The public link shows models, volumes and savings. Emails and company names are never on it.
          </p>
          <ShareBar
            url={url}
            text={
              result.verdict === "efficient"
                ? "Checked my LLM setup with Burnrate: already efficient."
                : `Burnrate found ${compactMoney(t.totalSavingsAnnual)}/year of savings in my LLM bill.`
            }
          />
          <Link href="/" className="text-sm underline underline-offset-4">
            Run your own
          </Link>
        </section>

        <section aria-labelledby="how-h" className="text-sm text-muted-foreground">
          <h2 id="how-h" className="text-base font-semibold text-foreground">
            How this was calculated
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Prices are published list prices; the dates checked and URLs are in the repo&apos;s PRICING_SOURCES.md.</li>
            <li>Today&apos;s cost assumes no caching or batching unless you said you use them.</li>
            <li>Order: cheaper model, then routing easy requests to a small model, then caching, then batch, then the 20% commit.</li>
            <li>Cache hit rates of 25-90% depend on your traffic. Routing assumes 10-40% of requests are easy, by task type.</li>
            <li>Quality tiers are in MODEL_TIERS.md. Always run your own evals before switching.</li>
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
