import { redirect } from "next/navigation";

/** The staff area opens on its busiest list. */
export default function AdminIndex() {
  redirect("/admin/events");
}
