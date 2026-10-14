"use client";

import { useMemo, useState } from "react";
import type {
  ColumnDef,
  ColumnVisibilityState,
  PaginationState,
  RowSelectionState,
  SortingState,
} from "@tanstack/react-table";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/common/states";
import { exportToCsv } from "@/lib/export";
import { cn } from "cn";
import { useAppTable, type AppFeatures } from "./table-factory";

interface DataTableProps<T extends { id: string }> {
  columns: ColumnDef<AppFeatures, T>[];
  data: T[];
  /** Adds a leading checkbox column for bulk actions. */
  selectable?: boolean;
  searchPlaceholder?: string;
  /** Left-side toolbar controls (filters, view toggles). */
  toolbar?: React.ReactNode;
  /** Right-side controls (e.g. a "New" button). */
  actions?: React.ReactNode;
  /** Rendered inside the bulk bar when rows are selected. */
  bulkActions?: React.ReactNode | ((selected: T[]) => React.ReactNode);
  /** Enables CSV export under this file name. */
  exportName?: string;
  pageSize?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  onRowClick?: (row: T) => void;
  className?: string;
}

export function DataTable<T extends { id: string }>(props: DataTableProps<T>) {
  // Search text lives OUTSIDE the remounting inner table so it survives
  // data refreshes.
  const [query, setQuery] = useState("");
  return (
    <DataTableInner
      key={stableDataKey(props.data)}
      query={query}
      onQueryChange={setQuery}
      {...props}
    />
  );
}

/** Identity key for a rows array — changes only when the array reference does. */
const dataKeys = new WeakMap<object, number>();
let dataKeySeq = 0;
function stableDataKey(data: object): number {
  let key = dataKeys.get(data);
  if (key === undefined) {
    dataKeySeq += 1;
    key = dataKeySeq;
    dataKeys.set(data, key);
  }
  return key;
}

/**
 * TanStack react-table v9.2.6 constructs its store-backed table instance ONCE
 * (useState initializer) and `table_setOptions(…, {syncExternalState:false})`
 * never re-syncs the incoming `data` into that store. We verified DOM cells
 * (and even `getRowModel()`) serving pre-mutation records while the
 * react-query cache was already fresh. Remounting the inner table whenever
 * the rows array changes rebuilds the instance with the current data —
 * the only deterministic fix without forking the adapter.
 */
function DataTableInner<T extends { id: string }>({
  columns,
  data,
  selectable = false,
  searchPlaceholder = "Search...",
  toolbar,
  actions,
  bulkActions,
  exportName,
  pageSize = 10,
  emptyTitle = "No results found.",
  emptyDescription = "Try adjusting your search or filters.",
  emptyAction,
  onRowClick,
  className,
  query,
  onQueryChange,
}: DataTableProps<T> & {
  query: string;
  onQueryChange: (value: string) => void;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({});

  // Client-side search across every field of a row.
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter((row) => JSON.stringify(row).toLowerCase().includes(q));
  }, [data, query]);

  const selectColumn = useMemo<ColumnDef<AppFeatures, T> | null>(
    () =>
      selectable
        ? {
            id: "select",
            enableSorting: false,
            enableHiding: false,
            header: ({ table }) => (
              <Checkbox
                checked={
                  table.getIsAllPageRowsSelected() ||
                  (table.getIsSomePageRowsSelected() ? "indeterminate" : false)
                }
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(Boolean(value))}
                aria-label="Select all rows"
              />
            ),
            cell: ({ row }) => (
              <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
                onClick={(event) => event.stopPropagation()}
                aria-label="Select row"
              />
            ),
          }
        : null,
    [selectable],
  );

  const allColumns = useMemo(
    () => (selectColumn ? [selectColumn, ...columns] : columns),
    [columns, selectColumn],
  );

  const table = useAppTable({
    columns: allColumns,
    data: filtered,
    state: { sorting, pagination, rowSelection, columnVisibility },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
  });

  const pageCount = table.getPageCount();
  const pageIndex = table.state.pagination.pageIndex;
  const size = table.state.pagination.pageSize;
  const total = filtered.length;
  const from = total === 0 ? 0 : pageIndex * size + 1;
  const to = Math.min(total, (pageIndex + 1) * size);
  const selectedCount = Object.keys(table.state.rowSelection).length;
  const selectedRows = useMemo(
    () => filtered.filter((row) => table.state.rowSelection[row.id]),
    [filtered, table.state.rowSelection],
  );
  const leafColumns = table.getAllLeafColumns().filter((column) => column.id !== "select");

  const bodyRows = table.getRowModel().rows;



  const headerLabel = (column: (typeof leafColumns)[number]): string => {
    const header = column.columnDef.header;
    return typeof header === "string" && header.length > 0 ? header : column.id;
  };

  const handleExport = () => {
    const visible = leafColumns.filter((column) => column.getIsVisible());
    const rows = filtered.map((row) => {
      const record: Record<string, unknown> = {};
      visible.forEach((column) => {
        const def = column.columnDef as {
          accessorFn?: (originalRow: T) => unknown;
          accessorKey?: string;
        };
        const raw =
          def.accessorFn?.(row) ??
          (def.accessorKey ? row[def.accessorKey as keyof T] : row[column.id as keyof T]);
        record[headerLabel(column)] = Array.isArray(raw) ? raw.join(", ") : raw;
      });
      return record;
    });
    exportToCsv(exportName ?? "campaignx", rows);
    toast.success(`Exported ${rows.length} rows.`);
  };

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {/* Toolbar */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative w-full md:max-w-xs">
            <Search
              className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              value={query}
              onChange={(event) => {
                onQueryChange(event.target.value);
                setPagination((current) => ({ ...current, pageIndex: 0 }));
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-9 pr-8 pl-8.5"
            />
            {query ? (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                ×
              </button>
            ) : null}
          </div>
          {toolbar}
        </div>

        <div className="flex items-center gap-2">
          {actions}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1.5" aria-label="Toggle columns">
                <Columns3 className="size-3.5" />
                <span className="hidden sm:inline">Columns</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {leafColumns.map((column) =>
                column.getCanHide() ? (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.getIsVisible()}
                    onCheckedChange={(checked) => column.toggleVisibility(Boolean(checked))}
                    onSelect={(event) => event.preventDefault()}
                  >
                    {headerLabel(column)}
                  </DropdownMenuCheckboxItem>
                ) : null,
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {exportName ? (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={handleExport}>
              <Download className="size-3.5" />
              <span className="hidden sm:inline">Export</span>
            </Button>
          ) : null}
        </div>
      </div>

      {/* Bulk actions */}
      {selectedCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm">
          <span className="font-medium text-foreground">{selectedCount} selected</span>
          <div className="flex items-center gap-2">
            {typeof bulkActions === "function" ? bulkActions(selectedRows) : bulkActions}
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setRowSelection({})}
              className="text-muted-foreground"
            >
              Clear
            </Button>
          </div>
        </div>
      ) : null}

      {/* Table (remounts with the inner table whenever rows change) */}
      <div className="overflow-hidden rounded-xl border bg-card shadow-card">
        <div className="cx-scrollbar overflow-x-auto">            <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="bg-muted/50 hover:bg-muted/50">
                  {headerGroup.headers.map((header) => {
                    const sorted = header.column.getIsSorted();
                    return (
                      <TableHead
                        key={header.id}
                        className="h-10 text-xs font-semibold text-muted-foreground"
                      >
                        {header.isPlaceholder ? null : header.column.getCanSort() ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className={cn(
                              "inline-flex items-center gap-1 transition-colors hover:text-foreground",
                              sorted && "text-foreground",
                            )}
                          >
                            <table.FlexRender header={header} />
                            {sorted === "asc" ? (
                              <ArrowUp className="size-3.5" />
                            ) : sorted === "desc" ? (
                              <ArrowDown className="size-3.5" />
                            ) : (
                              <ArrowUpDown className="size-3.5 opacity-50" />
                            )}
                          </button>
                        ) : (
                          <table.FlexRender header={header} />
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>

            <TableBody>
              {bodyRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={allColumns.length} className="h-40">
                    <EmptyState
                      title={emptyTitle}
                      description={emptyDescription}
                      action={emptyAction}
                      className="border-0 bg-transparent py-8"
                    />
                  </TableCell>
                </TableRow>
              ) : (
                bodyRows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                    className={cn(onRowClick && "cursor-pointer")}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="py-2.5 align-middle">
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {total > 0 ? (
          <div className="flex flex-col gap-2 border-t px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span>
                Showing {from}–{to} of {total}
              </span>
              <label className="flex items-center gap-1.5">
                Rows
                <Select
                  value={String(size)}
                  onValueChange={(value) => table.setPageSize(Number(value))}
                >
                  <SelectTrigger size="sm" className="h-7 w-16 text-xs" aria-label="Rows per page">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[10, 20, 50].map((option) => (
                      <SelectItem key={option} value={String(option)}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="mr-1">
                Page {pageIndex + 1} of {Math.max(pageCount, 1)}
              </span>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                aria-label="Previous page"
              >
                <ChevronLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                aria-label="Next page"
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
