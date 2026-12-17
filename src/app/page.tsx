import { SiteFooter, SiteHeader } from "@/components/site-header";
import { WorkloadBuilder } from "@/components/workload/workload-builder";
import { Faq } from "@/components/landing/faq";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5">
        <section className="pb-10 pt-6 sm:pt-14">
          <p className="text-sm font-medium text-chart-1">Free · no login · about 90 seconds</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            Is your LLM bill higher than it needs to be?
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            Describe your workload. Get a sourced breakdown of cheaper models, caching, batch and routing savings in about 90 seconds. Free, no login.
          </p>
        </section>
        <WorkloadBuilder />
        <Faq />
      </main>
      <SiteFooter />
    </>
  );
}
