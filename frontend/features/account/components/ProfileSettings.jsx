"use client";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import DataTable, { PAGE_SIZE } from "@/components/dashboard/DataTable";
import Panel from "@/components/dashboard/Panel";
import StatusPill from "@/components/dashboard/StatusPill";
import {
  PageHeading,
  RowActionsButton,
} from "@/components/dashboard/TableBits";
import { useAuth } from "@/features/auth/AuthContext";
import { adminApi, keys as queryKeys } from "@/features/administration/api";
import ConfirmDialog from "@/features/administration/components/ConfirmDialog";
import FormPopup from "@/features/administration/components/FormPopup";

const DETAIL_FIELDS = [
  { name: "full_name", label: "Full name", maxLength: 255 },
  { name: "organization", label: "Organization", maxLength: 255 },
];

/** Your own details: name and organization, edited in a pop-up. Role is set by an admin. */
function DetailsForm() {
  const { user, refresh } = useAuth();
  const [editing, setEditing] = useState(false);
  const save = useMutation({
    mutationFn: (body) => adminApi.update("/v1/auth/me", body),
    onSuccess: async () => {
      await refresh();
      toast.success("Profile saved.");
      setEditing(false);
    },
  });

  return (
    <Panel
      title="Your details"
      info="Only an administrator can change your role."
      actions={
        <Button
          variant="outline"
          size="sm"
          className="bg-card"
          onClick={() => setEditing(true)}
        >
          <Pencil aria-hidden />
          Edit details
        </Button>
      }
    >
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
        <dt className="text-muted-foreground">Full name</dt>
        <dd className="font-medium">{user?.full_name || "Not set"}</dd>
        <dt className="text-muted-foreground">Organization</dt>
        <dd className="font-medium">{user?.organization || "Not set"}</dd>
        <dt className="text-muted-foreground">Email</dt>
        <dd className="font-medium">{user?.email}</dd>
        <dt className="text-muted-foreground">Role</dt>
        <dd className="font-medium capitalize">{user?.role}</dd>
      </dl>
      {editing && (
        <FormPopup
          open
          onOpenChange={setEditing}
          formId="details-form"
          title="Edit your details"
          fields={DETAIL_FIELDS}
          item={{
            full_name: user?.full_name,
            organization: user?.organization,
          }}
          submitLabel="Save details"
          onSubmit={(v) =>
            save.mutateAsync({
              full_name: v.full_name?.trim() || null,
              organization: v.organization?.trim() || null,
            })
          }
        />
      )}
    </Panel>
  );
}

/** Personal API keys for partner systems. A new key is shown once, then only its prefix. */
function ApiKeys() {
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [fresh, setFresh] = useState(null);
  const [revoking, setRevoking] = useState(null);

  const list = useQuery({
    queryKey: queryKeys.apiKeys,
    queryFn: () => adminApi.list("/v1/me/api-keys"),
  });
  const refreshKeys = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.apiKeys });
  const createKey = useMutation({
    mutationFn: (body) => adminApi.create("/v1/me/api-keys", body),
    onSuccess: (data) => {
      setFresh(data);
      setCreating(false);
      return refreshKeys();
    },
  });
  const revokeKey = useMutation({
    mutationFn: (key) => adminApi.remove(`/v1/me/api-keys/${key.id}`),
    onSuccess: () => {
      toast.success("Key revoked.");
      setRevoking(null);
      return refreshKeys();
    },
  });
  const keys = list.data ?? null;
  const error = list.isError ? list.error.message : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fresh.key);
      toast.success("Key copied.");
    } catch {
      toast.error("Could not copy. Select the key and copy it by hand.");
    }
  };

  const active = useMemo(() => (keys || []).filter((k) => k.is_active), [keys]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: PAGE_SIZE,
  });
  const columns = useMemo(
    () => [
      {
        id: "name",
        header: "Name",
        accessorFn: (k) => k.name,
        sortFn: "text",
        meta: { label: "Name", className: "font-medium" },
      },
      {
        id: "prefix",
        header: "Key",
        accessorFn: (k) => k.key_prefix,
        enableSorting: false,
        cell: ({ row }) => (
          <code className="text-xs text-muted-foreground">
            {row.original.key_prefix}…
          </code>
        ),
        meta: { label: "Key" },
      },
      {
        id: "used",
        header: "Last used",
        accessorFn: (k) => k.last_used_at ?? "",
        sortFn: "text",
        cell: ({ row }) =>
          row.original.last_used_at
            ? new Date(row.original.last_used_at).toLocaleDateString()
            : "Never used",
        meta: { label: "Last used", className: "tabular-nums" },
      },
      {
        id: "status",
        header: "Status",
        enableSorting: false,
        cell: () => <StatusPill status="active" />,
        meta: { label: "Status" },
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        enableSorting: false,
        enableHiding: false,
        meta: { headClassName: "w-12", className: "w-12 py-1 text-right" },
        cell: ({ row }) => (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <RowActionsButton name={row.original.name} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setRevoking(row.original)}
              >
                <Trash2 aria-hidden />
                Revoke
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-3">
      {fresh && (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-sm border border-primary/30 bg-accent p-4 text-sm"
        >
          <p className="font-semibold">
            Copy “{fresh.name}” now. It will not be shown again.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 break-all rounded-sm bg-card px-3 py-2 text-xs">
              {fresh.key}
            </code>
            <Button variant="outline" size="sm" onClick={copy}>
              <Copy className="size-4" aria-hidden />
              Copy
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setFresh(null)}>
              Done
            </Button>
          </div>
        </div>
      )}
      <DataTable
        mode="client"
        title="API keys"
        info="Let a partner system read events, districts and risk. You can have up to five active keys."
        actions={
          <Button
            size="sm"
            onClick={() => setCreating(true)}
            disabled={active.length >= 5}
          >
            <Plus aria-hidden />
            New API key
          </Button>
        }
        showColumns={false}
        label="API keys"
        columns={columns}
        data={active}
        pagination={pagination}
        onPaginationChange={setPagination}
        loading={list.isPending}
        fetching={list.isFetching}
        error={error}
        onRetry={() => list.refetch()}
        empty={
          active.length >= 5
            ? ""
            : "You have no active keys. Use “New API key” to create one."
        }
      />
      {active.length >= 5 && (
        <p className="text-xs text-muted-foreground">
          You have five active keys. Revoke one to create another.
        </p>
      )}
      {creating && (
        <FormPopup
          open
          onOpenChange={setCreating}
          formId="key-form"
          title="New API key"
          description="Name it after the system that will use it, so you know which key to revoke later."
          fields={[
            {
              name: "name",
              label: "Key name",
              required: true,
              minLength: 2,
              maxLength: 150,
              placeholder: "For example: District office dashboard",
              wide: true,
            },
          ]}
          submitLabel="Create key"
          onSubmit={(v) => createKey.mutateAsync({ name: v.name.trim() })}
        />
      )}
      {revoking && (
        <ConfirmDialog
          open
          onOpenChange={(o) => !o && setRevoking(null)}
          title={`Revoke ${revoking.name}?`}
          description="Systems using this key lose access at once. This cannot be undone: create a new key if you need one."
          confirmLabel="Revoke"
          onConfirm={() => revokeKey.mutateAsync(revoking)}
        />
      )}
    </div>
  );
}

/** Unsubscribe from alerts: deletes the subscription and its contact details. */
function Unsubscribe() {
  const [open, setOpen] = useState(false);
  return (
    <Panel title="Alert subscription" info="Payments stay on record.">
      <p className="mb-4 text-sm text-muted-foreground">
        Stop all alerts and erase the places and contact details saved for them.
      </p>
      <div>
        <Button variant="destructive" onClick={() => setOpen(true)}>
          Unsubscribe and delete
        </Button>
      </div>
      {open && (
        <ConfirmDialog
          open
          onOpenChange={setOpen}
          title="Unsubscribe from all alerts?"
          description="You will stop getting alerts. Your saved places and alert contact details are deleted. You can subscribe again later."
          confirmLabel="Unsubscribe"
          onConfirm={async () => {
            await adminApi.remove("/v1/me/subscription");
            toast.success("Unsubscribed. Your alert details are deleted.");
            setOpen(false);
          }}
        />
      )}
    </Panel>
  );
}

export default function ProfileSettings() {
  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <PageHeading
        title="Your profile"
        description="Your details, keys for partner systems, and your alert subscription."
      />
      <DetailsForm />
      <ApiKeys />
      <Unsubscribe />
    </div>
  );
}
