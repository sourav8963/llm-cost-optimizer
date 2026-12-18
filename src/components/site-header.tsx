import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="bg-black text-white">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-2 font-mono text-base font-semibold tracking-tight">
          <span aria-hidden className="text-brand">&gt;</span>
          Burnrate
          <span aria-hidden className="inline-block h-4 w-2 animate-pulse bg-brand motion-reduce:animate-none" />
        </Link>
        <span className="text-sm text-white/75">
          A free tool by <span className="font-medium text-white">Meterline</span>
        </span>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-black text-white/75">
      <div className="mx-auto w-full max-w-5xl px-5 py-8 text-sm">
        <p>
          Burnrate estimates savings from published list prices. Your numbers will differ with real
          traffic, so run your own evals before switching models. Meterline is a fictional company
          created for an assignment.
        </p>
      </div>
    </footer>
  );
}
