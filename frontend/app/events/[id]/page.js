import PageShell from "@/components/layout/PageShell";
import EventDetails from "@/features/events/components/EventDetails";

export const metadata = {
  title: "Event details | Action For Disaster",
  description: "Where a disaster is, how severe it is, and reviewed photos from the ground.",
};

/** One event's public page. The id comes from the URL; the API decides what can be shown. */
export default async function EventPage({ params }) {
  const { id } = await params;
  return (
    <PageShell width="full">
      <EventDetails id={id} />
    </PageShell>
  );
}
