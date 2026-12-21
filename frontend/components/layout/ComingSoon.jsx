import Link from "next/link";
import { Construction } from "lucide-react";
import PageShell from "./PageShell";

/**
 * Placeholder for a header destination that is not built yet. Keeps the shared header and footer
 * so navigation stays consistent, and offers a way back to the home page map.
 */
export default function ComingSoon({ title, description }) {
  return (
    <PageShell title={title} description={description} width="narrow">
      <section className="flex flex-col items-start gap-3 rounded-[var(--radius-panel)] border border-dashed bg-card p-6">
        <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground" aria-hidden>
          <Construction className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <h2 className="text-base font-semibold">This page is coming soon</h2>
        <p className="text-sm text-muted-foreground">
          We are building it now. Live flood risk is already on the home page map.
        </p>
        <Link
          href="/"
          className="mt-1 inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Go to the home page
        </Link>
      </section>
    </PageShell>
  );
}
