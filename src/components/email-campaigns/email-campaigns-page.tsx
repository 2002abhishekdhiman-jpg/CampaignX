"use client";

import { useMemo, useState } from "react";
import { Mail, MousePointerClick, Percent, Send, Users, TrendingUp } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TableSkeleton } from "@/components/common/skeletons";
import { ErrorState } from "@/components/common/states";
import { DataTable } from "@/components/tables/data-table";
import { createAppColumnHelper } from "@/components/tables/table-factory";
import { useEmailCampaigns } from "@/hooks/use-modules";
import { formatNumber, formatPercent, formatDate } from "@/lib/format";
import type { EmailCampaign, EmailStatus } from "@/types";

const helper = createAppColumnHelper<EmailCampaign>();

const STATUSES: EmailStatus[] = ["draft", "scheduled", "sending", "sent", "paused"];

function KpiTile({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-card">
      <div className="flex items-center gap-2">
        <span className={`flex size-7 items-center justify-center rounded-lg ${tone}`}>
          <Icon className="size-3.5" />
        </span>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
      <p className="mt-1.5 text-xl font-semibold tracking-tight tabular-nums">{value}</p>
    </div>
  );
}

export function EmailCampaignsPage() {
  const query = useEmailCampaigns();
  const [statusFilter, setStatusFilter] = useState("all");

  const rows = useMemo(() => {
    const result = query.data ?? [];
    return statusFilter === "all"
      ? result
      : result.filter((campaign) => campaign.status === statusFilter);
  }, [query.data, statusFilter]);

  const totals = useMemo(() => {
    const data = query.data ?? [];
    const sent = data.reduce((sum, item) => sum + item.sent, 0);
    const sentItems = data.filter((item) => item.sent > 0);
    const avg = (pick: (item: EmailCampaign) => number) =>
      sentItems.length
        ? sentItems.reduce((sum, item) => sum + pick(item), 0) / sentItems.length
        : 0;
    const conversions = data.reduce((sum, item) => sum + item.conversions, 0);
    const delivered = Math.round(sent * (1 - avg((item) => item.bounceRate) / 100));
    return {
      sent,
      delivered,
      open: avg((item) => item.openRate),
      click: avg((item) => item.clickRate),
      bounce: avg((item) => item.bounceRate),
      conversions,
    };
  }, [query.data]);

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("name", {
          header: "Campaign",
          cell: ({ row }) => (
            <div className="max-w-[300px]">
              <p className="truncate font-medium text-foreground">{row.original.name}</p>
              <p className="truncate text-xs text-muted-foreground">{row.original.audience}</p>
            </div>
          ),
        }),
        helper.accessor("status", {
          header: "Status",
          cell: ({ getValue }) => <StatusBadge value={getValue()} />,
        }),
        helper.accessor("sent", {
          header: "Sent",
          cell: ({ getValue }) => (
            <span className="tabular-nums">{formatNumber(getValue())}</span>
          ),
        }),
        helper.accessor("openRate", {
          header: "Open rate",
          cell: ({ getValue }) => (
            <span className="font-medium tabular-nums text-success">
              {getValue() > 0 ? formatPercent(getValue()) : "—"}
            </span>
          ),
        }),
        helper.accessor("clickRate", {
          header: "Click rate",
          cell: ({ getValue }) => (
            <span className="tabular-nums">{getValue() > 0 ? formatPercent(getValue()) : "—"}</span>
          ),
        }),
        helper.accessor("bounceRate", {
          header: "Bounce",
          cell: ({ getValue }) => (
            <span className="tabular-nums text-muted-foreground">
              {getValue() > 0 ? formatPercent(getValue()) : "—"}
            </span>
          ),
        }),
        helper.accessor("conversions", {
          header: "Conversions",
          cell: ({ getValue }) => <span className="tabular-nums">{formatNumber(getValue())}</span>,
        }),
        helper.accessor("scheduledAt", {
          header: "Scheduled",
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
        <PageHeader title="Email Campaigns" description="Send, track and optimize email performance." />
        <ErrorState description="We couldn't load email campaigns." onRetry={() => query.refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Email Campaigns"
        description="Send, track and optimize email performance."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <KpiTile icon={Send} label="Sent" value={formatNumber(totals.sent)} tone="bg-primary/10 text-primary" />
        <KpiTile icon={Mail} label="Delivered" value={formatNumber(totals.delivered)} tone="bg-info/10 text-info" />
        <KpiTile icon={Users} label="Open rate" value={formatPercent(totals.open)} tone="bg-success/10 text-success" />
        <KpiTile icon={MousePointerClick} label="Click rate" value={formatPercent(totals.click)} tone="bg-primary/10 text-primary" />
        <KpiTile
          icon={Percent}
          label="Bounce rate"
          value={formatPercent(totals.bounce)}
          tone="bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]"
        />
        <KpiTile icon={TrendingUp} label="Conversions" value={formatNumber(totals.conversions)} tone="bg-success/10 text-success" />
      </div>

      <DataTable
        columns={columns}
        data={rows}
        exportName="campaignx-email-campaigns"
        searchPlaceholder="Search email campaigns..."
        emptyTitle="No email campaigns found."
        emptyDescription="Adjust your filters to see more results."
        toolbar={
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger size="sm" className="h-9 w-36" aria-label="Filter by status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />
    </div>
  );
}
