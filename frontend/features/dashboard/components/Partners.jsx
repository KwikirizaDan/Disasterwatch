import Link from "next/link";
import { PARTNERS } from "@/features/dashboard/data";

/** Icon + wordmark used when a partner has no logo image. */
function PartnerWordmark({ name, short, icon: Icon, color }) {
  return (
    <span className="flex items-center gap-2" title={name}>
      <span
        className="flex h-8 w-8 items-center justify-center rounded-md transition-colors"
        style={{ backgroundColor: `${color}1f`, color }}
      >
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <span className="text-sm font-semibold tracking-tight">{short}</span>
    </span>
  );
}

export default function Partners({ partners = PARTNERS }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <h2 className="text-xs font-semibold uppercase tracking-wide">Our Partners</h2>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <ul className="flex flex-wrap items-center gap-x-8 gap-y-4">
          {partners.map((p) => (
            <li
              key={p.id}
              className="opacity-85 transition-opacity hover:opacity-100"
            >
              <Link href="#partners" aria-label={p.name}>
                {p.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.logo} alt={p.name} className="h-8 w-auto" />
                ) : (
                  <PartnerWordmark {...p} />
                )}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="#partners" className="ml-auto text-xs text-muted-foreground hover:text-foreground">
          View All Partners
        </Link>
      </div>
    </section>
  );
}
