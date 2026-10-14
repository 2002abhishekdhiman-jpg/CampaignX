"use client";

import { useMemo, useState } from "react";
import { ScrollText } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { UserChip } from "@/components/common/user-chip";
import { TableSkeleton } from "@/components/common/skeletons";
import { ErrorState } from "@/components/common/states";
import { DataTable } from "@/components/tables/data-table";
import { createAppColumnHelper } from "@/components/tables/table-factory";
import { useAuditLogs } from "@/hooks/use-modules";
import type { AuditLog } from "@/types";

const helper = createAppColumnHelper<AuditLog>();

export function AuditLogsPage() {
  const query = useAuditLogs();
  const [statusFilter, setStatusFilter] = useState("all");
  const [moduleFilter, setModuleFilter] = useState("all");

  const modules = useMemo(
    () => Array.from(new Set((query.data ?? []).map((log) => log.module))),
    [query.data],
  );

  const rows = useMemo(() => {
    let result = query.data ?? [];
    if (statusFilter !== "all") result = result.filter((log) => log.status === statusFilter);
    if (moduleFilter !== "all") result = result.filter((log) => log.module === moduleFilter);
    return result;
  }, [query.data, statusFilter, moduleFilter]);

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("user", {
          header: "User",
          cell: ({ getValue }) => <UserChip user={getValue()} />,
        }),
        helper.accessor("action", {
          header: "Action",
          cell: ({ getValue }) => (
            <span className="text-sm font-medium whitespace-nowrap">{getValue()}</span>
          ),
        }),
        helper.accessor("module", {
          header: "Module",
          cell: ({ getValue }) => (
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {getValue()}
            </span>
          ),
        }),
        helper.accessor("record", {
          header: "Record",
          cell: ({ getValue }) => (
            <span className="block max-w-[240px] truncate text-sm text-muted-foreground">
              {getValue()}
            </span>
          ),
        }),
        helper.accessor("timestamp", {
          header: "Timestamp",
          cell: ({ getValue }) => (
            <span className="text-xs whitespace-nowrap text-muted-foreground">
              {getValue()}
            </span>
          ),
        }),
        helper.accessor("ip", {
          header: "IP address",
          cell: ({ getValue }) => (
            <span className="font-mono text-xs text-muted-foreground">{getValue()}</span>
          ),
        }),
        helper.accessor("status", {
          header: "Status",
          cell: ({ getValue }) => <StatusBadge value={getValue()} />,
        }),
      ]),
    [],
  );

  if (query.isPending) return <TableSkeleton rows={10} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Audit Logs" description="A complete trail of workspace activity." />
        <ErrorState description="We couldn't load audit logs." onRetry={() => query.refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Audit Logs"
        description="A complete trail of who did what, when and from where."
      />

      <DataTable
        columns={columns}
        data={rows}
        exportName="campaignx-audit-logs"
        searchPlaceholder="Search actions, records, users..."
        emptyTitle="No audit entries found."
        emptyDescription="Adjust your filters to see more activity."
        toolbar={
          <>
            <Select value={moduleFilter} onValueChange={setModuleFilter}>
              <SelectTrigger size="sm" className="h-9 w-36" aria-label="Filter by module">
                <SelectValue placeholder="Module" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All modules</SelectItem>
                {modules.map((module) => (
                  <SelectItem key={module} value={module}>
                    {module}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger size="sm" className="h-9 w-32" aria-label="Filter by status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </>
        }
        actions={
          <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
            <ScrollText className="size-3.5" />
            Retention: 90 days
          </span>
        }
      />
    </div>
  );
}
