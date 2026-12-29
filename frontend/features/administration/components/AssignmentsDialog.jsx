"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FIELD, FormError, LABEL } from "@/features/auth/components/AuthScreen";
import { adminApi, keys } from "../api";

const STATUSES = ["assigned", "acknowledged", "in_progress", "on_hold", "completed", "cancelled"];
const words = (v) => v.replaceAll("_", " ");

/**
 * Who is responding to an event, in a pop-up. Staff see and update assignments; admins can also
 * add and remove people, because only admins may list user accounts.
 */
export default function AssignmentsDialog({ event, canManage, onClose }) {
  const queryClient = useQueryClient();
  const [assignee, setAssignee] = useState("");
  const [priority, setPriority] = useState("5");
  const [formError, setFormError] = useState("");

  const assignments = useQuery({
    queryKey: keys.assignments(event.id),
    queryFn: () => adminApi.list(`/v1/events/${event.id}/assignments`),
  });
  const people = useQuery({
    queryKey: [...keys.users, "assignable"],
    queryFn: () => adminApi.list("/v1/admin/users", { active: true, limit: 200 }),
    select: (data) => data.items,
    enabled: canManage,
  });

  const change = useMutation({
    mutationFn: ({ call }) => call(),
    onSuccess: (_, { done }) => {
      toast.success(done);
      setFormError("");
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: keys.assignments(event.id) }),
        // Assigning moves the event's response status, which the events table shows.
        queryClient.invalidateQueries({ queryKey: keys.events }),
      ]);
    },
    onError: (err) => setFormError(err.message),
  });
  /** Resolves true when the change went through; a failure shows in the drawer instead. */
  const run = (call, done) => change.mutateAsync({ call, done }).then(() => true, () => false);

  const busy = change.isPending;
  const list = people.data ?? [];
  const nameOf = (id) => {
    const p = list.find((u) => u.id === id);
    return p ? p.full_name || p.email : "Assigned person";
  };
  const assignedIds = new Set((assignments.data || []).map((a) => a.assignee_id));
  const archived = event.status === "archived";
  const error = formError || (assignments.isError ? assignments.error.message : "");

  return (
    <Dialog open onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="z-[1201] max-h-[90dvh] overflow-y-auto sm:max-w-lg" overlayClassName="z-[1200]">
        <DialogHeader>
          <DialogTitle>Responders</DialogTitle>
          <DialogDescription className="line-clamp-2">{event.title}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4" aria-busy={busy}>
          <FormError message={error} />
          {assignments.isPending ? (
            <p role="status" className="text-sm text-muted-foreground">Loading responders…</p>
          ) : assignments.data?.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nobody is assigned yet.</p>
          ) : (
            <ul className="flex flex-col divide-y rounded-sm border">
              {assignments.data?.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-2 p-3 text-sm">
                  <span className="min-w-0 flex-1 font-medium">{nameOf(a.assignee_id)}</span>
                  <span className="text-muted-foreground">Priority {a.priority}</span>
                  <label className="sr-only" htmlFor={`status-${a.id}`}>Status for {nameOf(a.assignee_id)}</label>
                  <select
                    id={`status-${a.id}`}
                    value={a.status}
                    disabled={busy}
                    onChange={(e) => run(() => adminApi.update(`/v1/assignments/${a.id}`, { status: e.target.value }), "Status updated.")}
                    className={`${FIELD} w-auto py-1.5 capitalize`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{words(s)}</option>
                    ))}
                  </select>
                  {canManage && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-destructive hover:text-destructive"
                      disabled={busy}
                      aria-label={`Remove ${nameOf(a.assignee_id)}`}
                      onClick={() => run(() => adminApi.remove(`/v1/assignments/${a.id}`), "Responder removed.")}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}

          {canManage && (
            <form
              className="grid gap-3 border-t pt-4 sm:grid-cols-[1fr_6rem] sm:items-end"
              onSubmit={(e) => {
                e.preventDefault();
                if (!assignee) {
                  setFormError("Choose a person to assign.");
                  return;
                }
                run(
                  () => adminApi.create(`/v1/events/${event.id}/assignments`, { assignee_id: assignee, priority: Number(priority) }),
                  "Responder assigned.",
                ).then((ok) => ok && setAssignee(""));
              }}
            >
              <div className="flex flex-col gap-1.5">
                <label htmlFor="assign-person" className={LABEL}>Assign a person</label>
                <select id="assign-person" value={assignee} onChange={(e) => setAssignee(e.target.value)} className={FIELD} disabled={busy || archived}>
                  <option value="">{people.isPending ? "Loading people…" : "Choose…"}</option>
                  {list.filter((p) => !assignedIds.has(p.id)).map((p) => (
                    <option key={p.id} value={p.id}>
                      {(p.full_name || p.email) + ` (${p.role})`}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="assign-priority" className={LABEL}>Priority</label>
                <input id="assign-priority" type="number" min={0} max={10} required value={priority} onChange={(e) => setPriority(e.target.value)} className={FIELD} disabled={busy} />
              </div>
              <Button type="submit" className="sm:col-span-2" disabled={busy || archived}>
                {busy && <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />}
                Assign
              </Button>
              {archived && <p className="text-xs text-muted-foreground sm:col-span-2">Archived events cannot get new responders.</p>}
            </form>
          )}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={busy}>Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
