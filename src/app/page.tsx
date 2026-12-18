import { SiteFooter, SiteHeader } from "@/components/site-header";
import { WorkloadBuilder } from "@/components/workload/workload-builder";
import { Faq } from "@/components/landing/faq";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5">
        <section className="hero relative mt-6 overflow-hidden rounded-3xl bg-black px-6 py-10 text-white sm:mt-10 sm:px-12 sm:py-16">
          <p className="relative font-mono text-sm font-medium text-brand">Free · no login · about 90 seconds</p>
          <h1 className="relative mt-4 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            Is your LLM bill <span className="text-brand">higher</span> than it needs to be?
          </h1>
          <p className="relative mt-6 max-w-2xl text-lg text-white/80">
            Describe your workload. Get a sourced breakdown of cheaper models, caching, batch and routing savings in about 90 seconds. Free, no login.
          </p>
        </section>
        <div className="h-10" />
        <WorkloadBuilder />
        <Faq />
      </main>
      <SiteFooter />
    </>
  );
}
