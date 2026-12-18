import Link from "next/link";
import { FOOTER_NAV } from "./navigation";

/** Footer with secondary routes from UI_SPEC.md §1 (about, privacy, terms, developers, staff, sign in). */
export default function SiteFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
        <div>
          <p className="font-display text-lg font-semibold">Action For Disaster</p>
          <p className="mt-1 text-sm text-muted-foreground">See risk. Take action.</p>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Verified disaster information and practical alerts for communities worldwide, starting with Uganda and East Africa.
          </p>
        </div>
        {FOOTER_NAV.map((group) => (
          <nav key={group.heading} aria-label={group.heading}>
            <h2 className="text-sm font-semibold">{group.heading}</h2>
            <ul className="mt-2 space-y-1">
              {group.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
