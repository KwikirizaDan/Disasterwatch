import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

/**
 * Standard page frame for content pages: top bar, a titled <main id="main">, footer.
 * `width` is "narrow" for reading pages (line length under 70 characters, DESIGN.md §4),
 * "wide" (default) for most pages, and "full" for map-led pages: at least 80% of the screen.
 */
export default function PageShell({ title, description, actions, width = "wide", children, footer = true }) {
  const max = { narrow: "max-w-3xl", full: "max-w-[max(80vw,72rem)]" }[width] ?? "max-w-6xl";
  return (
    <>
      <SiteHeader />
      <main id="main" className={`mx-auto flex w-full ${max} flex-col gap-6 px-4 pb-8 lg:px-6`}>
        {(title || actions) && (
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-[70ch]">
              {title && <h1 className="font-display text-xl font-semibold tracking-tight">{title}</h1>}
              {description && <p className="mt-2 text-base text-muted-foreground">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
          </header>
        )}
        {children}
      </main>
      {footer && <SiteFooter />}
    </>
  );
}
