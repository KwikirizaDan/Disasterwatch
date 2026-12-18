import Link from "next/link";
import { ArrowUpRight, PanelsTopLeft } from "lucide-react";
import { UI_REFERENCE_SCREENS } from "@/features/ui-reference/screens";

export const metadata = {
  title: "UI references | Action For Disaster",
  description: "Browse the supplied HTML interface references.",
};

export default function UIReferencePage() {
  return (
    <>
      <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 lg:px-6">
        <header className="max-w-2xl">
          <p className="mb-2 flex items-center gap-2 text-sm font-medium text-water">
            <PanelsTopLeft className="h-4 w-4" aria-hidden />
            Interface library
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight">UI references</h1>
          <p className="mt-2 text-muted-foreground">
            Open any supplied screen design. Each is a Next.js JSX page converted from its reference, with its layout and assets.
          </p>
        </header>

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {UI_REFERENCE_SCREENS.map(({ title, slug, description }) => (
            <li key={slug}>
              <Link
                href={`/ui-reference/${slug}`}
                target="_blank"
                rel="noreferrer"
                className="group flex min-h-32 flex-col justify-between rounded-[var(--radius-panel)] border bg-card p-4 shadow-sm transition-colors hover:border-water/50 hover:bg-muted/50"
              >
                <span>
                  <span className="block font-semibold text-foreground">{title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{description}</span>
                </span>
                <span className="mt-4 flex items-center gap-1 text-sm font-medium text-water">
                  Open reference
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
