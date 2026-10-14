"use client";

import { useMemo, useState } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Can } from "@/components/common/can";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { UserChip } from "@/components/common/user-chip";
import { TableSkeleton } from "@/components/common/skeletons";
import { ErrorState } from "@/components/common/states";
import { DataTable } from "@/components/tables/data-table";
import { createAppColumnHelper } from "@/components/tables/table-factory";
import { AddLeadDialog } from "./add-lead-dialog";
import { useLeads } from "@/hooks/use-modules";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";
import type { Lead, LeadStatus } from "@/types";

const helper = createAppColumnHelper<Lead>();

const STATUS_OPTIONS: LeadStatus[] = ["new", "contacted", "qualified", "proposal", "won", "lost"];
const SOURCE_OPTIONS = [
  "Website",
  "Google Ads",
  "LinkedIn",
  "Referral",
  "Webinar",
  "Email Campaign",
  "Social Media",
  "Cold Outreach",
];

function ScoreBar({ score }: { score: number }) {
  const tone =
    score >= 80 ? "bg-success" : score >= 60 ? "bg-primary" : score >= 45 ? "bg-warning" : "bg-danger";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-14 overflow-hidden rounded-full bg-muted">
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">{score}</span>
    </div>
  );
}

export function LeadsPage() {
  const query = useLeads();
  const { can } = useAuth();
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [addOpen, setAddOpen] = useState(false);

  const rows = useMemo(() => {
    let result = query.data ?? [];
    if (statusFilter !== "all") result = result.filter((lead) => lead.status === statusFilter);
    if (sourceFilter !== "all") result = result.filter((lead) => lead.source === sourceFilter);
    return result;
  }, [query.data, statusFilter, sourceFilter]);

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("name", {
          header: "Lead",
          cell: ({ row }) => (
            <div className="max-w-[220px]">
              <p className="truncate font-medium text-foreground">{row.original.name}</p>
              <p className="truncate text-xs text-muted-foreground">{row.original.email}</p>
            </div>
          ),
        }),
        helper.accessor("organization", {
          header: "Organization",
          cell: ({ getValue }) => <span className="text-sm">{getValue()}</span>,
        }),
        helper.accessor("status", {
          header: "Status",
          cell: ({ getValue }) => <StatusBadge value={getValue()} />,
        }),
        helper.accessor("score", {
          header: "Score",
          cell: ({ getValue }) => <ScoreBar score={getValue()} />,
        }),
        helper.accessor("source", {
          header: "Source",
          cell: ({ getValue }) => (
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {getValue()}
            </span>
          ),
        }),
        helper.accessor("campaign", {
          header: "Campaign",
          cell: ({ getValue }) => (
            <span className="block max-w-[180px] truncate text-sm text-muted-foreground">
              {getValue()}
            </span>
          ),
        }),
        helper.accessor("value", {
          header: "Value",
          cell: ({ getValue }) => (
            <span className="tabular-nums">{formatCurrency(getValue(), true)}</span>
          ),
        }),
        helper.accessor("owner", {
          header: "Owner",
          cell: ({ getValue }) => <UserChip user={getValue()} />,
        }),
        helper.accessor("lastActivity", {
          header: "Last activity",
          cell: ({ getValue }) => (
            <span className="text-xs whitespace-nowrap text-muted-foreground">
              {getValue()}
            </span>
          ),
        }),
      ]),
    [],
  );

  if (query.isPending) return <TableSkeleton rows={10} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Leads" description="Track every prospect from first touch to close." />
        <ErrorState description="We couldn't load your leads." onRetry={() => query.refetch()} />
      </div>
    );
  }

  const totalValue = rows.reduce((sum, lead) => sum + lead.value, 0);
  const qualified = rows.filter((lead) => ["qualified", "proposal", "won"].includes(lead.status)).length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Leads"
        description="Track every prospect from first touch to close."
        actions={
          <Can permission="leads.create">
            <Button onClick={() => setAddOpen(true)}>
              <UserPlus className="size-4" data-slot="icon" /> Add Lead
            </Button>
          </Can>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 shadow-card">
          <p className="text-xs text-muted-foreground">Total pipeline</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">{formatCurrency(totalValue, true)}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-card">
          <p className="text-xs text-muted-foreground">Qualified leads</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">{formatNumber(qualified)}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-card">
          <p className="text-xs text-muted-foreground">Avg. lead score</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">
            {formatPercent(rows.reduce((sum, lead) => sum + lead.score, 0) / (rows.length || 1), 0)}
          </p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={rows}
        selectable
        exportName="campaignx-leads"
        searchPlaceholder="Search leads, organizations, campaigns..."
        emptyTitle="No leads found."
        emptyDescription="Adjust your filters or add your first lead to start building pipeline."
        emptyAction={
          can("leads.create") ? (
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <UserPlus className="size-4" data-slot="icon" /> Add Lead
            </Button>
          ) : null
        }
        toolbar={
          <>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger size="sm" className="h-9 w-36" aria-label="Filter by status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger size="sm" className="h-9 w-40" aria-label="Filter by source">
                <SelectValue placeholder="Source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All sources</SelectItem>
                {SOURCE_OPTIONS.map((source) => (
                  <SelectItem key={source} value={source}>
                    {source}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
        bulkActions={(selected) =>
          can("leads.update") ? (
            <span className="text-xs text-muted-foreground">
              {selected.length} lead{selected.length > 1 ? "s" : ""} ready for outreach
            </span>
          ) : null
        }
      />

      <AddLeadDialog open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
}
