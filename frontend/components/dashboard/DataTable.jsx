"use client";
import { useMemo } from "react";
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUpDown,
  Columns3,
  Loader2,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Panel, { LABEL } from "./Panel";

export const PAGE_SIZE = 10;
const PAGE_SIZES = [10, 20, 50];

/** Server lists: the API pages, searches and filters, so the table only shows and hides columns. */
const serverFeatures = tableFeatures({ rowPaginationFeature, columnVisibilityFeature, rowSelectionFeature });
/** Client lists (districts, categories, dashboard): sorted, searched and paged in the browser. */
const clientFeatures = tableFeatures({
  rowPaginationFeature,
  columnVisibilityFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowSelectionFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, datetime: sortFn_datetime, text: sortFn_text },
});

function SortableHeader({ header, table }) {
  const column = header.column;
  const label = <table.FlexRender header={header} />;
  if (!column.getCanSort()) return label;
  const sorted = column.getIsSorted();
  const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ChevronsUpDown;
  return (
    <Button variant="ghost" size="sm" className={cn(LABEL, "-ml-2.5 h-8 gap-1 px-2.5 text-muted-foreground data-[sorted=true]:text-foreground")} data-sorted={Boolean(sorted)} onClick={column.getToggleSortingHandler()}>
      {label}
      <Icon className="size-3 text-muted-foreground" aria-hidden />
    </Button>
  );
}

/** The tick-box column for `selectable` tables: a header box for the page, one per row. */
const selectColumn = (label) => ({
  id: "select",
  enableSorting: false,
  enableHiding: false,
  meta: { headClassName: "w-10", className: "w-10" },
  header: ({ table }) => (
    <Checkbox
      checked={table.getIsAllPageRowsSelected() ? true : table.getIsSomePageRowsSelected() ? "indeterminate" : false}
      onCheckedChange={(v) => table.toggleAllPageRowsSelected(Boolean(v))}
      aria-label={`Select all ${label.toLowerCase()} on this page`}
    />
  ),
  cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(Boolean(v))} aria-label="Select row" />,
});

/**
 * shadcn data table on TanStack Table v9: a toolbar (your search and filters on the left, a
 * Columns menu on the right), sortable headers, and pagination with a rows-per-page choice.
 *
 * `mode="server"` needs `rowCount`; `mode="client"` filters with `globalFilter` and sorts itself.
 * Columns sort when they have an `accessorFn`; set `meta.label` for the Columns menu.
 * Tables can be `selectable` (pass `rowSelection` and `onRowSelectionChange`); server tables select
 * within the page shown.
 * Give a `title` (and optional `info`, `actions`) to draw it in the portal panel, as every portal
 * table does: title row with search and actions, filters above the rows, pages below.
 */
export default function DataTable({
  mode = "server",
  columns,
  data,
  rowCount,
  pagination,
  onPaginationChange,
  globalFilter = "",
  loading,
  fetching,
  error,
  onRetry,
  empty,
  label,
  toolbar,
  selectable = false,
  rowSelection,
  onRowSelectionChange,
  showColumns = true,
  title,
  info,
  actions,
}) {
  // With a title the table draws the portal panel (dashboard look); without, a plain bordered table.
  const framed = !title;
  const server = mode === "server";
  const selecting = selectable;
  const allColumns = useMemo(() => (selecting ? [selectColumn(label), ...columns] : columns), [selecting, label, columns]);
  const table = useTable({
    features: server ? serverFeatures : clientFeatures,
    columns: allColumns,
    data: data ?? [],
    getRowId: (row) => row.id,
    state: { pagination, ...(server ? {} : { globalFilter }), ...(selecting ? { rowSelection: rowSelection ?? {} } : {}) },
    onPaginationChange,
    ...(selecting ? { enableRowSelection: true, onRowSelectionChange } : { enableRowSelection: false }),
    manualPagination: server,
    ...(server
      ? { rowCount: rowCount ?? 0 }
      : {
          globalFilterFn: "includesString",
          getColumnCanGlobalFilter: (column) => Boolean(column.columnDef.meta?.searchable),
          enableSortingRemoval: true,
        }),
  });

  const total = server ? rowCount ?? 0 : table.getFilteredRowModel().rows.length;
  const rows = table.getRowModel().rows;
  const { pageIndex, pageSize } = table.state.pagination;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : pageIndex * pageSize + 1;
  const to = Math.min(total, (pageIndex + 1) * pageSize);
  const visibleCount = table.getVisibleLeafColumns().length;
  const hideable = table.getAllLeafColumns().filter((c) => c.getCanHide() && c.columnDef.meta?.label);
  const hasToolbar = Boolean(toolbar) || (showColumns && hideable.length > 1);

  const content = (
    <div className="flex flex-col gap-3">
      {hasToolbar && (
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">{toolbar}</div>
        {showColumns && hideable.length > 1 && (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="ml-auto h-9">
                <Columns3 aria-hidden />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              <DropdownMenuLabel>Show columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {hideable.map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  checked={column.getIsVisible()}
                  // Keep at least one data column on screen.
                  disabled={column.getIsVisible() && visibleCount <= 2}
                  onCheckedChange={(value) => column.toggleVisibility(Boolean(value))}
                  onSelect={(e) => e.preventDefault()}
                >
                  {column.columnDef.meta.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      )}

      <div className={cn("relative overflow-hidden", framed ? "rounded-sm border bg-card shadow-card" : cn("-mx-4 border-b", hasToolbar && "border-t"))}>
        {fetching && !loading && (
          <div className="absolute inset-x-0 top-0 z-10 h-0.5 animate-pulse bg-primary motion-reduce:animate-none" role="status" aria-label="Updating" />
        )}
        <Table aria-label={label} aria-busy={loading || fetching}>
          <TableHeader className="bg-card">
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id} className="hover:bg-transparent">
                {group.headers.map((header) => {
                  const sorted = header.column.getCanSort?.() ? header.column.getIsSorted() : false;
                  return (
                    <TableHead
                      key={header.id}
                      className={cn("h-10", server && LABEL, server && "text-muted-foreground", header.column.columnDef.meta?.headClassName)}
                      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                    >
                      {header.isPlaceholder ? null : server ? <table.FlexRender header={header} /> : <SortableHeader header={header} table={table} />}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {error ? (
              <TableRow>
                <TableCell colSpan={visibleCount} className="py-8">
                  <div role="alert" className="flex flex-wrap items-center justify-center gap-3 text-sm">
                    <span className="text-destructive">{error}</span>
                    {onRetry && (
                      <Button variant="outline" size="sm" onClick={onRetry}>
                        Try again
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : loading ? (
              <TableRow>
                <TableCell colSpan={visibleCount} className="py-10 text-center text-muted-foreground">
                  <span role="status" className="inline-flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                    Loading…
                  </span>
                </TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={visibleCount} className="h-24 text-center text-muted-foreground">
                  {empty}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected?.() ? "selected" : undefined}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={cell.column.columnDef.meta?.className}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <nav aria-label={`${label} pages`} className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="text-muted-foreground" aria-live="polite">
          {total === 0 ? "No rows" : `${from}–${to} of ${total}`}
        </span>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex items-center gap-2">
            <span id={`${label}-rows-label`} className="font-medium">
              Rows per page
            </span>
            <Select value={String(pageSize)} onValueChange={(v) => table.setPagination({ pageIndex: 0, pageSize: Number(v) })}>
              <SelectTrigger size="sm" className="w-20" aria-labelledby={`${label}-rows-label`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent side="top">
                {PAGE_SIZES.map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <span className="font-medium">
            Page {Math.min(pageIndex + 1, pageCount)} of {pageCount}
          </span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon-sm" className="hidden lg:inline-flex" aria-label="First page" disabled={!table.getCanPreviousPage()} onClick={() => table.firstPage()}>
              <ChevronsLeft aria-hidden />
            </Button>
            <Button variant="outline" size="icon-sm" aria-label="Previous page" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>
              <ChevronLeft aria-hidden />
            </Button>
            <Button variant="outline" size="icon-sm" aria-label="Next page" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>
              <ChevronRight aria-hidden />
            </Button>
            <Button variant="outline" size="icon-sm" className="hidden lg:inline-flex" aria-label="Last page" disabled={!table.getCanNextPage()} onClick={() => table.lastPage()}>
              <ChevronsRight aria-hidden />
            </Button>
          </div>
        </div>
      </nav>
    </div>
  );
  if (framed) return content;
  return (
    <Panel title={title} info={info} actions={actions} bodyClassName={cn("overflow-hidden pb-3", !hasToolbar && "pt-0")}>
      {content}
    </Panel>
  );
}
