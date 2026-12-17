import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5">
      <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
        <span aria-hidden className="inline-block size-3 rounded-full bg-chart-1" />
        Burnrate
      </Link>
      <span className="text-sm text-muted-foreground">
        A free tool by <span className="font-medium text-foreground">Meterline</span>
      </span>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-16 w-full max-w-5xl border-t px-5 py-8 text-sm text-muted-foreground">
      <p>
        Burnrate estimates savings from published list prices. Your numbers will differ with real
        traffic, so run your own evals before switching models. Meterline is a fictional company
        created for an assignment.
      </p>
    </footer>
  );
}
