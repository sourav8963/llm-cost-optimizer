import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5 py-20">
        <h1 className="text-3xl font-semibold tracking-tight">That report does not exist.</h1>
        <p className="mt-2 text-muted-foreground">The link may be mistyped.</p>
        <Link href="/" className="mt-4 inline-block underline underline-offset-4">
          Run a new check
        </Link>
      </main>
    </>
  );
}
