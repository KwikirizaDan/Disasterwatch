"use client";

import Link from "next/link";
import { LogIn, MapPinned, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/afd/EmptyState";
import { useAuth } from "@/features/auth/AuthContext";

/**
 * My places and subscriptions (UI_SPEC.md §1 "/my", §6.5). The page itself is public; its
 * content needs a signed-in subscriber, so signed-out visitors get sign-in and subscribe links
 * rather than a redirect.
 */
export default function MyPlaces() {
  const auth = useAuth();
  if (auth?.loading) return <p className="text-sm text-muted-foreground">Checking your sign-in</p>;

  if (!auth?.isAuthenticated) {
    return (
      <EmptyState
        icon={LogIn}
        title="Sign in to manage your places"
        action={
          <div className="mt-2 flex flex-wrap gap-2">
            <Button asChild size="lg" className="min-h-11">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="min-h-11">
              <Link href="/alerts">Subscribe to alerts</Link>
            </Button>
          </div>
        }
      >
        Your places, alert preferences and data controls appear here after you sign in.
      </EmptyState>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section aria-labelledby="my-places" className="flex flex-col gap-3 rounded-[var(--radius-panel)] border bg-card p-5">
        <h2 id="my-places" className="text-lg font-semibold">
          Places
        </h2>
        <EmptyState icon={MapPinned} title="No places yet" action={<Link href="/alerts" className="text-sm font-medium text-water underline">Add a place</Link>}>
          Add a district, parish or town to get alerts for it.
        </EmptyState>
      </section>
      <section aria-labelledby="my-delete" className="flex flex-col gap-3 rounded-[var(--radius-panel)] border bg-card p-5">
        <h2 id="my-delete" className="text-lg font-semibold">
          Delete my data
        </h2>
        <p className="text-sm text-muted-foreground">
          Removes your phone number, places and preferences, and stops all alerts. This cannot be undone.
        </p>
        <Button variant="destructive" size="lg" className="min-h-11 self-start" disabled aria-describedby="my-delete-note">
          <Trash2 aria-hidden />
          Delete my data
        </Button>
        <p id="my-delete-note" className="text-xs text-muted-foreground">
          Available when subscriptions are connected to the new sign-in service.
        </p>
      </section>
    </div>
  );
}
