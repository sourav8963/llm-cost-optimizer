import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-5xl items-baseline justify-between px-5 py-4">
        <Link href="/" className="font-display text-3xl leading-none tracking-tight">
          Burnrate
        </Link>
        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-muted-foreground sm:inline">
            A free tool by <span className="text-foreground">Meterline</span>
          </span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t">
      <div className="mx-auto w-full max-w-5xl px-5 py-8 text-sm leading-relaxed text-muted-foreground">
        <p className="max-w-3xl">
          Burnrate estimates savings from published list prices. Your numbers will differ with real
          traffic, so run your own evals before switching models. Meterline is a fictional company
          created for an assignment.
        </p>
      </div>
    </footer>
  );
}
