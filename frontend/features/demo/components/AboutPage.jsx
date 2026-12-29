"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  BadgeCheck,
  Building2,
  ClipboardCheck,
  HandHeart,
  LockKeyhole,
  Megaphone,
  Radio,
  Send,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import KpiCard, { KpiGrid } from "@/components/dashboard/KpiCard";
import Panel, { LABEL } from "@/components/dashboard/Panel";
import { apiQuery, withParams } from "@/lib/query";

/** The path from a report to an alert. It is a real sequence, so the steps are numbered. */
const STEPS = [
  {
    icon: Send,
    title: "Someone reports what they see",
    text: "Anyone can send a report with a place and photos. No account needed; a phone number is optional.",
  },
  {
    icon: ClipboardCheck,
    title: "A reviewer checks the report",
    text: "Reviewers compare it with other reports, gauges and calls, then approve, flag or reject it.",
  },
  {
    icon: BadgeCheck,
    title: "Staff confirm the event",
    text: "Approved reports confirm an event. Severity and figures come from verified staff only.",
  },
  {
    icon: Megaphone,
    title: "A person approves the alert",
    text: "Risk rules can draft an alert, but a person must approve it before anyone is messaged.",
  },
];

const PRINCIPLES = [
  {
    icon: UserCheck,
    title: "People approve every alert",
    text: "Automated rules only draft. Nothing is sent until a named person signs it off.",
  },
  {
    icon: ShieldCheck,
    title: "Verified figures only",
    text: "Casualty and displacement numbers come from verified staff, never from automated tools.",
  },
  {
    icon: LockKeyhole,
    title: "Your number stays private",
    text: "Reporter phone numbers are never shown publicly and never shared.",
  },
  {
    icon: Radio,
    title: "Open to partners",
    text: "Responders and agencies can read events, districts and risk through API keys.",
  },
];

const AUDIENCES = [
  {
    icon: Users,
    title: "Communities",
    text: "See the risk where you live, get alerts, and report what you see.",
  },
  {
    icon: Building2,
    title: "District offices",
    text: "One view of every event, report and action in your district.",
  },
  {
    icon: HandHeart,
    title: "Responders",
    text: "Know where help is needed and what others are already doing.",
  },
];

/** Sample team roles while the real team page is written. */
const TEAM = [
  {
    role: "Duty officers",
    text: "Watch the feeds day and night and draft alerts.",
  },
  {
    role: "Reviewers",
    text: "Check every report before it can confirm an event.",
  },
  {
    role: "District liaisons",
    text: "Link each district office to the platform.",
  },
  {
    role: "Volunteer reporters",
    text: "Send photos and readings from the ground.",
  },
];

const FAQ = [
  {
    q: "Is Action For Disaster a government service?",
    a: "No. We work alongside district offices and responders, and their confirmed information is what we publish.",
  },
  {
    q: "Who can send a report?",
    a: "Anyone. Reports stay private until a reviewer approves them and chooses to make them public.",
  },
  {
    q: "Why was my report not shown?",
    a: "It may still be under review, or it could not be checked. Photos and a clear place help reviewers most.",
  },
  {
    q: "How do I get alerts for my area?",
    a: "Subscribe on the Alerts page and choose your places. You can stop at any time and your details are deleted.",
  },
];

function CardGrid({ items, cols = "@3xl/main:grid-cols-4" }) {
  return (
    <ul className={cn("grid gap-3 @xl/main:grid-cols-2", cols)}>
      {items.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex">
          <Panel className="flex-1" bodyClassName="flex h-full flex-col gap-2">
            <span
              className="flex size-9 items-center justify-center rounded-sm bg-accent text-primary"
              aria-hidden
            >
              <Icon className="size-4.5" strokeWidth={1.75} />
            </span>
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm text-muted-foreground">{text}</p>
          </Panel>
        </li>
      ))}
    </ul>
  );
}

/** About us: what the service does, how a report becomes an alert, and what we hold ourselves to. */
export default function AboutPage() {
  // Live counts from the API: these are real, not demo figures.
  const counts = useQuery({
    queryKey: ["about", "counts"],
    queryFn: async () => {
      const total = (path, params) =>
        apiQuery(withParams(path, { ...params, limit: 1 })).then(
          (d) => d.total,
        );
      const [events, severe, districts, categories] = await Promise.all([
        total("/v1/events"),
        total("/v1/events", { severity: 3 }),
        apiQuery("/v1/districts").then((d) => d.total ?? d.items.length),
        apiQuery("/v1/categories").then((d) => d.total ?? d.items.length),
      ]);
      return { events, severe, districts, categories };
    },
  });
  const c = counts.data;

  return (
    <div className="@container/main flex flex-col gap-8">
      <section
        aria-labelledby="about-mission"
        className="grid items-end gap-6 @4xl/main:grid-cols-[3fr_2fr]"
      >
        <div className="flex flex-col gap-3">
          <p className={cn(LABEL, "text-primary")}>About Action For Disaster</p>
          <h2
            id="about-mission"
            className="max-w-[22ch] text-4xl leading-tight font-semibold tracking-tight"
          >
            See risk early. Act on information people have checked.
          </h2>
          <p className="max-w-[60ch] text-muted-foreground">
            We bring together reports from people on the ground, readings from
            gauges and forecasts, and the confirmed word of district offices, so
            communities and responders know what is happening and what to do
            next. We started in Uganda and East Africa.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/report">
                <Send aria-hidden />
                Report an incident
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/alerts">See active alerts</Link>
            </Button>
          </div>
        </div>
        <KpiGrid label="Live figures">
          <KpiCard
            label="Active events"
            value={c?.events}
            failed={counts.isError}
            href="/alerts"
            info="Confirmed events and events under watch, live from the platform."
            footnote="Live"
          />
          <KpiCard
            label="High or severe"
            value={c?.severe}
            failed={counts.isError}
            href="/alerts"
            info="Active events at severity 3 or 4."
            footnote="Live"
          />
          <KpiCard
            label="Districts"
            value={c?.districts}
            failed={counts.isError}
            info="Districts with forecasts and alerts."
            footnote="Live"
          />
          <KpiCard
            label="Hazard types"
            value={c?.categories}
            failed={counts.isError}
            info="Kinds of hazard we track."
            footnote="Live"
          />
        </KpiGrid>
      </section>

      <section aria-labelledby="about-how" className="flex flex-col gap-3">
        <h2 id="about-how" className="text-xl font-semibold tracking-tight">
          From a report to an alert
        </h2>
        <ol className="grid gap-3 @xl/main:grid-cols-2 @4xl/main:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="flex">
              <Panel
                className="flex-1"
                bodyClassName="flex h-full flex-col gap-2"
              >
                <span className="flex items-center justify-between">
                  <span className={cn(LABEL, "text-muted-foreground")}>
                    Step {i + 1}
                  </span>
                  <Icon
                    className="size-4.5 text-primary"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                </span>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{text}</p>
              </Panel>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="about-principles"
        className="flex flex-col gap-3"
      >
        <h2
          id="about-principles"
          className="text-xl font-semibold tracking-tight"
        >
          What we hold ourselves to
        </h2>
        <CardGrid items={PRINCIPLES} />
      </section>

      <section aria-labelledby="about-who" className="flex flex-col gap-3">
        <h2 id="about-who" className="text-xl font-semibold tracking-tight">
          Who it is for
        </h2>
        <CardGrid items={AUDIENCES} cols="@3xl/main:grid-cols-3" />
      </section>

      <div className="grid gap-3 @4xl/main:grid-cols-2">
        <Panel
          title="The team"
          info="Sample roles while the team page is written."
        >
          <ul className="flex flex-col divide-y">
            {TEAM.map((t) => (
              <li
                key={t.role}
                className="flex flex-col gap-0.5 py-2.5 first:pt-0 last:pb-0"
              >
                <span className="font-medium">{t.role}</span>
                <span className="text-sm text-muted-foreground">{t.text}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Questions">
          <div className="flex flex-col divide-y">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-2.5 first:pt-0 last:pb-0">
                <summary className="cursor-pointer list-none font-medium marker:hidden focus-visible:outline-2 focus-visible:outline-ring">
                  <span className="flex items-center justify-between gap-3">
                    {f.q}
                    <span
                      className="text-muted-foreground transition-transform group-open:rotate-45"
                      aria-hidden
                    >
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-1.5 text-sm text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
