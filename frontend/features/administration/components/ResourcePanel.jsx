"use client";
import { isValidElement, useEffect, useMemo, useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Download,
  FilePen,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { clearDraft, savedAtText, useDraft } from "@/lib/drafts";
import { cn } from "cn";
import { FIELD } from "@/features/auth/components/AuthScreen";
import { adminApi, changedFields, keys } from "../api";
import ConfirmDialog from "./ConfirmDialog";
import DataTable, { PAGE_SIZE } from "@/components/dashboard/DataTable";
import KpiCard, { KpiGrid } from "@/components/dashboard/KpiCard";
import {
  PageHeading,
  PanelMenuButton,
  RowActionsButton,
  SearchField,
} from "@/components/dashboard/TableBits";
import { downloadCsv, today } from "@/lib/csv";
import FormPopup from "./FormPopup";
import FormWizard from "./FormWizard";
import { visibleFields } from "./formFields";

/** Forms with fewer inputs than this open in a pop-up; longer ones open as a wizard. */
const POPUP_LIMIT = 4;

/** `value` after the person stops typing for `delay` ms, so search does not query on every key. */
function useDebounced(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

const firstPage = { pageIndex: 0, pageSize: PAGE_SIZE };

/** Plain text from a cell's rendered value, for CSV export: strings, numbers, children, a pill's status. */
function textOf(node) {
  if (node === null || node === undefined || typeof node === "boolean")
    return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement(node))
    return node.props.status
      ? String(node.props.status).replaceAll("_", " ")
      : textOf(node.props.children);
  return "";
}

/** True when the applied filters are exactly `params` (ignoring empty ones). */
function sameFilters(filters, params) {
  const set = Object.entries(filters).filter(([, v]) => v);
  return (
    set.length === Object.keys(params).length &&
    set.every(([k, v]) => params[k] === v)
  );
}

/**
 * List, create, edit and delete one kind of record. `config` describes the resource: paths,
 * columns, form fields, filters, which actions the signed-in role may use, and the wording.
 *
 * `config.mode` "server": the API pages, searches and filters (events, reports, users).
 * `config.mode` "client": the whole list is loaded once and the table pages and searches it.
 */
export default function ResourcePanel({ config }) {
  const server = config.mode === "server";
  const queryClient = useQueryClient();
  const [pagination, setPagination] = useState(firstPage);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({});
  const [editing, setEditing] = useState(null); // { item } ; item null means "new"
  const [deleting, setDeleting] = useState(null);
  const [menuAction, setMenuAction] = useState(null);
  const [selection, setSelection] = useState({}); // { action, row } from a row's ⋯ menu
  const newDraftKey = `${config.key}:new`;
  const newDraft = useDraft(config.canCreate ? newDraftKey : "__none__");
  const q = useDebounced(search.trim());

  const params = server
    ? {
        ...config.listParams,
        ...filters,
        q: q || undefined,
        limit: pagination.pageSize,
        offset: pagination.pageIndex * pagination.pageSize,
      }
    : config.listParams;
  const list = useQuery({
    queryKey: [...keys[config.key], "list", params ?? {}],
    queryFn: () => adminApi.list(config.listPath, params),
    placeholderData: server ? keepPreviousData : undefined,
  });

  const all = useMemo(() => {
    const data = list.data;
    return data ? (Array.isArray(data) ? data : data.items) : [];
  }, [list.data]);
  // Client lists apply the filter menus here; the search box goes to TanStack's global filter.
  const rows = useMemo(() => {
    if (server) return all;
    return all.filter((row) =>
      (config.filters || []).every(
        (f) => !filters[f.param] || f.match(row, filters[f.param]),
      ),
    );
  }, [all, server, config.filters, filters]);

  // KPI figures: the API's total for each filter, or a count of the loaded list in client mode.
  const kpis = config.kpis || [];
  const kpiTotals = useQueries({
    queries: server
      ? kpis.map((k) => ({
          queryKey: [...keys[config.key], "count", k.params],
          queryFn: () =>
            adminApi
              .list(config.listPath, {
                ...config.listParams,
                ...k.params,
                limit: 1,
              })
              .then((d) => d.total),
        }))
      : [],
  });
  const kpiValue = (k, i) => {
    if (server) return kpiTotals[i]?.data;
    if (list.isPending) return undefined;
    return all.filter((row) =>
      (config.filters || []).every(
        (f) => !k.params[f.param] || f.match(row, k.params[f.param]),
      ),
    ).length;
  };

  const refreshAll = () =>
    Promise.all(
      [keys[config.key], ...(config.alsoRefresh || [])].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );

  const save = useMutation({
    mutationFn: ({ item, body }) =>
      item
        ? adminApi.update(config.itemPath(item), body)
        : adminApi.create(config.createPath || config.listPath, body),
    onSuccess: (_, { item }) => {
      toast.success(item ? `${config.noun} saved.` : `${config.noun} created.`);
      setEditing(null);
      return refreshAll();
    },
  });

  const remove = useMutation({
    mutationFn: (row) => adminApi.remove(config.itemPath(row)),
    onSuccess: () => {
      toast.success(config.deleteCopy.done);
      setDeleting(null);
      // Removing the last row of a later page would leave an empty page: step back one.
      if (server && all.length === 1 && pagination.pageIndex > 0)
        setPagination((p) => ({ ...p, pageIndex: p.pageIndex - 1 }));
      return refreshAll();
    },
  });

  const submit = async (values) => {
    const item = editing?.item;
    const body = item
      ? changedFields(config.toForm ? config.toForm(item) : item, values)
      : values;
    if (item && Object.keys(body).length === 0) {
      setEditing(null);
      return;
    }
    await save.mutateAsync({ item, body });
  };

  const columns = useMemo(
    () => [
      ...config.columns.map((c) => ({
        id: c.id || c.label,
        header: c.label,
        accessorFn: c.value,
        cell: ({ row }) => c.render(row.original),
        meta: {
          className: c.className,
          searchable: Boolean(c.value),
          label: c.label,
        },
      })),
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        enableSorting: false,
        enableHiding: false,
        meta: { headClassName: "w-12", className: "w-12 py-1 text-right" },
        cell: ({ row }) => {
          const item = row.original;
          const name = config.rowName(item);
          const canDelete =
            config.canDelete && config.canDeleteRow?.(item) !== false;
          const extra = config.rowMenu || [];
          if (!config.canEdit && !canDelete && !extra.length) return null;
          return (
            // Not modal: the menu closes cleanly before a pop-up opens from it.
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <RowActionsButton name={name} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-44">
                {extra.map((action) => (
                  <DropdownMenuItem
                    key={action.key}
                    onSelect={() => setMenuAction({ action, row: item })}
                  >
                    <action.icon aria-hidden />
                    {action.label}
                  </DropdownMenuItem>
                ))}
                {config.canEdit && (
                  <DropdownMenuItem onSelect={() => setEditing({ item })}>
                    <Pencil aria-hidden />
                    Edit
                  </DropdownMenuItem>
                )}
                {canDelete && (
                  <>
                    {(extra.length > 0 || config.canEdit) && (
                      <DropdownMenuSeparator />
                    )}
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={() => setDeleting(item)}
                    >
                      <Trash2 aria-hidden />
                      {config.deleteCopy.action}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [config],
  );

  const narrowed =
    Boolean(search.trim()) || Object.values(filters).some(Boolean);
  const setFilter = (param, value) => {
    setFilters((f) => ({ ...f, [param]: value || undefined }));
    setPagination((p) => ({ ...p, pageIndex: 0 }));
  };
  const clearFilters = () => {
    setSearch("");
    setFilters({});
    setPagination((p) => ({ ...p, pageIndex: 0 }));
  };
  const toolbar = (
    <div className="contents">
      {(config.filters || []).map((f) => (
        <div key={f.param}>
          <label htmlFor={`${config.key}-${f.param}`} className="sr-only">
            {f.label}
          </label>
          <select
            id={`${config.key}-${f.param}`}
            value={filters[f.param] ?? ""}
            onChange={(e) => setFilter(f.param, e.target.value)}
            className={cn(FIELD, "h-8 w-auto bg-card py-1 capitalize")}
          >
            <option value="">{f.allLabel}</option>
            {f.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      ))}
      {narrowed && (
        <Button variant="ghost" size="sm" onClick={clearFilters}>
          <X aria-hidden />
          Clear
        </Button>
      )}
    </div>
  );
  const editItem = editing?.item;
  const formItem =
    editItem && config.toForm ? config.toForm(editItem) : editItem;
  const formProps = editing && {
    title: editItem
      ? `Edit ${config.noun.toLowerCase()}`
      : `New ${config.noun.toLowerCase()}`,
    description: editItem ? config.rowName(editItem) : config.createHint,
    fields: config.fields,
    item: formItem,
    submitLabel: editItem
      ? "Save changes"
      : `Create ${config.noun.toLowerCase()}`,
    validate: config.validate,
    onSubmit: submit,
  };
  const asWizard =
    editing && visibleFields(config.fields, formItem).length >= POPUP_LIMIT;

  // Long forms take the place of the list, centred, until they are saved or closed.
  if (asWizard) {
    return (
      <FormWizard
        key={editItem?.id || "new"}
        {...formProps}
        steps={config.steps}
        draftKey={editItem ? `${config.key}:${editItem.id}` : newDraftKey}
        onCancel={() => setEditing(null)}
      />
    );
  }

  const picked = rows.filter((row) => selection[row.id]);
  const exportPage = () =>
    downloadCsv(
      `${config.key}-${today()}.csv`,
      config.columns.map((c) => c.label),
      (picked.length ? picked : rows).map((row) =>
        config.columns.map((c) =>
          c.value ? c.value(row) : textOf(c.render(row)),
        ),
      ),
    );

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <PageHeading
        title={config.label}
        description={config.description}
        actions={
          config.canCreate && (
            <Button size="sm" onClick={() => setEditing({ item: null })}>
              {newDraft ? <FilePen aria-hidden /> : <Plus aria-hidden />}
              {newDraft
                ? `Continue ${config.noun.toLowerCase()} draft`
                : `New ${config.noun.toLowerCase()}`}
            </Button>
          )
        }
      />

      {newDraft && (
        <p
          role="status"
          className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-sm border border-primary/30 bg-accent px-3 py-2 text-sm"
        >
          <span>
            You have a {config.noun.toLowerCase()} draft saved{" "}
            {savedAtText(newDraft.savedAt)}.
          </span>
          <button
            type="button"
            className="font-medium text-primary underline"
            onClick={() => clearDraft(newDraftKey)}
          >
            Discard draft
          </button>
        </p>
      )}

      {kpis.length > 0 && (
        <KpiGrid label={`${config.label} at a glance`}>
          {kpis.map((k, i) => (
            <KpiCard
              key={k.label}
              label={k.label}
              value={kpiValue(k, i)}
              failed={server ? kpiTotals[i]?.isError : list.isError}
              info={k.info}
              footnote={
                sameFilters(filters, k.params)
                  ? "Showing below"
                  : "Select to filter"
              }
              active={!search.trim() && sameFilters(filters, k.params)}
              onSelect={() => {
                setSearch("");
                setFilters(k.params);
                setPagination((p) => ({ ...p, pageIndex: 0 }));
              }}
            />
          ))}
        </KpiGrid>
      )}

      <DataTable
        title={
          narrowed
            ? `Matching ${config.label.toLowerCase()}`
            : `All ${config.label.toLowerCase()}`
        }
        info={config.description}
        actions={
          <>
            <SearchField
              label={`Search ${config.label.toLowerCase()}`}
              placeholder={config.searchPlaceholder}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPagination((p) => ({ ...p, pageIndex: 0 }));
              }}
            />
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <PanelMenuButton
                  label={`More for ${config.label.toLowerCase()}`}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-48">
                <DropdownMenuItem
                  onSelect={exportPage}
                  disabled={rows.length === 0}
                >
                  <Download aria-hidden />
                  {picked.length ? `Export ${picked.length} selected as CSV` : "Export these rows as CSV"}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => refreshAll()}>
                  <RefreshCw aria-hidden />
                  Refresh
                </DropdownMenuItem>
                {narrowed && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={clearFilters}>
                      <X aria-hidden />
                      Clear search and filters
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
        toolbar={toolbar}
        selectable
        rowSelection={selection}
        onRowSelectionChange={setSelection}
        mode={config.mode}
        label={config.label}
        columns={columns}
        data={rows}
        rowCount={server ? list.data?.total : undefined}
        pagination={pagination}
        onPaginationChange={setPagination}
        globalFilter={server ? "" : search.trim()}
        loading={list.isPending}
        fetching={list.isFetching}
        error={list.isError ? list.error.message : ""}
        onRetry={() => list.refetch()}
        empty={
          narrowed ? (
            "Nothing matches that search."
          ) : (
            <span className="flex flex-col items-center gap-1">
              <span className="font-medium text-foreground">
                {config.emptyTitle}
              </span>
              {config.canCreate && (
                <span>
                  Use “New {config.noun.toLowerCase()}” to add the first one.
                </span>
              )}
            </span>
          )
        }
      />

      {editing && (
        <FormPopup
          key={editItem?.id || "new"}
          open
          onOpenChange={(o) => !o && setEditing(null)}
          {...formProps}
        />
      )}

      {menuAction &&
        menuAction.action.render(menuAction.row, () => setMenuAction(null))}

      {deleting && (
        <ConfirmDialog
          open
          onOpenChange={(o) => !o && setDeleting(null)}
          title={`${config.deleteCopy.action} ${config.rowName(deleting)}?`}
          description={config.deleteCopy.description}
          confirmLabel={config.deleteCopy.action}
          onConfirm={() => remove.mutateAsync(deleting)}
        />
      )}
    </div>
  );
}
