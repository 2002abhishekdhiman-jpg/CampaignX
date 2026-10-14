"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Building2, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { useOrganizations } from "@/hooks/use-modules";
import { formatDate, formatNumber } from "@/lib/format";
import type { Organization, OrganizationType } from "@/types";

const helper = createAppColumnHelper<Organization>();

const TYPES: OrganizationType[] = ["client", "partner", "prospect"];

export function OrganizationsPage() {
  const query = useOrganizations();
  const [typeFilter, setTypeFilter] = useState("all");

  const rows = useMemo(() => {
    const result = query.data ?? [];
    return typeFilter === "all"
      ? result
      : result.filter((org) => org.type === typeFilter);
  }, [query.data, typeFilter]);

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("name", {
          header: "Organization",
          cell: ({ row }) => (
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Building2 className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">{row.original.name}</p>
                <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                  <Globe className="size-3" /> {row.original.website}
                </p>
              </div>
            </div>
          ),
        }),
        helper.accessor("industry", {
          header: "Industry",
          cell: ({ getValue }) => <span className="text-sm">{getValue()}</span>,
        }),
        helper.accessor("type", {
          header: "Type",
          cell: ({ getValue }) => <StatusBadge value={getValue()} />,
        }),
        helper.accessor("contacts", {
          header: "Contacts",
          cell: ({ getValue }) => <span className="tabular-nums">{formatNumber(getValue())}</span>,
        }),
        helper.accessor("leads", {
          header: "Leads",
          cell: ({ getValue }) => <span className="tabular-nums">{formatNumber(getValue())}</span>,
        }),
        helper.accessor("campaigns", {
          header: "Campaigns",
          cell: ({ getValue }) => <span className="tabular-nums">{getValue()}</span>,
        }),
        helper.accessor("owner", {
          header: "Owner",
          cell: ({ getValue }) => <UserChip user={getValue()} />,
        }),
        helper.accessor("createdAt", {
          header: "Added",
          cell: ({ getValue }) => (
            <span className="text-xs whitespace-nowrap text-muted-foreground">
              {formatDate(getValue())}
            </span>
          ),
        }),
      ]),
    [],
  );

  if (query.isPending) return <TableSkeleton rows={8} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Organizations" description="Companies and partners in your pipeline." />
        <ErrorState description="We couldn't load organizations." onRetry={() => query.refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Organizations"
        description="Companies and partners in your pipeline."
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/leads">View leads</Link>
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={rows}
        exportName="campaignx-organizations"
        searchPlaceholder="Search organizations, industries..."
        emptyTitle="No organizations found."
        emptyDescription="Organizations appear here as leads and contacts are added."
        emptyAction={
          <Button variant="outline" size="sm" onClick={() => setTypeFilter("all")}>
            Clear filters
          </Button>
        }
        toolbar={
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger size="sm" className="h-9 w-36" aria-label="Filter by type">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />
    </div>
  );
}
