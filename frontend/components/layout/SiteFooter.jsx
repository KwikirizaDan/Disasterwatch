import Link from "next/link";
import { ArrowRight, Phone, ShieldCheck } from "lucide-react";
import { LogoMark } from "./Logo";
import { FOOTER_NAV } from "./navigation";

const LINK =
  "inline-flex min-h-9 items-center text-sm text-footer-muted transition-colors hover:text-footer-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-footer-foreground";

function LinkColumn({ heading, links }) {
  return (
    <nav aria-label={heading}>
      <h2 className="text-sm font-semibold text-footer-foreground">{heading}</h2>
      <ul className="mt-3 flex flex-col">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={LINK}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * The centre card: it rises above the band on wide screens, with angled shoulders where the band
 * steps up to meet it (AFD-reference-images/footer.jpg). Alerts need an account for now, so the
 * call to action is to create one; reporting needs none.
 */
function SignUpCard() {
  return (
    <div className="relative lg:-mt-14 lg:self-stretch">
      {/* The band's raised shoulders either side of the card (decorative). */}
      <span
        aria-hidden
        className="absolute -inset-x-4 -top-0 hidden h-14 bg-footer [clip-path:polygon(1rem_0,calc(100%-1rem)_0,100%_100%,0_100%)] lg:block"
      />
      <div className="relative flex h-full flex-col items-center rounded-md bg-footer-card px-6 py-8 text-center text-footer-card-foreground lg:rounded-t-md lg:pb-10">
        <div className="flex items-center gap-2.5">
          <LogoMark className="size-10" />
          <div className="text-left leading-tight">
            <p className="font-display text-lg font-semibold tracking-tight">Action For Disaster</p>
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase opacity-80">See risk. Take action.</p>
          </div>
        </div>
        <h2 className="mt-6 font-display text-2xl font-semibold tracking-tight">Get alerts for your area</h2>
        <p className="mt-2 max-w-sm text-sm opacity-85">
          Free alerts when a verified event is near the places you care about. A person checks every alert before it is sent.
        </p>
        <div className="mt-6 flex w-full max-w-sm overflow-hidden rounded-sm shadow-sm">
          <Link
            href="/report"
            className="flex min-h-11 flex-1 items-center justify-center bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:relative focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-footer"
          >
            Report an incident
          </Link>
          <Link
            href="/register"
            className="flex min-h-11 flex-1 items-center justify-center gap-1.5 bg-footer px-4 text-sm font-semibold text-footer-foreground transition-colors hover:opacity-90 focus-visible:relative focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-footer"
          >
            Get alerts
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <p className="mt-3 text-xs opacity-75">Alerts need a free account. Reporting does not.</p>
      </div>
    </div>
  );
}

/** Site footer, after AFD-reference-images/footer.jpg, in the green theme tokens. */
export default function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-20 bg-footer text-footer-foreground">
      <div className="mx-auto w-full max-w-[max(80vw,72rem)] px-4 lg:px-6">
        <div className="grid gap-10 pt-10 lg:grid-cols-[1fr_minmax(20rem,26rem)_1fr] lg:gap-8 lg:pt-0">
          {/* Left: two link columns. */}
          <div className="order-2 grid grid-cols-2 gap-8 lg:order-1 lg:pt-12 lg:pb-10">
            {FOOTER_NAV.left.map((col) => (
              <LinkColumn key={col.heading} {...col} />
            ))}
          </div>

          <div className="order-1 lg:order-2">
            <SignUpCard />
          </div>

          {/* Right: account links, then help and our promise. */}
          <div className="order-3 grid grid-cols-2 gap-8 lg:pt-12 lg:pb-10">
            <LinkColumn {...FOOTER_NAV.right} />
            <div>
              <h2 className="text-sm font-semibold">In danger now?</h2>
              <p className="mt-3 flex items-center gap-2 text-sm text-footer-muted">
                <Phone className="size-4 shrink-0" aria-hidden />
                <span>
                  Call <a href="tel:112" className="font-semibold text-footer-foreground underline-offset-4 hover:underline">112</a> or{" "}
                  <a href="tel:999" className="font-semibold text-footer-foreground underline-offset-4 hover:underline">999</a>
                </span>
              </p>
              <div className="mt-5 flex items-center gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-footer-border" aria-hidden>
                  <ShieldCheck className="size-5" />
                </span>
                <p className="text-xs leading-snug text-footer-muted">
                  People approve
                  <br />
                  every alert
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-footer-border py-5 text-xs text-footer-muted sm:flex-row sm:items-center sm:justify-between lg:mt-0">
          <p>© {year} Action For Disaster. Verified disaster information for Uganda and East Africa.</p>
          <p>No casualty figure on this site comes from automated tools.</p>
        </div>
      </div>
    </footer>
  );
}
