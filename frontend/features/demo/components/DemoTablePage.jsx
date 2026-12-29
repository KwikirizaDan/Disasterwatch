"use client";
import { useMemo, useState } from "react";
import { Download, X } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import DemoDataNotice from "@/components/afd/DemoDataNotice";
import DataTable, { PAGE_SIZE } from "@/components/dashboard/DataTable";
import KpiCard, { KpiGrid } from "@/components/dashboard/KpiCard";
import { PanelMenuButton, SearchField } from "@/components/dashboard/TableBits";
import { FIELD } from "@/features/auth/components/AuthScreen";
import { downloadCsv, today } from "@/lib/csv";

/**
 * A list page on demo data, in the portal's look: KPI cards that filter, then a titled table with
 * search, filter menus, tick boxes and CSV export. Used until each list has its API.
 *
 * `kpis`: `{ label, info, filter: { [key]: value } }`; `filters`: `{ key, label, allLabel, options }`;
 * `search(row)` gives the text the search box matches; `csv` is `{ header, row(row) }`.
 */
export default function DemoTablePage({
  name,
  title,
  info,
  data,
  columns,
  kpis,
  filters,
  search,
  csv,
  emptyText,
}) {
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState({});
  const [selection, setSelection] = useState({});
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: PAGE_SIZE,
  });

  const matches = (row, f) =>
    Object.entries(f).every(([k, v]) => !v || String(row[k]) === v);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter(
      (r) => matches(r, chosen) && (!q || search(r).toLowerCase().includes(q)),
    );
  }, [data, chosen, query, search]);
  const sameAs = (f) => {
    const set = Object.entries(chosen).filter(([, v]) => v);
    return (
      set.length === Object.keys(f).length && set.every(([k, v]) => f[k] === v)
    );
  };
  const apply = (f) => {
    setChosen(f);
    setPagination((p) => ({ ...p, pageIndex: 0 }));
  };
  const narrowed = Boolean(query.trim()) || Object.values(chosen).some(Boolean);
  const ticked = rows.filter((r) => selection[r.id]);
  const exportRows = () =>
    downloadCsv(
      `${name}-${today()}.csv`,
      csv.header,
      (ticked.length ? ticked : rows).map(csv.row),
    );

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-5">
      <DemoDataNotice />
      <KpiGrid label={`${title} at a glance`}>
        {kpis.map((k) => (
          <KpiCard
            key={k.label}
            label={k.label}
            value={data.filter((r) => matches(r, k.filter)).length}
            info={k.info}
            active={!query.trim() && sameAs(k.filter)}
            footnote={sameAs(k.filter) ? "Showing below" : "Select to filter"}
            onSelect={() => {
              setQuery("");
              apply(k.filter);
            }}
          />
        ))}
      </KpiGrid>
      <DataTable
        mode="client"
        title={
          narrowed
            ? `Matching ${title.toLowerCase()}`
            : `All ${title.toLowerCase()}`
        }
        info={info}
        actions={
          <>
            <SearchField
              label={`Search ${title.toLowerCase()}`}
              placeholder="Search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPagination((p) => ({ ...p, pageIndex: 0 }));
              }}
            />
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <PanelMenuButton label={`More for ${title.toLowerCase()}`} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={exportRows} disabled={!rows.length}>
                  <Download aria-hidden />
                  {ticked.length
                    ? `Export ${ticked.length} selected as CSV`
                    : "Export these rows as CSV"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
        toolbar={
          <>
            {filters.map((f) => (
              <div key={f.key}>
                <label htmlFor={`${name}-${f.key}`} className="sr-only">
                  {f.label}
                </label>
                <select
                  id={`${name}-${f.key}`}
                  value={chosen[f.key] ?? ""}
                  onChange={(e) =>
                    apply({ ...chosen, [f.key]: e.target.value || undefined })
                  }
                  className={cn(FIELD, "h-8 w-auto bg-card py-1")}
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
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setQuery("");
                  apply({});
                }}
              >
                <X aria-hidden />
                Clear
              </Button>
            )}
          </>
        }
        selectable
        rowSelection={selection}
        onRowSelectionChange={setSelection}
        label={title}
        columns={columns}
        data={rows}
        pagination={pagination}
        onPaginationChange={setPagination}
        empty={narrowed ? "Nothing matches that search." : emptyText}
      />
    </div>
  );
}
