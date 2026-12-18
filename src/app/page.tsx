import { SiteFooter, SiteHeader } from "@/components/site-header";
import { WorkloadBuilder } from "@/components/workload/workload-builder";
import { Faq } from "@/components/landing/faq";
import { SampleStatement } from "@/components/landing/sample-statement";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5">
        <section className="grid gap-12 border-b py-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:py-16">
          <div>
            <h1 className="font-display text-5xl leading-[0.98] tracking-tight sm:text-7xl">
              Is your LLM bill <em>higher</em> than it needs to be?
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Tell us what you run. You get a line-by-line estimate of what a cheaper model, caching, batching and
              routing would save, with the price source behind every model.
            </p>
            <p className="mt-4 text-sm text-muted-foreground">Free, no login, about 90 seconds.</p>
          </div>
          <SampleStatement />
        </section>
        <div className="py-12">
          <WorkloadBuilder />
        </div>
        <Faq />
      </main>
      <SiteFooter />
    </>
  );
}
